import { Stack } from 'expo-router';
import React from 'react';
import { Alert, Button, SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function StorageScreen() {
  const clearCache = () => {
    Alert.alert('Clear Cache', 'Are you sure you want to clear the app cache?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', onPress: () => console.log('Cache cleared'), style: 'destructive' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Storage' ,headerShown: true}} />
      <View style={styles.content}>
        <Text style={styles.title}>Storage Usage</Text>
        <View style={styles.usageContainer}>
          <View style={styles.usageRow}>
            <Text style={styles.usageLabel}>Scan History</Text>
            <Text style={styles.usageValue}>124.5 MB</Text>
          </View>
          <View style={styles.usageRow}>
            <Text style={styles.usageLabel}>App Cache</Text>
            <Text style={styles.usageValue}>32.1 MB</Text>
          </View>
        </View>
        <Button title="Clear Cache" color="#E53935" onPress={clearCache} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  usageContainer: { backgroundColor: '#F8F9FA', borderRadius: 10, padding: 15, marginBottom: 30 },
  usageRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  usageLabel: { fontSize: 16 },
  usageValue: { fontSize: 16, fontWeight: 'bold' },
  
});