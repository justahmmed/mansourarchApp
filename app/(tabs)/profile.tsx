import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../../firebaseConfig';

export default function ProfileScreen() {
  const router = useRouter();

  // دالة الخروج
  const handleLogout = async () => {
    try {
      await signOut(auth);
      // مش محتاجين نعمل redirect يدوي، ملف _layout هيشوفك خرجت وهيطردك لوحده
    } catch (error) {
      Alert.alert("خطأ", "حصل مشكلة في تسجيل الخروج");
    }
  };

  const MenuRow = ({ title, icon, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={icon} size={22} color={isDestructive ? "red" : "#333"} style={{ marginLeft: 10 }} />
        <Text style={[styles.menuText, isDestructive && { color: 'red' }]}>{title}</Text>
      </View>
      <Ionicons name="chevron-back" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="person-circle-outline" size={80} color="#ccc" />
        <Text style={styles.headerTitle}>أهلاً بيك يا هندسة</Text>
      </View>

      <View style={styles.card}>
        {/* لاحظ هنا خليت المسارات تتناسب مع اللي موجود عندك لو الصفحات دي معمولة */}
        <MenuRow title="تعديل البيانات" icon="person-outline" onPress={() => router.push('/edit-profile')} />
        <View style={styles.divider} />
        <MenuRow title="طلباتي السابقة" icon="document-text-outline" onPress={() => router.push('/(tabs)/my-requests')} />
        <View style={styles.divider} />
        <MenuRow title="تغيير كلمة المرور" icon="lock-closed-outline" onPress={() => router.push('/change-password')} />
        <View style={styles.divider} />
        <MenuRow title="الإشعارات" icon="notifications-outline" onPress={() => router.push('/notifications')} />
        <View style={styles.divider} />
        <MenuRow title="تسجيل خروج" icon="log-out-outline" isDestructive={true} onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 40 },
  
  // 👇 الخط الجديد في العنوان
  headerTitle: { fontSize: 20, color: '#333', marginTop: 10, fontFamily: 'craft' },
  
  card: { backgroundColor: 'white', borderRadius: 15, paddingVertical: 10, elevation: 2 },
  menuRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 20 },
  
  // 👇 الخط الجديد في عناصر القائمة
  menuText: { fontSize: 16, color: '#333', marginRight: 10, fontFamily: 'craft' },
  
  divider: { height: 1, backgroundColor: '#eee', marginHorizontal: 20 }
});