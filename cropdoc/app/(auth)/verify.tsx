import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function VerifyScreen() {
  const router = useRouter();
  const { phoneNumber, userData, isSignup, isLogin } = useLocalSearchParams();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputs = useRef<TextInput[]>([]);

  const handleInput = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);
    
    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const createUserProfile = async (userId: string, parsedUserData: any) => {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        first_name: parsedUserData.firstName,
        last_name: parsedUserData.lastName,
        phone_number: parsedUserData.phoneNumber,
        region_id: parsedUserData.regionId,
        district_id: parsedUserData.districtId,
        farmer_type: parsedUserData.farmerType,
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      throw new Error('Profile creation failed');
    }
  };

  const handleVerify = async () => {
    if (isLoading) return;

    const otpCode = code.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit code');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Verifying OTP for phone:', phoneNumber);

      // Verify the OTP
      const { data: authData, error: verifyError } = await supabase.auth.verifyOtp({
        phone: phoneNumber as string,
        token: otpCode,
        type: 'sms'
      });

      if (verifyError) {
        console.error('Verification error:', verifyError);
        Alert.alert('Verification Failed', verifyError.message);
        return;
      }

      if (authData.user && authData.session) {
        console.log('Verification successful');

        // If this is a signup, create the user profile
        if (isSignup === 'true' && userData) {
          try {
            const parsedUserData = JSON.parse(userData as string);
            await createUserProfile(authData.user.id, parsedUserData);
            console.log('Profile created successfully');
          } catch (profileError) {
            console.error('Profile creation failed:', profileError);
            Alert.alert('Warning', 'Account verified but profile setup failed. You may need to complete your profile later.');
          }
        }

        // Store user session token
        await AsyncStorage.setItem('@userToken', authData.session.access_token);
        
        // Navigate to main app
        router.replace('/(tabs)');
      } else {
        Alert.alert('Error', 'Verification failed. Please try again.');
      }

    } catch (error) {
      console.error('Verification error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (isResending) return;

    setIsResending(true);

    try {
      console.log('Resending OTP to:', phoneNumber);

      const { error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber as string
      });

      if (error) {
        console.error('Resend error:', error);
        Alert.alert('Error', error.message);
      } else {
        Alert.alert('Success', 'A new verification code has been sent to your phone');
        setCode(['', '', '', '', '', '']); // Clear current code
        inputs.current[0]?.focus(); // Focus first input
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      Alert.alert('Error', 'Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Verify your number', headerShadowVisible: false }} />
      <View style={styles.content}>
        <Text style={styles.title}>Enter Verification Code</Text>
        <Text style={styles.prompt}>
          We have sent a 6-digit code to {phoneNumber}
        </Text>
        
        <View style={styles.codeInputContainer}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputs.current[index] = ref!; }}
              style={[
                styles.codeInput,
                digit ? styles.codeInputFilled : null
              ]}
              keyboardType="number-pad"
              maxLength={1}
              onChangeText={(text) => handleInput(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              value={digit}
              selectTextOnFocus
            />
          ))}
        </View>

        <TouchableOpacity onPress={handleResendOTP} disabled={isResending}>
          <Text style={[styles.resendText, isResending && styles.resendTextDisabled]}>
            {isResending ? 'Resending...' : "Didn't receive code? Resend"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, isLoading && styles.buttonDisabled]} 
          onPress={handleVerify} 
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20, flex: 1, justifyContent: 'center' },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333'
  },
  prompt: { 
    textAlign: 'center', 
    fontSize: 16, 
    marginBottom: 40,
    color: '#6c757d'
  },
  codeInputContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 30,
    paddingHorizontal: 20
  },
  codeInput: { 
    width: 45, 
    height: 55, 
    borderColor: '#A8D5BA', 
    borderWidth: 2, 
    borderRadius: 10, 
    textAlign: 'center', 
    fontSize: 20,
    fontWeight: 'bold'
  },
  codeInputFilled: {
    borderColor: '#4CAF50',
    backgroundColor: '#f8fff9'
  },
  resendText: { 
    textAlign: 'center', 
    color: '#4CAF50', 
    marginBottom: 40,
    fontSize: 16,
    fontWeight: '600'
  },
  resendTextDisabled: {
    color: '#6c757d'
  },
  button: { 
    backgroundColor: '#4CAF50', 
    padding: 15, 
    borderRadius: 30, 
    alignItems: 'center',
    height: 55,
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#A8D5BA',
  },
  buttonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: 'bold' 
  }
});