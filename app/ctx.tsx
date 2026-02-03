import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSegments, useRouter } from 'expo-router';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth'; // 👈 الجديد

const AuthContext = createContext<any>(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [loading, setLoading] = useState(true);
  const rootSegment = useSegments()[0];
  const router = useRouter();

  useEffect(() => {
    // مراقب حالة المستخدم (النسخة النيتف)
    const subscriber = auth().onAuthStateChanged((userState) => {
      setUser(userState);
      setLoading(false);
    });
    return subscriber; // إلغاء الاشتراك عند الخروج
  }, []);

  useEffect(() => {
    if (loading) return;
    
    // حماية الصفحات (Redirect Logic)
    const inAuthGroup = rootSegment === '(auth)';
    
    if (!user && !inAuthGroup) {
      // لو مش مسجل، اطرده لصفحة البداية
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // لو مسجل، دخله على التطبيق
      router.replace('/(tabs)');
    }
  }, [user, loading, rootSegment, router]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}