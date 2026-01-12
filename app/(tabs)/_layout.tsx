import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { UserProvider } from "../userCtx"; // استدعاء المخزن الجديد

export default function TabsLayout() {
  return (
    // غلفنا التطبيق هنا عشان الداتا تسمع في الكل
    <UserProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: "#d97706",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: {
              height: 70,
              paddingBottom: 10,
              paddingTop: 10,
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#f3f4f6",
              elevation: 0,
          },
          tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
              marginTop: 5,
          }
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "الرئيسية",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="services"
          options={{
            title: "طلباتي",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "document-text" : "document-text-outline"} size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="estimate"
          options={{
            title: "التقدير",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "calculator" : "calculator-outline"} size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "حسابي",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen name="request" options={{ href: null }} />
      </Tabs>
    </UserProvider>
  );
}