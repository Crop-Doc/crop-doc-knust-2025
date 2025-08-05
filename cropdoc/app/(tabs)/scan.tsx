import { FontAwesome, Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const ScanScreen = () => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const router = useRouter();

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to take a photo!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      const imageAsset = result.assets[0];
      const fileSizeLimit = 5 * 1024 * 1024; // 5MB

      if (imageAsset.fileSize && imageAsset.fileSize > fileSizeLimit) {
        Alert.alert('Image Too Large', `The photo exceeds the 5MB limit.`);
      } else {
        setPhoto(imageAsset.uri);
      }
    }
  };

  const handleUsePhoto = () => {
    setIsAnalyzing(true);

    setTimeout(() => {
      setIsAnalyzing(false);
      setPhoto(null);
      router.push('/scan/result');
    }, 3000);
  };

  if (isAnalyzing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Analyzing Image...</Text>
        <Text style={styles.loadingSubtext}>Please wait a moment.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContent}>
        <View style={styles.takePhotoContainer}>
          {photo ? (
            <>
              <Image source={{ uri: photo }} style={styles.previewImage} />
              <View style={styles.previewButtons}>
                <TouchableOpacity onPress={() => setPhoto(null)} style={styles.previewButton}>
                  <Ionicons name="refresh" size={24} color="#333" />
                  <Text style={styles.previewButtonText}>Retake</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleUsePhoto} style={styles.previewButton}>
                  <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  <Text style={styles.previewButtonText}>Use Photo</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.cameraIconCircle}>
                <FontAwesome name="camera" size={38} color="white" />
              </View>
              <Text style={styles.infoText}>
                Get timely and accurate information to protect your harvest.
              </Text>
              <TouchableOpacity style={styles.takePhotoButton} onPress={takePhoto}>
                <FontAwesome name="camera" size={20} color="white" style={{ marginRight: 10 }} />
                <Text style={styles.takePhotoButtonText}>Take Photo</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        <View style={styles.resultsInfoContainer}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="#3E6B48"
            style={styles.infoIcon}
          />
          <View style={styles.infoList}>
            <Text style={styles.infoHeader}>For the best result:</Text>
            <View style={styles.infoListItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.infoListText}>ensure the image is clear and well-lit.</Text>
            </View>
            <View style={styles.infoListItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.infoListText}>
                Point your camera at the affected plant leaf or stem.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center' },
  mainContent: { flex: 1, width: '100%', padding: 20 },
  takePhotoContainer: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 20,
    backgroundColor: '#ffffffff',
    padding: 25,
    alignItems: 'center',
  },
  cameraIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#333',
    fontWeight: '500',
    lineHeight: 25,
    marginBottom: 30,
  },
  takePhotoButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
  },
  takePhotoButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  previewImage: { width: '100%', height: 200, borderRadius: 12, resizeMode: 'cover', marginBottom: 20 },
  resultsInfoContainer: {
    marginTop: 30,
    backgroundColor: '#E8F5E9',
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
  },
  infoIcon: { marginRight: 10 },
  infoList: { flex: 1 },
  infoHeader: { color: '#3E6B48', fontWeight: 'bold', marginBottom: 10, fontSize: 16 },
  infoListItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  bulletPoint: { fontSize: 16, color: '#3E6B48', marginRight: 8 },
  infoListText: { flex: 1, fontSize: 15, color: '#3E6B48', lineHeight: 22 },
  previewButtons: { flexDirection: 'row', justifyContent: 'space-around', width: '100%' },
  previewButton: { alignItems: 'center', padding: 10 },
  previewButtonText: { color: '#333', marginTop: 5, fontWeight: 'bold', fontSize: 16 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: { fontSize: 22, fontWeight: 'bold', color: '#333', marginTop: 20 },
  loadingSubtext: { fontSize: 16, color: '#666', marginTop: 10 },
});

export default ScanScreen;
