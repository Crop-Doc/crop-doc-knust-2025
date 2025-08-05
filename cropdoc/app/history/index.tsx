import { Ionicons } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Scan {
  id: string;
  crop: string;
  disease: string;
  confidence: number;
  time: string;
  image: any;
}

const allScans: Scan[] = [
  { id: '1', crop: 'Plantain', disease: 'Black Sigatoka', confidence: 86.87, time: 'Jul 11, 2025', image: require('../../assets/images/recent_plantain1.png') },
  { id: '2', crop: 'Plantain', disease: 'Anthracnose', confidence: 95.57, time: 'Jul 08, 2025', image: require('../../assets/images/recent_plantain2.png') },
  { id: '3', crop: 'Tomato', disease: 'Septoria leaf spot', confidence: 23.58, time: 'Jul 07, 2025', image: require('../../assets/images/recent_tomato.png') },
  { id: '4', crop: 'Maize', disease: 'Northern leaf blight', confidence: 78.41, time: 'Jun 28, 2025', image: require('../../assets/images/maize.png') },
  { id: '5', crop: 'Cassava', disease: 'Cassava mosaic disease', confidence: 91.20, time: 'Jun 21, 2025', image: require('../../assets/images/cassava.png') },
];

const ScanHistoryItem = ({ item }: { item: Scan }) => (
  <Link href={`/history/${item.id}`} asChild>
    <TouchableOpacity style={styles.scanItem}>
      <Image source={item.image} style={styles.scanImage} />
      <View style={styles.scanDetails}>
        <Text style={styles.scanDisease} numberOfLines={1}>{item.disease}</Text>
        <Text style={styles.scanCrop}>{item.crop}</Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${item.confidence}%` }]} />
        </View>
        <Text style={styles.scanConfidence}>{item.confidence.toFixed(2)}%</Text>
      </View>
      <Text style={styles.scanTime}>{item.time}</Text>
    </TouchableOpacity>
  </Link>
);

export default function HistoryListScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'History',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.replace('/more')} style={{ paddingHorizontal: 10 }}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          )
        }}
      />

      <FlatList
        data={allScans}
        renderItem={ScanHistoryItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No scan records found</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  listContainer: { padding: 20 },
  scanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 12
  },
  scanImage: { width: 60, height: 60, borderRadius: 10 },
  scanDetails: { flex: 1, marginLeft: 15 },
  scanDisease: { fontSize: 16, fontWeight: 'bold' },
  scanCrop: { fontSize: 14, color: '#6c757d', marginBottom: 5 },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#E9ECEF',
    borderRadius: 3,
    marginTop: 5
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3
  },
  scanConfidence: {
    fontSize: 12,
    color: '#6c757d',
    alignSelf: 'flex-start',
    marginTop: 2
  },
  scanTime: {
    fontSize: 12,
    color: '#6c757d',
    marginLeft: 10
  },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#6c757d' },
});