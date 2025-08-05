import { Link, useRouter } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleSkip = () => {
    router.push('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipButtonText}>Skip</Text>
      </TouchableOpacity>
      
      <Image source={require('../../assets/images/icon.png')} style={styles.logo} />
      <Text style={styles.title}>CropDoc</Text>
      <Text style={styles.subtitle}>You have to sign up or log in to continue</Text>
      
      <Link href="/(auth)/signup" asChild>
        <TouchableOpacity style={styles.buttonPrimary}>
          <Text style={styles.buttonPrimaryText}>Sign Up</Text>
        </TouchableOpacity>
      </Link>
      
      <Link href="/(auth)/login" asChild>
        <TouchableOpacity style={styles.buttonSecondary}>
          <Text style={styles.buttonSecondaryText}>Login</Text>
        </TouchableOpacity>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', padding: 20 },
  logo: { width: 120, height: 120, resizeMode: 'contain', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#6c757d', marginBottom: 40 },
  buttonPrimary: { backgroundColor: '#4CAF50', width: '100%', padding: 15, borderRadius: 30, alignItems: 'center', marginBottom: 15 },
  buttonPrimaryText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  buttonSecondary: { backgroundColor: 'black', width: '100%', padding: 15, borderRadius: 30, alignItems: 'center' },
  buttonSecondaryText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 10,
  },
  skipButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
});