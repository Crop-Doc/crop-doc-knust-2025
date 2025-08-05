import { Link, Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (isLoading) return;

    if (!firstName.trim() || !lastName.trim() || !phoneNumber.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    // Format phone number (assuming Ghana +233 format)
    const formattedPhone = phoneNumber.startsWith('+233') 
      ? phoneNumber 
      : `+233${phoneNumber.replace(/^0/, '')}`;

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone
      });

      if (error) {
        Alert.alert('Login Failed', error.message);
      } else {
        // Navigate to verification screen with phone number and user info
        router.push({
          pathname: '/(auth)/verify',
          params: { 
            phoneNumber: formattedPhone, 
            firstName,
            lastName,
            isLogin: 'true' 
          }
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'Log into your account', 
        headerShadowVisible: false,
        headerTitleStyle: { fontSize: 18, fontWeight: '600' }
      }} />
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="First name"
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
        />

        <TextInput
          style={styles.input}
          placeholder="Last name"
          value={lastName}
          onChangeText={setLastName}
          autoCapitalize="words"
        />

        <View style={styles.phoneContainer}>
          <View style={styles.countryCodeContainer}>
            <Text style={styles.countryCode}>+233</Text>
          </View>
          <TextInput
            style={styles.phoneInput}
            placeholder="Phone number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        <TouchableOpacity 
          style={[styles.button, isLoading && styles.buttonDisabled]} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Next</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Don&apos;t have an account?{' '}
          <Link href="/(auth)/signup" asChild>
            <Text style={styles.linkText}>Sign up</Text>
          </Link>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  form: { padding: 24, flex: 1, paddingTop: 40 },
  input: { 
    height: 56, 
    backgroundColor: '#F8F9FA',
    borderColor: '#4CAF50', 
    borderWidth: 1, 
    borderRadius: 12, 
    paddingHorizontal: 16, 
    marginBottom: 16, 
    fontSize: 16,
    color: '#333'
  },
  phoneContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 40
  },
  countryCodeContainer: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRadius: 12,
    marginRight: 8,
    minWidth: 70,
    alignItems: 'center'
  },
  countryCode: { 
    fontSize: 16, 
    color: '#333',
    fontWeight: '500'
  },
  phoneInput: { 
    flex: 1, 
    height: 56, 
    backgroundColor: '#F8F9FA',
    borderColor: '#4CAF50', 
    borderWidth: 1, 
    borderRadius: 12, 
    paddingHorizontal: 16, 
    fontSize: 16,
    color: '#333'
  },
  button: { 
    backgroundColor: '#4CAF50', 
    padding: 18, 
    borderRadius: 25, 
    alignItems: 'center',
    height: 56,
    justifyContent: 'center',
    marginBottom: 24
  },
  buttonDisabled: {
    backgroundColor: '#A8D5BA',
  },
  buttonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },
  footerText: { 
    textAlign: 'center', 
    fontSize: 16,
    color: '#666'
  },
  linkText: { 
    color: '#4CAF50', 
    fontWeight: '600' 
  }
});