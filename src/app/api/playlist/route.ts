import { NextRequest, NextResponse } from 'next/server';
import { getPlaylistTracks } from '@/services/playlistTracksService';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const platform = searchParams.get('platform');
  const playlistId = searchParams.get('playlistId');

  if (!platform || !playlistId) {
    return NextResponse.json({ error: 'Platform and Playlist ID are required' }, { status: 400 });
  }

  if (platform !== 'youtube' && platform !== 'spotify') {
    return NextResponse.json({ error: 'Unsupported platform' }, { status: 400 });
  }

  try {
    const data = await getPlaylistTracks(platform, playlistId);
    return NextResponse.json(data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`[API PLAYLIST] Error fetching ${platform} playlist (${playlistId}):`, errorMessage);
    return NextResponse.json({ error: `Failed to fetch ${platform} playlist`, details: errorMessage }, { status: 500 });
  }
}
