import { Stack } from 'expo-router';
import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Privacy Policy', headerShown: true, headerShadowVisible: false }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.lastUpdated}>Effective Date: July 14, 2025</Text>
        <Text style={styles.heading}>1. Introduction</Text>
        <Text style={styles.paragraph}>AgroScan (“we”, “our”, “us”) respects your privacy. This Privacy Policy explains how we collect, use, and protect your information when you use our crop disease detection mobile application.</Text>
        <Text style={styles.heading}>2. Information We Collect</Text>
        <Text style={styles.paragraph}>We may collect the following data: Photos uploaded for crop disease detection, device information (e.g., model, OS version), usage data, optional user input, and location data (only if required and permitted by you).</Text>
        <Text style={styles.heading}>3. How We Use Your Data</Text>
        <Text style={styles.paragraph}>We use your data to detect diseases using AI algorithms, improve detection accuracy, generate scan history and analytics, and support app development and bug fixes.</Text>
        <Text style={styles.heading}>9. Contact Us</Text>
        <Text style={styles.paragraph}>For questions or concerns, contact us at: support@agroscan.app</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20 },
  lastUpdated: { fontSize: 14, color: '#6c757d', fontStyle: 'italic', marginBottom: 20 },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  paragraph: { fontSize: 16, lineHeight: 24, color: '#555', marginBottom: 25 },
});