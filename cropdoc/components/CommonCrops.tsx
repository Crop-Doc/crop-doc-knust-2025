import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Data for the common crops grid
const cropsData = [
  { name: 'Plantain', image: require('../assets/images/plantain.png') },
  { name: 'Maize', image: require('../assets/images/maize.png') },
  { name: 'Tomato', image: require('../assets/images/tomato.png') },
  { name: 'Cassava', image: require('../assets/images/cassava.png') },
];

const CommonCrops = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Common Crops</Text>
      <View style={styles.grid}>
        {cropsData.map((crop) => (
          <TouchableOpacity key={crop.name} style={styles.cropCard}>
            <ImageBackground 
              source={crop.image} 
              style={styles.imageBackground}
              imageStyle={{ borderRadius: 15 }} // Ensures image respects border radius
            >
              <Text style={styles.cropName}>{crop.name}</Text>
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cropCard: {
    width: '48%', // Creates a two-column layout
    height: 120,
    marginBottom: 15,
    borderRadius: 15,
  },
  imageBackground: {
    flex: 1,
    justifyContent: 'flex-end', // Positions the text at the bottom
    padding: 10,
  },
  cropName: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
});

export default CommonCrops;