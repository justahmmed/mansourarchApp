import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet } from "react-native";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      headerShown: false, 
      tabBarActiveTintColor: '#D4AF37', // اللون الذهبي الفخم
      tabBarInactiveTintColor: '#666',
      tabBarStyle: styles.tabBar,
      tabBarLabelStyle: styles.tabBarLabel,
    }}>
      
      {/* 1. الرئيسية */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 2. طلباتي */}
      <Tabs.Screen
        name="my-requests"
        options={{
          title: 'طلباتي',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "document-text" : "document-text-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 3. التقدير (الـ AI Feature) */}
      <Tabs.Screen
        name="estimate"
        options={{
          title: 'تقدير AI',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "sparkles" : "sparkles-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 4. حسابي */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'حسابي',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* إخفاء الصفحات الأخرى من الشريط السفلي */}
      <Tabs.Screen name="services" options={{ href: null }} />

    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: { 
    backgroundColor: '#0f0f0f', // خلفية سوداء تليق بالديكور
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    height: Platform.OS === 'ios' ? 85 : 65, 
    paddingBottom: Platform.OS === 'ios' ? 30 : 10, 
    paddingTop: 10,
    elevation: 0, // إلغاء الظل الافتراضي للأندرويد لشكل أنظف
  },
  tabBarLabel: { 
    fontSize: 11, 
    marginTop: 2,
    fontFamily: 'Craft', // ✅ التاتش الأخير: توحيد الخط
    fontWeight: 'normal', // الخط العربي بيبقى شكله أحلى وهو normal مع الـ Custom Font
  }
});