import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Switch, Text, View } from 'react-native';

export default function PreferenceScreen() {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [inAppSounds, setInAppSounds] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Preferences', headerShown: true}}  />
      <View style={styles.listContainer}>
        <View style={styles.item}>
          <Text style={styles.itemText}>Enable Push Notifications</Text>
          <Switch
            value={pushNotifications}
            onValueChange={setPushNotifications}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={pushNotifications ? '#4CAF50' : '#f4f3f4'}
          />
        </View>
        <View style={styles.item}>
          <Text style={styles.itemText}>In-App Sounds</Text>
          <Switch
            value={inAppSounds}
            onValueChange={setInAppSounds}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={inAppSounds ? '#4CAF50' : '#f4f3f4'}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  listContainer: { paddingTop: 20, paddingHorizontal: 16 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  itemText: { fontSize: 16 },
});