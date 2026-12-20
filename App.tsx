import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { Track } from './src/types/track';
import { mockSource } from './src/sources/mockSource';

export default function App() {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
    });
    loadTracks('');

    return () => {
      if (sound) sound.unloadAsync();
    };
  }, []);

  const loadTracks = async (text: string) => {
    const results = await mockSource.search(text);
    setTracks(results);
  };

  const playTrack = async (track: Track) => {
    try {
      if (sound) await sound.unloadAsync();
      const streamUrl = track.streamUrl || (await mockSource.getStreamUrl(track.id));
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: streamUrl },
        { shouldPlay: true }
      );
      setSound(newSound);
      setCurrentTrack(track);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) setIsPlaying(status.isPlaying);
      });
    } catch (e) {
      console.error('Ошибка воспроизведения:', e);
    }
  };

  const togglePlayPause = async () => {
    if (!sound) return;
    if (isPlaying) await sound.pauseAsync();
    else await sound.playAsync();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <Text style={styles.header}>MyMusic</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#b3b3b3" />
        <TextInput
          style={styles.searchInput}
          placeholder="Найти трек или артиста..."
          placeholderTextColor="#b3b3b3"
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            loadTracks(text);
          }}
        />
      </View>

      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.trackRow} onPress={() => playTrack(item)}>
            <Image source={{ uri: item.coverUrl }} style={styles.cover} />
            <View style={styles.trackInfo}>
              <Text style={styles.trackTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.trackArtist} numberOfLines={1}>{item.artist}</Text>
            </View>
            <Ionicons
              name={currentTrack?.id === item.id && isPlaying ? 'volume-high' : 'play'}
              size={22}
              color={currentTrack?.id === item.id ? '#1DB954' : '#b3b3b3'}
            />
          </TouchableOpacity>
        )}
      />

      {currentTrack && (
        <View style={styles.miniPlayer}>
          <Image source={{ uri: currentTrack.coverUrl }} style={styles.miniCover} />
          <View style={styles.trackInfo}>
            <Text style={styles.trackTitle} numberOfLines={1}>{currentTrack.title}</Text>
            <Text style={styles.trackArtist} numberOfLines={1}>{currentTrack.artist}</Text>
          </View>
          <TouchableOpacity onPress={togglePlayPause} style={styles.playBtn}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingHorizontal: 16, paddingTop: 12 },
  header: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 16,
  },
  searchInput: { flex: 1, color: '#fff', marginLeft: 8, fontSize: 16 },
  trackRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cover: { width: 52, height: 52, borderRadius: 6, marginRight: 12 },
  trackInfo: { flex: 1 },
  trackTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
  trackArtist: { color: '#b3b3b3', fontSize: 13, marginTop: 2 },
  miniPlayer: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 16,
    backgroundColor: '#242424',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 8,
  },
  miniCover: { width: 44, height: 44, borderRadius: 6, marginRight: 10 },
  playBtn: { padding: 6 },
});
