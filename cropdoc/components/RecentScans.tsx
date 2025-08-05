import { Link } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const scans = [
  { crop: 'Plantain', disease: 'Black Sigatoka', confidence: 86.87, time: '3 days ago', image: require('../assets/images/recent_plantain1.png') },
  { crop: 'Plantain', disease: 'Anthracnose', confidence: 95.57, time: '6 days ago', image: require('../assets/images/recent_plantain2.png') },
  { crop: 'Tomato', disease: 'Septoria leaf spot', confidence: 23.58, time: '1 week ago', image: require('../assets/images/recent_tomato.png') },
];

const RecentScans = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent</Text>

        <Link href="/history" asChild>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </Link>
      </View>
      {scans.map((scan, index) => (
        <View key={index} style={styles.scanItem}>
          <Image source={scan.image} style={styles.scanImage} />
          <View style={styles.scanDetails}>
            <Text style={styles.scanDisease} numberOfLines={1}>{scan.disease}</Text>
            <Text style={styles.scanCrop}>{scan.crop}</Text>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${scan.confidence}%` }]} />
            </View>
            <Text style={styles.scanConfidence}>{scan.confidence.toFixed(2)}%</Text>
          </View>
          <Text style={styles.scanTime}>{scan.time}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  viewAll: {
    fontSize: 14,
    color: '#4CAF50',
  },
  scanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  scanImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  scanDetails: {
    flex: 1,
    marginLeft: 15,
  },
  scanDisease: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanCrop: {
    fontSize: 14,
    color: '#4CAF50',
    marginBottom: 5,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#E9ECEF',
    borderRadius: 3,
    marginTop: 5,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  scanConfidence: {
    fontSize: 12,
    color: '#000000',
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  scanTime: {
    fontSize: 12,
    color: '#000000',
    marginLeft: 10,
  },
});

export default RecentScans;