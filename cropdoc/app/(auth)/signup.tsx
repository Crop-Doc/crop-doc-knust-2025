import { Ionicons } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import { supabase } from '../../lib/supabase';

export default function SignUpScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    farmerType: '',
    agree: false,
  });

  // Location state
  const [regions, setRegions] = useState<{ label: string; value: any }[]>([]);
  const [districts, setDistricts] = useState<{ label: string; value: any }[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<number | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<number | null>(null);

  // Fetch regions when component mounts
  useEffect(() => {
    const fetchRegions = async () => {
      const { data, error } = await supabase.from('regions').select('id, name');
      if (error) {
        Alert.alert('Error', 'Could not fetch regions.');
        console.error('Error fetching regions:', error);
      } else {
        const formattedRegions = data.map((region: { name: any; id: any }) => ({
          label: region.name,
          value: region.id,
        }));
        setRegions(formattedRegions);
      }
    };
    fetchRegions();
  }, []);

  // Fetch districts when region changes
  const handleRegionChange = async (regionId: number) => {
    setSelectedRegion(regionId);
    setSelectedDistrict(null);
    setDistricts([]);

    if (regionId) {
      const { data, error } = await supabase
        .from('districts')
        .select('id, name')
        .eq('region_id', regionId);
      if (error) {
        Alert.alert('Error', 'Could not fetch districts for the selected region.');
        console.error('Error fetching districts:', error);
      } else {
        const formattedDistricts = data.map((district: { name: any; id: any }) => ({
          label: district.name,
          value: district.id,
        }));
        setDistricts(formattedDistricts);
      }
    }
  };

  // Clean and validate phone number
  const cleanPhoneNumber = (phone: string) => {
    // Remove any non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If starts with 0, remove it (Ghana local format)
    if (cleaned.startsWith('0')) {
      return cleaned.substring(1);
    }
    
    // If starts with 233, remove country code
    if (cleaned.startsWith('233')) {
      return cleaned.substring(3);
    }
    
    return cleaned;
  };

  // Form validation
  const validateForm = () => {
    if (!formData.firstName.trim()) {
      Alert.alert('Error', 'Please enter your first name');
      return false;
    }
    if (!formData.lastName.trim()) {
      Alert.alert('Error', 'Please enter your last name');
      return false;
    }
    if (!selectedRegion) {
      Alert.alert('Error', 'Please select a region');
      return false;
    }
    if (!selectedDistrict) {
      Alert.alert('Error', 'Please select a district');
      return false;
    }
    if (!formData.farmerType.trim()) {
      Alert.alert('Error', 'Please enter your farmer type');
      return false;
    }
    
    const cleanedPhone = cleanPhoneNumber(formData.phoneNumber);
    if (!cleanedPhone) {
      Alert.alert('Error', 'Please enter your phone number');
      return false;
    }
    
    // Ghana mobile numbers are typically 9 digits after country code
    const phoneRegex = /^[0-9]{9}$/;
    if (!phoneRegex.test(cleanedPhone)) {
      Alert.alert('Error', 'Please enter a valid 9-digit phone number');
      return false;
    }
    
    // Check if it's a valid Ghana mobile number prefix
    const validPrefixes = ['20', '23', '24', '25', '26', '27', '28', '50', '54', '55', '59'];
    const prefix = cleanedPhone.substring(0, 2);
    if (!validPrefixes.includes(prefix)) {
      Alert.alert('Error', 'Please enter a valid Ghana mobile number');
      return false;
    }
    
    if (!formData.agree) {
      Alert.alert('Error', 'Please accept the Terms and Conditions');
      return false;
    }
    return true;
  };

  const handleSignUp = async () => {
    if (isLoading || !validateForm()) return;

    setIsLoading(true);
    try {
      const cleanedPhone = cleanPhoneNumber(formData.phoneNumber);
      const fullPhoneNumber = `+233${cleanedPhone}`;
      
      console.log('Attempting signup with phone:', fullPhoneNumber);

      // First, try to send OTP without creating a user account
      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: fullPhoneNumber,
      });

      if (otpError) {
        console.error('OTP Error:', otpError);
        Alert.alert('SMS Error', otpError.message || 'Failed to send verification code');
        return;
      }

      // Store form data temporarily for after verification
      const tempUserData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: fullPhoneNumber,
        regionId: selectedRegion,
        districtId: selectedDistrict,
        farmerType: formData.farmerType,
      };

      // Navigate to verification screen with form data
      router.push({
        pathname: '/(auth)/verify',
        params: { 
          phoneNumber: fullPhoneNumber,
          userData: JSON.stringify(tempUserData),
          isSignup: 'true'
        },
      });

    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneInput = (text: string) => {
    // Only allow digits and limit to reasonable length
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 10) { // Allow for 0xxxxxxxxx format
      setFormData(prev => ({ ...prev, phoneNumber: cleaned }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerTitle: 'Create a new account', headerShadowVisible: false }} />
      <ScrollView contentContainerStyle={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="First name"
          value={formData.firstName}
          onChangeText={(text) => setFormData(prev => ({ ...prev, firstName: text }))}
        />
        <TextInput
          style={styles.input}
          placeholder="Last name"
          value={formData.lastName}
          onChangeText={(text) => setFormData(prev => ({ ...prev, lastName: text }))}
        />
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            placeholder={{ label: 'Select a Region...', value: null }}
            items={regions}
            onValueChange={handleRegionChange}
            value={selectedRegion}
            style={pickerSelectStyles}
            useNativeAndroidPickerStyle={false}
            Icon={() => <Ionicons name="chevron-down" size={24} color="#A8D5BA" />}
          />
        </View>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            placeholder={{ label: 'Select a District...', value: null }}
            items={districts}
            onValueChange={(value) => setSelectedDistrict(value)}
            value={selectedDistrict}
            style={pickerSelectStyles}
            useNativeAndroidPickerStyle={false}
            Icon={() => <Ionicons name="chevron-down" size={24} color="#A8D5BA" />}
            disabled={!selectedRegion || districts.length === 0}
          />
        </View>
        <TextInput
          style={styles.input}
          placeholder="Type of Farmer"
          value={formData.farmerType}
          onChangeText={(text) => setFormData(prev => ({ ...prev, farmerType: text }))}
        />
        <View style={styles.phoneContainer}>
          <Text style={styles.countryCode}>+233</Text>
          <TextInput
            style={styles.phoneInput}
            placeholder="Phone number (e.g., 547191539)"
            keyboardType="phone-pad"
            value={formData.phoneNumber}
            onChangeText={handlePhoneInput}
          />
        </View>
        <Text style={styles.phoneHint}>
          Enter your phone number without the country code (+233)
        </Text>
        <View style={styles.termsContainer}>
          <Switch
            value={formData.agree}
            onValueChange={(value) => setFormData(prev => ({ ...prev, agree: value }))}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={formData.agree ? '#4CAF50' : '#f4f3f4'}
          />
          <Text style={styles.termsText}>
            I accept the <Text style={styles.linkText}>Terms and Conditions.</Text>
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.button, !formData.agree && styles.buttonDisabled]}
          onPress={handleSignUp}
          disabled={!formData.agree || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Send Verification Code</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.footerText}>
          Already have an account? <Link href="/(auth)/login"><Text style={styles.linkText}>Login</Text></Link>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  form: { padding: 20 },
  input: {
    height: 50,
    borderColor: '#A8D5BA',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  pickerContainer: {
    height: 50,
    borderColor: '#A8D5BA',
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: 'center',
    marginBottom: 15,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  countryCode: {
    backgroundColor: '#F0F0F0',
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
    fontSize: 16,
    color: '#333',
  },
  phoneInput: {
    flex: 1,
    height: 50,
    borderColor: '#A8D5BA',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  phoneHint: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 15,
    marginLeft: 5,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  termsText: {
    marginLeft: 10,
    fontSize: 14,
    flexShrink: 1,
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
    backgroundColor: '#A5D6A7',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  linkText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 15,
    color: 'black',
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 15,
    paddingVertical: 8,
    color: 'black',
  },
  iconContainer: {
    top: 12,
    right: 15,
  },
});