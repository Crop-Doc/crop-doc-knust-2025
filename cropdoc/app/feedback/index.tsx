import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const feedbackItems = [
  {
    href: '/feedback/rate',
    icon: 'language',
    iconSet: 'Ionicons',
    title: 'Rate app',
    subtitle: 'Your feedback helps us grow Tap below to rate us' 
  },
  {
    href: '/feedback/report',
    icon: 'tune-variant',
    iconSet: 'MaterialCommunity',
    title: 'Feedback',
    subtitle: 'Tell us what you like or what we can improve. Your input helps make CropDoc better for all farmers'
  }
];

export default function FeedbackHubScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Rate',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.replace('/more')} style={{ paddingHorizontal: 10 }}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />
      <View style={styles.listContainer}>
        {feedbackItems.map((item) => {
          const IconComponent =
            item.iconSet === 'MaterialCommunity' ? MaterialCommunityIcons : Ionicons;
          return (
            <Link key={item.title} href={item.href} asChild>
              <TouchableOpacity style={styles.itemContainer}>
                <IconComponent name={item.icon as any} size={24} color="#000000" style={styles.icon} />
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.subtitle}>{item.subtitle}</Text>
                </View>
              </TouchableOpacity>
            </Link>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  listContainer: { paddingTop: 20, paddingHorizontal: 16 },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#ffffffff',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 15
  },
  icon: { marginRight: 20 },
  textContainer: { flex: 1 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#000000' },
  subtitle: { fontSize: 15, color: '#555', marginTop: 2 }
});
