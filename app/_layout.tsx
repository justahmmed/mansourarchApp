import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "./ctx";

// منع اختفاء شاشة البداية لحد ما نحمل
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  
  // حالة للتأكد إن التطبيق جاهز
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(auth)";

    // ✅ التعديل هنا:
    // إحنا هنسيب الكود اللي بيدخلك الهوم لو أنت مسجل دخول
    if (user && inAuthGroup) {
      router.replace("/(tabs)");
    } 
    
    // ❌ وهنمسح (أو نوقف) الكود اللي كان بيطردك برة لو مش مسجل
    // عشان ندي فرصة لصفحة الـ OTP تدخلك براحتها
    // else if (!user && segments[0] !== "(auth)") {
    //   router.replace("/(auth)/login");
    // }

    setIsReady(true);
  }, [user, loading, segments, router]);

  if (loading || !isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#d97706" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="index" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Craft': require('../assets/fonts/Craft.ttf'), 
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}