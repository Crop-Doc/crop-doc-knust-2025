import { Stack } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ScanResultScreen() {
  // In a real app, you would pass the image URI to display it
  // const { imageUri } = useLocalSearchParams();

  // Mock data to match your UI screenshot
  const mockResult = {
    prediction: 'Black Sigatoka',
    confidence: 86.87,
    crop: 'Plantain',
    date: 'Jul 11, 2025 - 9:30 AM',
    actions: 'Apply appropriate fungicides and remove affected leaves.',
    image: require('../../assets/images/recent_plantain1.png'), // Using a placeholder image
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Scan Details', headerShown: true,}} />
      <ScrollView>
        <Image source={mockResult.image} style={styles.fullImage} />
        <View style={styles.content}>
          <Text style={styles.title}>AI Prediction</Text>
          <Text style={styles.disease}>{mockResult.prediction}</Text>
          <Text style={styles.confidence}>({mockResult.confidence}% confidence)</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Crop:</Text>
            <Text style={styles.detailValue}>{mockResult.crop}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date of Scan:</Text>
            <Text style={styles.detailValue}>{mockResult.date}</Text>
          </View>

          <Text style={styles.title}>Suggested Actions</Text>
          <Text style={styles.suggestion}>{mockResult.actions}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  fullImage: { width: '100%', height: 250, resizeMode: 'cover' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', marginTop: 15, marginBottom: 5 },
  disease: { fontSize: 32, fontWeight: 'bold', color: '#4CAF50' },
  confidence: { fontSize: 18, color: '#D32F2F', fontStyle: 'italic', marginBottom: 25 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EEEEEE' },
  detailLabel: { fontSize: 16, color: '#555' },
  detailValue: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  suggestion: { fontSize: 16, lineHeight: 24, color: '#333' },
});