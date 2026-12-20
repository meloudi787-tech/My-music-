export type SourceType = 'mock' | 'youtube' | 'soundcloud' | 'local';

export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  duration: number;
  sourceType: SourceType;
  streamUrl?: string;
}

export interface MusicSource {
  name: SourceType;
  search(query: string): Promise<Track[]>;
  getStreamUrl(trackId: string): Promise<string>;
}
