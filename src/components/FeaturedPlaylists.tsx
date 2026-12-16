import { VocaPlaylist } from "@/services/playlistService";
import PlaylistCardFeatured from "./PlaylistCardFeatured";

interface FeaturedPlaylistsProps {
  playlists: VocaPlaylist[];
  onMoveToPlaylist: (playlistId: string, platform: string) => void;
}

export default function FeaturedPlaylists({ playlists, onMoveToPlaylist }: FeaturedPlaylistsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {playlists.map((playlist, index) => (
        <PlaylistCardFeatured
          key={`${playlist.platform}-${playlist.id}`}
          playlistId={playlist.id}
          platform={playlist.platform}
          playlistTitle={playlist.title}
          description={playlist.description}
          creator={playlist.creator}
          index={index}
          onMoveToPlaylist={onMoveToPlaylist}
        />
      ))}
    </div>
  );
}
