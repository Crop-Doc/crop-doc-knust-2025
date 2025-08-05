import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkToken = async () => {
      try {
        // Check storage for the user token we save on login
        const token = await AsyncStorage.getItem('@userToken');
        // !!token turns a string into true, or null/undefined into false
        setIsAuthenticated(!!token);
      } catch (e) {
        // If there's an error, assume the user is not authenticated
        setIsAuthenticated(false);
      }
    };

    checkToken();
  }, []);

  return { isAuthenticated };
}