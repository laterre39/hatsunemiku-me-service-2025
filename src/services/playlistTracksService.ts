import { unstable_cache } from "next/cache";
import { google, youtube_v3 } from "googleapis";
import { GaxiosResponseWithHTTP2 } from "googleapis-common";

export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  url: string;
}

export interface PlaylistTracks {
  totalResults: number;
  items: PlaylistTrack[];
}

export type PlaylistPlatform = "youtube" | "spotify";

// --- YouTube ---

async function getYouTubePlaylist(playlistId: string): Promise<PlaylistTracks> {
  if (!process.env.YOUTUBE_API_KEY) {
    throw new Error("YOUTUBE_API_KEY is not configured");
  }
  const youtube = google.youtube({ version: "v3", auth: process.env.YOUTUBE_API_KEY });
  let items: PlaylistTrack[] = [];
  let nextPageToken: string | undefined | null = undefined;
  let totalResults = 0;

  for (let i = 0; i < 4; i++) {
    try {
      const response: GaxiosResponseWithHTTP2<youtube_v3.Schema$PlaylistItemListResponse> =
        await youtube.playlistItems.list({
          part: ["snippet"],
          playlistId: playlistId,
          maxResults: 50,
          pageToken: nextPageToken,
        });

      if (i === 0) {
        totalResults = response.data.pageInfo?.totalResults || 0;
      }

      const fetchedItems = response.data.items
        ?.map((item: youtube_v3.Schema$PlaylistItem) => {
          const snippet = item.snippet;
          if (!snippet || !snippet.resourceId?.videoId) return null;

          return {
            id: snippet.resourceId.videoId,
            title: snippet.title || "Untitled",
            artist: snippet.videoOwnerChannelTitle || "Unknown Artist",
            thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || "",
            url: `https://www.youtube.com/watch?v=${snippet.resourceId.videoId}`,
          };
        })
        .filter((track: PlaylistTrack | null): track is PlaylistTrack => track !== null);

      if (fetchedItems) {
        items = [...items, ...fetchedItems];
      }

      nextPageToken = response.data.nextPageToken;

      if (!nextPageToken) break;
    } catch (error) {
      console.error("Error fetching YouTube page:", error);
      // 첫 페이지 실패(키 제한·할당량 등)는 빈 목록으로 숨기지 않고
      // throw해서 500으로 올리고, 실패 응답이 캐시되지 않게 한다.
      // 중간 페이지 실패는 이미 가져온 곡까지만 반환한다.
      if (i === 0) throw error;
      break;
    }
  }

  return {
    totalResults,
    items,
  };
}

// --- Spotify ---

interface SpotifyImage {
  url: string;
}

interface SpotifyArtist {
  name: string;
}

interface SpotifyTrack {
  id?: string;
  name?: string;
  // 에피소드 등 트랙이 아닌 항목은 artists/album이 없을 수 있다.
  artists?: SpotifyArtist[];
  album?: {
    images?: SpotifyImage[];
  };
  external_urls?: {
    spotify?: string;
  };
}

interface SpotifyPlaylistItem {
  // 2026-02 마이그레이션 이후 응답은 track 대신 item 필드를 쓴다.
  item?: SpotifyTrack | null;
  track?: SpotifyTrack | null;
}

interface SpotifyPlaylistResponse {
  total: number;
  next: string | null;
  items: SpotifyPlaylistItem[];
}

async function getSpotifyToken(): Promise<string> {
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    throw new Error("SPOTIFY_CLIENT_ID/SPOTIFY_CLIENT_SECRET is not configured");
  }
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(
          process.env.SPOTIFY_CLIENT_ID + ":" + process.env.SPOTIFY_CLIENT_SECRET,
        ).toString("base64"),
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(
      `Spotify token request failed: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return data.access_token;
}

async function getSpotifyPlaylist(playlistId: string): Promise<PlaylistTracks> {
  const cleanPlaylistId = playlistId.split("?")[0];
  const token = await getSpotifyToken();

  let items: PlaylistTrack[] = [];
  // 2026-02 마이그레이션으로 /tracks가 /items로 바뀌었고,
  // 구 엔드포인트는 개발 모드 앱에서 403을 반환한다.
  let nextUrl: string | null = `https://api.spotify.com/v1/playlists/${cleanPlaylistId}/items?limit=50`;
  let totalResults = 0;
  let fetchCount = 0;

  while (nextUrl && fetchCount < 4) {
    const response = await fetch(nextUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(
        `Spotify API failed: ${response.status} ${response.statusText}`,
      );
    }

    const data: SpotifyPlaylistResponse = await response.json();

    if (fetchCount === 0) {
      totalResults = data.total;
    }

    const fetchedItems: PlaylistTrack[] = (data.items ?? [])
      .map((entry: SpotifyPlaylistItem) => {
        const track = entry.item ?? entry.track;
        // 삭제된 곡·에피소드 등 표시할 수 없는 항목은 건너뛴다.
        if (!track?.id || !track.name) return null;
        return {
          id: track.id,
          title: track.name,
          artist:
            track.artists?.map((artist) => artist.name).join(", ") || "",
          thumbnail: track.album?.images?.[0]?.url || "",
          url: track.external_urls?.spotify || "",
        };
      })
      .filter((track): track is PlaylistTrack => track !== null);

    items = [...items, ...fetchedItems];
    nextUrl = data.next;
    fetchCount++;
  }

  return {
    totalResults,
    items,
  };
}

// --- 캐시 래퍼 ---
// 예전에는 /api/playlist가 자기 자신의 하위 라우트를 fetch(revalidate)로
// 호출해 캐시했는데, 프리뷰 Deployment Protection에 내부 호출이 막혔다.
// unstable_cache로 같은 6시간 캐시를 직접 건다. throw된 실패는 캐시되지 않는다.
export const getPlaylistTracks = unstable_cache(
  async (platform: PlaylistPlatform, playlistId: string): Promise<PlaylistTracks> => {
    switch (platform) {
      case "youtube":
        return getYouTubePlaylist(playlistId);
      case "spotify":
        return getSpotifyPlaylist(playlistId);
    }
  },
  ["playlist-tracks"],
  {
    revalidate: 21600, // 6시간 캐시 (하루 4번)
    tags: ["playlist-tracks"],
  },
);
