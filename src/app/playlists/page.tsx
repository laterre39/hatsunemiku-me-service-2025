import PlaylistsClient from '@/components/PlaylistsClient';
import { Metadata } from "next";
import { getVocaPlaylists } from "@/services/playlistService";

export const metadata: Metadata = {
  alternates: { canonical: '/playlists' },
  title: 'Playlist',
  description: '취향 저격 보카로 플리, 지금 바로 들어보세요.',
  openGraph: {
    title: 'Playlist | Vocaloid.me',
    description: '취향 저격 보카로 플리, 지금 바로 들어보세요.',
    url: 'https://vocaloid.me/playlists',
  },
};

export default async function PlaylistsPage() {
  // DB에서 플레이리스트 목록 조회
  const playlists = await getVocaPlaylists();

  return (
    <main>
      <PlaylistsClient playlists={playlists} />
    </main>
  );
}
