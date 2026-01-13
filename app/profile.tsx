import { Ionicons } from '@expo/vector-icons'; // أيقونات
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../firebaseConfig'; // تأكد إن المسار صح

export default function ProfileScreen() {
  const router = useRouter();

  // 1. دالة تسجيل الخروج
  const handleLogout = async () => {
    try {
      await signOut(auth);
      // مش محتاجين نعمل router.replace لأن ملف _layout هيحس بالخروج ويطردنا لوحده
    } catch (error) {
      Alert.alert("خطأ", "حصل مشكلة أثناء تسجيل الخروج");
    }
  };

  // مكون بسيط للزرار عشان منكررش الكود
  const MenuRow = ({ title, icon, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons 
          name={icon} 
          size={22} 
          color={isDestructive ? "red" : "#333"} 
          style={{ marginLeft: 10 }} 
        />
        <Text style={[styles.menuText, isDestructive && { color: 'red' }]}>{title}</Text>
      </View>
      <Ionicons name="chevron-back" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>حسابي</Text>
        <Text style={styles.subTitle}>رقم غير مسجل</Text> 
      </View>

      <View style={styles.card}>
        {/* زرار تعديل البيانات */}
        <MenuRow 
          title="تعديل البيانات" 
          icon="person-outline" 
          onPress={() => router.push('/edit-profile')} // 👈 لازم يكون عندك ملف edit-profile.tsx
        />

        {/* فاصل خط */}
        <View style={styles.divider} />

        {/* زرار طلباتي السابقة */}
        <MenuRow 
          title="طلباتي السابقة" 
          icon="document-text-outline" 
          onPress={() => router.push('/my-requests')} // 👈 الملف ده عندك وشغال
        />

        <View style={styles.divider} />

        {/* زرار تغيير كلمة المرور */}
        <MenuRow 
          title="تغيير كلمة المرور" 
          icon="lock-closed-outline" 
          onPress={() => router.push('/change-password')} 
        />

        <View style={styles.divider} />

        {/* زرار الإشعارات */}
        <MenuRow 
          title="الإشعارات" 
          icon="notifications-outline" 
          onPress={() => router.push('/notifications')} // 👈 لازم يكون عندك ملف notifications.tsx
        />

        <View style={styles.divider} />

        {/* زرار تسجيل الخروج (الأحمر) */}
        <MenuRow 
          title="تسجيل خروج" 
          icon="log-out-outline" 
          isDestructive={true}
          onPress={handleLogout} 
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  subTitle: { fontSize: 14, color: '#666', marginTop: 5 },
  card: { backgroundColor: 'white', borderRadius: 15, paddingVertical: 10, elevation: 2 },
  menuRow: { 
    flexDirection: 'row-reverse', // عشان العربي
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 15, 
    paddingHorizontal: 20 
  },
  menuText: { fontSize: 16, fontWeight: '500', color: '#333', marginRight: 10 },
  divider: { height: 1, backgroundColor: '#eee', marginHorizontal: 20 }
});