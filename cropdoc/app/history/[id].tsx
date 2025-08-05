import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

// We use the same data source. In a real app, you would fetch this by ID.
const allScans = [
  { id: '1', crop: 'Plantain', disease: 'Black Sigatoka', confidence: 86.87, time: 'Jul 11, 2025 - 9:30 AM', image: require('../../assets/images/recent_plantain1.png'), suggestion: 'Apply appropriate fungicides and remove affected leaves.' },
  { id: '2', crop: 'Plantain', disease: 'Anthracnose', confidence: 95.57, time: 'Jul 08, 2025 - 2:15 PM', image: require('../../assets/images/recent_plantain2.png'), suggestion: 'Improve air circulation and use protective fungicides.' },
  { id: '3', crop: 'Tomato', disease: 'Septoria leaf spot', confidence: 23.58, time: 'Jul 07, 2025 - 11:00 AM', image: require('../../assets/images/recent_tomato.png'), suggestion: 'Low confidence. Monitor plant for further symptoms.' },
  { id: '4', crop: 'Maize', disease: 'Northern leaf blight', confidence: 78.41, time: 'Jun 28, 2025 - 4:00 PM', image: require('../../assets/images/maize.png'), suggestion: 'Use resistant hybrids and apply fungicides as needed.' },
  { id: '5', crop: 'Cassava', disease: 'Cassava mosaic disease', confidence: 91.20, time: 'Jun 21, 2025 - 1:45 PM', image: require('../../assets/images/cassava.png'), suggestion: 'Remove and destroy infected plants. Use virus-free planting materials.' },
];

export default function ScanDetailScreen() {
  const { id } = useLocalSearchParams();
  const scan = allScans.find(s => s.id === id);

  if (!scan) {
    return <Text>Scan not found!</Text>;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Scan Details', headerShown: true,}} />
      <ScrollView>
        <Image source={scan.image} style={styles.fullImage} />
        <View style={styles.content}>
          <Text style={styles.title}>AI Prediction</Text>
          <Text style={styles.disease}>{scan.disease}</Text>
          <Text style={styles.confidence}>({scan.confidence.toFixed(2)}% confidence)</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Crop:</Text>
            <Text style={styles.detailValue}>{scan.crop}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date of Scan:</Text>
            <Text style={styles.detailValue}>{scan.time}</Text>
          </View>

          <Text style={styles.title}>Suggested Actions</Text>
          <Text style={styles.suggestion}>{scan.suggestion}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  fullImage: { width: '100%', height: 300, resizeMode: 'cover' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  disease: { fontSize: 28, fontWeight: 'bold', color: '#4CAF50' },
  confidence: { fontSize: 16, color: '#ff0000ff', fontStyle: 'italic', marginBottom: 20 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  detailLabel: { fontSize: 16, fontWeight: 'bold' },
  detailValue: { fontSize: 16, color: '#4CAF50' },
  suggestion: { fontSize: 16, lineHeight: 24, color: '#4CAF50' },
});