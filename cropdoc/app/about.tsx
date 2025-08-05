import { Ionicons } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Team member data
const teamMembers = [
  { name: 'Ben', role: 'UI/UX & Front-end' },
  { name: 'Adolph', role: 'Back-end & Model Trainer' },
  { name: 'Py', role: 'UI/UX, Front-end & QA' },
];

export default function AboutScreen() {
  const appVersion = '1.0.3';
  const lastUpdated = 'July 2025';
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Header with Back to /more */}
      <Stack.Screen
        options={{
          headerTitle: 'About Us', 
          headerShadowVisible: false,
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.replace('/more')} style={{ paddingHorizontal: 10  }}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* 1. App Name & Logo */}
        <View style={styles.headerSection}>
          <Text style={styles.sectionTitle}>CropDoc</Text>
          <Text style={styles.paragraph}>
            <Text style={styles.paragraph}>
            Welcome to CropDoc, your smart farming companion!
            We’re on a mission to help farmers protect their crops, boost yields, and make informed decisions—all with the power of AI.
          </Text>
          </Text>
        </View>

        {/* 2. Mission Statement */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.paragraph}>
            &quot;Empowering farmers with AI-driven tools to detect and prevent crop diseases early, improve yield, and ensure food security.&quot;
          </Text>
        </View>

        {/* 4. Technology Behind the App */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technology</Text>
          <Text style={styles.paragraph}>
            CropDoc uses advanced AI-based image recognition, trained on thousands of real disease images, to deliver instant results and provide actionable recommendations.
          </Text>
          <Text style={styles.paragraph}>
            <Text style={{ fontWeight: 'bold' }}>What We Do:</Text> CropDoc uses advanced AI and computer vision to detect common diseases in local crops such as:
          </Text>
          <View style={{ marginLeft: 20, marginBottom: 10 }}>
            <Text style={styles.paragraph}>{'\u2022'} Maize</Text>
            <Text style={styles.paragraph}>{'\u2022'} Plantain</Text>
            <Text style={styles.paragraph}>{'\u2022'} Yam</Text>
            <Text style={styles.paragraph}>{'\u2022'} Tomato</Text>
            <Text style={styles.paragraph}>{'\u2022'} Cassava</Text>
          </View>
          <Text style={styles.paragraph}>
            With just a simple image upload, farmers can get instant feedback on crop health and receive personalized advice on what to do next.
          </Text>
        </View>

        {/* 5. Who We Serve */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why We Exist</Text>
          <Text style={styles.paragraph}>
            In regions like Ghana, farmers face major challenges due to crop diseases, poor access to agricultural information, and limited support systems.
            CropDoc bridges this gap by putting reliable, fast, and easy-to-use disease detection tools right in the hands of those who need them most.
          </Text>
        </View>

        {/* 6. Meet the Team */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meet the Team</Text>
          <View style={styles.teamContainer}>
            {teamMembers.map((member) => (
              <View key={member.name} style={styles.teamMember}>
                <View style={styles.teamPhotoPlaceholder}>
                  <Ionicons name="person" size={40} color="#08e35fff" />
                </View>
                <Text style={styles.teamName}>{member.name}</Text>
                <Text style={styles.teamRole}>{member.role}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 8. Version & Contact */}
        <View style={styles.footerSection}>
          <Text style={styles.footerText}>Version {appVersion} (Last updated: {lastUpdated})</Text>
          <Link href="/privacy-policy" asChild>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </Link>
        </View>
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
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 30,
    color: '#28A745',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#28A745',
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: '#000000ff',
  },
  teamContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  teamMember: {
    alignItems: 'center',
    width: '33%',
    marginBottom: 20,
  },
  teamPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  teamRole: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
  },
  footerSection: {
    marginTop: 20,
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 10,
  },
  footerLink: {
    fontSize: 14,
    color: '#28A745',
    fontWeight: 'bold',
  },
});
