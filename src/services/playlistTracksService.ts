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

// --- 캐시 래퍼 ---
// 예전에는 /api/playlist가 자기 자신의 하위 라우트를 fetch(revalidate)로
// 호출해 캐시했는데, 프리뷰 Deployment Protection에 내부 호출이 막혔다.
// unstable_cache로 같은 6시간 캐시를 직접 건다. throw된 실패는 캐시되지 않는다.
export const getPlaylistTracks = unstable_cache(
  async (playlistId: string): Promise<PlaylistTracks> => getYouTubePlaylist(playlistId),
  ["playlist-tracks"],
  {
    revalidate: 21600, // 6시간 캐시 (하루 4번)
    tags: ["playlist-tracks"],
  },
);
