import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const problems = ['App Crashing', 'Slow Performance', 'UI/Display Bug', 'Other'];

export default function ReportProblemScreen() {
  const [selectedProblem, setSelectedProblem] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Feedback', headerShown: true, }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.prompt}>Your feedback is important to us! Help us improve your experience by sharing your thoughts and suggestions</Text>
        
        <Text style={styles.sectionTitle}>Report a Problem</Text>
        <View style={styles.radioGroup}>
          {problems.map((problem) => (
            <TouchableOpacity key={problem} style={styles.radioItem} onPress={() => setSelectedProblem(problem)}>
              <Ionicons
                name={selectedProblem === problem ? 'radio-button-on' : 'radio-button-off'}
                size={24}
                color={selectedProblem === problem ? '#4CAF50' : '#C0C0C0'}
              />
              <Text style={styles.radioLabel}>{problem}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Describe Issue</Text>
        <TextInput style={styles.textInput} placeholder="Please tell us more about your issue" multiline />

       
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20 },
  prompt: { fontSize: 16, color: '#000000', textAlign: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#000000', marginBottom: 15, marginTop: 10 },
  radioGroup: { marginBottom: 20 },
  radioItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  radioLabel: { marginLeft: 10, fontSize: 16 },
  textInput: { height: 120, borderColor: '#4CAF50', borderWidth: 1, borderRadius: 10, padding: 10, textAlignVertical: 'top', marginBottom: 20, fontSize: 16 },
  textInputShort: { height: 60, borderColor: '#4CAF50', borderWidth: 1, borderRadius: 10, padding: 10, textAlignVertical: 'top', marginBottom: 30, fontSize: 16 },
  button: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});