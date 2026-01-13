import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      headerShown: false, 
      tabBarActiveTintColor: '#d35400', // لون البراند
      tabBarInactiveTintColor: 'gray',
      tabBarStyle: { direction: 'rtl', height: 65, paddingBottom: 10, paddingTop: 5 },
      tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold', fontFamily: 'System' }
    }}>
      
      {/* 1. الرئيسية (أول واحدة يمين) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={26} color={color} />,
        }}
      />

      {/* 2. طلباتي (تاني واحدة) */}
      <Tabs.Screen
        name="my-requests"
        options={{
          title: 'طلباتي',
          tabBarIcon: ({ color }) => <Ionicons name="document-text" size={26} color={color} />,
        }}
      />

      {/* 3. التقدير/حساب التكلفة */}
      <Tabs.Screen
        name="estimate"
        options={{
          title: 'التقدير',
          tabBarIcon: ({ color }) => <Ionicons name="calculator" size={26} color={color} />,
        }}
      />

      {/* 4. حسابي (آخر واحدة شمال) */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'حسابي',
          tabBarIcon: ({ color }) => <Ionicons name="person" size={26} color={color} />,
        }}
      />

      {/* إخفاء الصفحات الأخرى من الشريط (عشان ميعملوش زحمة) */}
      <Tabs.Screen name="services" options={{ href: null }} />
      <Tabs.Screen name="request" options={{ href: null }} />

    </Tabs>
  );
}