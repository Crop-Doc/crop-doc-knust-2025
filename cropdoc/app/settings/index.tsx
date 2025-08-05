import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const settingsItems = [
  {
    href: '/settings/language',
    icon: 'language',
    iconSet: 'Ionicons',
    title: 'Language',
    subtitle: 'Choose your preferred app language',
  },
  {
    href: '/settings/preference',
    icon: 'tune-variant',
    iconSet: 'MaterialCommunity',
    title: 'Preference',
    subtitle: 'Customize how the app works for you',
  },
  {
    href: '/settings/storage',
    icon: 'folder-outline',
    iconSet: 'Ionicons',
    title: 'Storage',
    subtitle: 'View and manage your app data usage',
  },
];

export default function SettingsHubScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Header with custom back to /more */}
      <Stack.Screen
        options={{
          title: 'Settings',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.replace('/more')}
              style={{ paddingHorizontal: 10 }}
            >
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.listContainer}>
        {settingsItems.map((item) => {
          const IconComponent =
            item.iconSet === 'MaterialCommunity'
              ? MaterialCommunityIcons
              : Ionicons;

          return (
            <Link key={item.title} href={item.href} asChild>
              <TouchableOpacity style={styles.itemContainer}>
                <IconComponent
                  name={item.icon as any}
                  size={24}
                  color="#000000"
                  style={styles.icon}
                />
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.subtitle}>{item.subtitle}</Text>
                </View>
              </TouchableOpacity>
            </Link>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContainer: {
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#ffffffff',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 15,
  },
  icon: {
    marginRight: 20,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000ff',
  },
  subtitle: {
    fontSize: 15,
    color: '#555',
    marginTop: 2,
  },
});
