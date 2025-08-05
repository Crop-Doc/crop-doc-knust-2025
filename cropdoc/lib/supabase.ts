// lib/supabase.ts - Updated configuration
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = 'https://oxhsskreoeswqczqmojw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94aHNza3Jlb2Vzd3FjenFtb2p3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3NDY4NjUsImV4cCI6MjA2OTMyMjg2NX0.zucLxS57VN2kuRC8O6d8U17R11QYTJ2CuaUWIZfshSs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Helper function to get current user
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, error };
};

// Helper function to get user profile
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      regions(name),
      districts(name)
    `)
    .eq('id', userId)
    .single();
  
  return { data, error };
};

// Helper function to sign out
export const signOut = async () => {
  await AsyncStorage.removeItem('@userToken');
  const { error } = await supabase.auth.signOut();
  return { error };
};

