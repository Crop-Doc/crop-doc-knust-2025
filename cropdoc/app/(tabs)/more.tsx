import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MoreListItem from '../../components/MoreListItem';

const moreItems = [
  { href: '/settings', icon: 'settings-outline', title: 'Settings', description: 'Customize your app experience. Manage your preferences, choose your preferred language, and monitor storage usage all in one place.' },
  { href: '/history', icon: 'history', iconSet: 'MaterialIcons', title: 'History', description: 'Review your past activity with detailed statistics and insights. Analyze trends over time and easily export your data for future reference.' },
  { href: '/about', icon: 'information-circle-outline', title: 'About', description: 'Learn more about the CropDoc mission, our technology, and the team dedicated to helping you achieve better harvests.' },
  { href: '/help', icon: 'help-circle-outline', title: 'Help', description: 'Need assistance? Explore tips, browse FAQs, or dive into the user guide to make the most of the app.' },
  { href: '/feedback', icon: 'chatbox-ellipses-outline', title: 'Feedback', description: "We'd love to hear from you! Share your suggestions, rate the app, or report any issues to help us improve your experience." },
];

const MoreScreen = () => {
  const router = useRouter();
  // --- ADDED CODE START ---
  const [isSigningOut, setIsSigningOut] = useState(false); // New state for loading

  const handleSignOut = () => {
    // Show a confirmation alert before signing out
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Sign Out", 
          style: "destructive",
          onPress: () => performSignOut(),
        }
      ]
    );
  };
  
  const performSignOut = async () => {
    setIsSigningOut(true); // Show the loading circle

    // Simulate a short delay
    setTimeout(async () => {
      try {
        await AsyncStorage.removeItem('@userToken');
        router.replace('/(auth)');
      } catch (e) {
        console.error("Failed to sign out", e);
      } finally {
        setIsSigningOut(false);
      }
    }, 1000);
  };
  // --- ADDED CODE END ---

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.list}>
          {moreItems.map((item, index) => (
            <MoreListItem
              key={index}
              icon={item.icon as any}
              iconSet={item.iconSet as any}
              title={item.title}
              description={item.description}
              href={item.href}
            />
          ))}
        </View>
        <TouchableOpacity 
          style={styles.signOutButton} 
          onPress={handleSignOut} 
          disabled={isSigningOut}
        >
          {isSigningOut ? (
            <ActivityIndicator color="#D32F2F" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={24} color="#D32F2F" />
              <Text style={styles.signOutButtonText}>Sign Out</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 100,
  },
  list: {
    width: '100%',
  },

  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8F8',
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
    height: 65,
  },
  signOutButtonText: {
    color: '#D32F2F',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },

});

export default MoreScreen;