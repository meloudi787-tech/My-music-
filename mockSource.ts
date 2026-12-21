import { MusicSource, Track } from './track';

const MOCK_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Night Drive',
    artist: 'Synthwave Demo',
    coverUrl: 'https://picsum.photos/300/300?random=1',
    duration: 210,
    sourceType: 'mock',
    streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: '2',
    title: 'Midnight Bass',
    artist: 'Lo-Fi Beats',
    coverUrl: 'https://picsum.photos/300/300?random=2',
    duration: 185,
    sourceType: 'mock',
    streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
];

export const mockSource: MusicSource = {
  name: 'mock',
  async search(query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return MOCK_TRACKS;
    return MOCK_TRACKS.filter(
      (t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)
    );
  },
  async getStreamUrl(trackId: string) {
    const track = MOCK_TRACKS.find((t) => t.id === trackId);
    if (!track?.streamUrl) throw new Error('Stream URL not found');
    return track.streamUrl;
  },
};
