import { Stack } from 'expo-router';
import React from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';

const Header = () => {
  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'CropDoc',
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: '#FFFFFF' },
        }}
      />
            
      <ImageBackground
        source={require('../assets/images/hero_plant.png')}
        style={styles.heroSection}
        imageStyle={styles.heroImageStyle} // Style for the actual image
      >
        
        <View style={styles.overlay}>
          <Text style={styles.heroTitle}>See, Know, Grow </Text>
          <Text style={styles.heroSubtitle}>visually analyze crop diseases in seconds.
</Text>
          <Text style={styles.heroDescription}>
            Don&apos;t let disease ruin your hard work. Our app uses advanced AI technology to quickly spot common diseases in your Plantain, Cassava, Maize, and more. Take control of your crop health today for a more successful tomorrow.
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  heroSection: {
    
    height: 500, 
    borderRadius: 20,
    overflow: 'hidden', 
    justifyContent: 'center', 
    alignItems: 'center', 
  },
  heroImageStyle: {
    resizeMode: 'cover', 
  },
  overlay: {
    flex: 1,
    width: '100%',
    backgroundColor: '#0000006c', // Adds a dark tint for readability
    padding: 20,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroSubtitle: {
  fontSize: 16,
  color: '#ffffffff',
  fontStyle: 'italic',
  textAlign: 'center',
    
  },
  heroDescription: {
  fontSize: 16,
  color: '#FFFFFF',
  textAlign: 'center',
  lineHeight: 20,
  marginTop: 220,
  },
});

export default Header;