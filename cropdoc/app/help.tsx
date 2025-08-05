import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Sample FAQ data
const faqData = [
  {
    id: '1',
    question: 'How do I scan a crop?',
    answer: "Navigate to the 'Scan' tab from the bottom menu. Center the affected plant leaf or stem in the camera view and tap the capture button. Our AI will analyze the image and provide a result.",
  },
  {
    id: '2',
    question: 'What types of crops are supported?',
    answer: 'Our app currently supports Plantain, Maize, Tomato, and Cassava, with more crops being added in future updates.',
  },
  {
    id: '3',
    question: 'How accurate is the disease detection?',
    answer: 'Our AI model is trained on thousands of images to provide a high degree of accuracy. For best results, please ensure your photo is clear, well-lit, and focused on the affected area.',
  },
  {
    id: '4',
    question: 'Can I view my past scans?',
    answer: "Yes! Navigate to the 'More' tab and select 'History' to see a complete list of all your previous scans, including the images and results.",
  },
];

export default function HelpScreen() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const router = useRouter();

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Header with Back Navigation */}
      <Stack.Screen
        options={{
          headerTitle: 'Help & FAQs',
          headerShown: true,
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.replace('/more')} style={{ paddingHorizontal: 10 }}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {faqData.map((item) => (
          <View key={item.id} style={styles.faqItem}>
            <TouchableOpacity style={styles.questionContainer} onPress={() => toggleExpand(item.id)}>
              <Text style={styles.questionText}>{item.question}</Text>
              <Ionicons
                name={expandedId === item.id ? 'chevron-up-outline' : 'chevron-down-outline'}
                size={24}
                color="#4CAF50"
              />
            </TouchableOpacity>
            {expandedId === item.id && (
              <View style={styles.answerContainer}>
                <Text style={styles.answerText}>{item.answer}</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
  },
  faqItem: {
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 10,
    overflow: 'hidden',
  },
  questionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#ffffffff',
  },
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000ff',
    flex: 1,
  },
  answerContainer: {
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  answerText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#555',
  },
});
