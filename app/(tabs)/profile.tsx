import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// @ts-ignore
import { auth } from '../../firebaseConfig';

export default function ProfileScreen() {
  const router = useRouter();
  
  const [userData, setUserData] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);

  // جلب بيانات المستخدم كل ما الصفحة تفتح
  useFocusEffect(
    useCallback(() => {
      const fetchUserData = async () => {
        try {
          const user = auth.currentUser;
          if (user) {
            const db = getFirestore();
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
              setUserData(docSnap.data());
            } else {
              setUserData({
                name: user.displayName || "مستخدم جديد",
                phone: user.phoneNumber || "رقم غير مسجل"
              });
            }
          }
        } catch (error) {
          console.log("Error fetching user data:", error);
        } finally {
          setLoadingData(false);
        }
      };

      fetchUserData();
    }, [])
  );

  const handleLogout = async () => {
    Alert.alert(
      "تسجيل الخروج",
      "هل أنت متأكد أنك تريد الخروج؟",
      [
        { text: "إلغاء", style: "cancel" },
        { 
          text: "خروج", 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace('/(auth)/login');
            } catch (error: any) {
              Alert.alert("خطأ", error.message);
            }
          }
        }
      ]
    );
  };

  // المكون الخاص بكل زرار في القائمة
  const MenuItem = ({ icon, text, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name="chevron-back" size={20} color="#ccc" />
      <View style={styles.menuItemContent}>
        <Text style={[styles.menuItemText, isDestructive && styles.destructiveText]}>
          {text}
        </Text>
        <View style={styles.iconContainerFixed}>
          <Ionicons name={icon} size={22} color={isDestructive ? "#ff4444" : "#555"} />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* الجزء العلوي: الصورة والاسم */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userData?.name ? userData.name.charAt(0) : "م"}
              </Text>
            </View>
            <View style={styles.cameraIconBg}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </View>
          
          {loadingData ? (
            <ActivityIndicator size="small" color="#FF6B00" />
          ) : (
            <>
              <Text style={styles.name}>{userData?.name || "مستخدم جديد"}</Text>
              <Text style={styles.phone}>{userData?.phone || userData?.phoneNumber || auth.currentUser?.phoneNumber || ""}</Text>
            </>
          )}
        </View>

        {/* كارت القائمة */}
        <View style={styles.menuCard}>
          
          <MenuItem 
            text="تعديل البيانات" 
            icon="person-outline" 
            onPress={() => console.log("تعديل")} 
          />
          <View style={styles.divider} />

          {/* 👇 الزرار الجديد أهو */}
          <MenuItem 
            text="طلباتي السابقة" 
            icon="document-text-outline" 
            onPress={() => router.push('/my-requests')} 
          />
          <View style={styles.divider} />
          
          <MenuItem 
            text="تغيير كلمة المرور" 
            icon="lock-closed-outline" 
            onPress={() => router.push('/change-password')} 
          />
          <View style={styles.divider} />
          
          <MenuItem 
            text="الإشعارات" 
            icon="notifications-outline" 
            onPress={() => console.log("إشعارات")} 
          />
          <View style={styles.divider} />

          <MenuItem 
            text="تسجيل خروج" 
            icon="log-out-outline" 
            isDestructive={true}
            onPress={handleLogout} 
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  scrollContent: { padding: 20, alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 20 },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#D97706', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 40, color: '#fff', fontWeight: 'bold', marginBottom: 5 },
  cameraIconBg: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#333', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  phone: { fontSize: 14, color: '#888' },
  menuCard: { width: '100%', backgroundColor: '#fff', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 15 },
  menuItemContent: { flexDirection: 'row', alignItems: 'center' },
  menuItemText: { fontSize: 16, color: '#333', fontWeight: '500' },
  iconContainerFixed: { width: 30, alignItems: 'center', marginLeft: 10 },
  destructiveText: { color: '#ff4444' },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginHorizontal: 15 }
});