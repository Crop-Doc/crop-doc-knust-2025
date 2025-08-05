import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import CommonCrops from '../../components/CommonCrops';
import Header from '../../components/Header';
import RecentScans from '../../components/RecentScans';

const HomeScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <Header />
        <CommonCrops />
        <RecentScans />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff',
  },
});

export default HomeScreen;

