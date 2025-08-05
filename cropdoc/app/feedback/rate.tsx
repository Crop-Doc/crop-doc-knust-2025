import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RateAppScreen() {
  const [rating, setRating] = useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Rate App', headerShown: true,}} />
      <View style={styles.content}>
        <Text style={styles.prompt}>Your feedback is important to us! Help us improve your experience by sharing your thoughts and suggestions</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Ionicons
                name={star <= rating ? 'star' : 'star-outline'}
                size={40}
                color={star <= rating ? '#FFC107' : '#C0C0C0'}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.textInput}
          placeholder="Tell us what you liked or what we can improve. Got a suggestion? Share your ideas..."
          multiline
        />

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20 },
  prompt: { fontSize: 16, color: '#333', textAlign: 'center', marginBottom: 30 },
  starsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 30 },
  textInput: { height: 120, borderColor: '#4CAF50', borderWidth: 1, borderRadius: 10, padding: 10, textAlignVertical: 'top', marginBottom: 30, fontSize: 16 },
  button: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});