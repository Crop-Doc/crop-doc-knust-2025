import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import * as Updates from 'expo-updates';
import React, { useEffect, useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import i18n from '../../lib/i18n/i18n';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'tw', name: 'Twi' },
];

export default function LanguageScreen() {
  const [selectedLanguage, setSelectedLanguage] = useState(i18n.locale);

  useEffect(() => {
    const loadStoredLanguage = async () => {
      const storedLang = await AsyncStorage.getItem('user-language');
      if (storedLang && storedLang !== selectedLanguage) {
        i18n.locale = storedLang;
        setSelectedLanguage(storedLang);
      }
    };
    loadStoredLanguage();
  }, [selectedLanguage]);

  const handleLanguageChange = async (langCode: string) => {
    try {
      if (langCode === selectedLanguage) return;
      i18n.locale = langCode;
      setSelectedLanguage(langCode);
      await AsyncStorage.setItem('user-language', langCode);
      Alert.alert('Language Changed', 'The app will reload to apply the changes.', [
        {
          text: 'OK',
          onPress: async () => await Updates.reloadAsync(),
        },
      ]);
    } catch (e) {
      console.error('Failed to set language', e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: i18n.t('language'), headerShown: true }} />
      <View style={styles.listContainer}>
        <Text style={styles.title}>{i18n.t('language')}</Text>
        <Text style={styles.titlesub}>{i18n.t('choose_language') || 'Choose the language you want to use to personalise your experience'}</Text>

        {languages.map((lang) => (
          <TouchableOpacity key={lang.code} style={styles.item} onPress={() => handleLanguageChange(lang.code)}>
            <Text style={styles.itemText}>{lang.name}</Text>
            {selectedLanguage === lang.code && <Ionicons name="checkmark-circle" size={24} color="#28A745" />}
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  listContainer: { paddingTop: 70, paddingHorizontal: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  titlesub: { fontSize: 16, marginBottom: 20 },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  itemText: { fontSize: 18 },
});
