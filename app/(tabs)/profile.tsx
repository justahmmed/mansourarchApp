import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore'; 
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform, // 👈 استدعاء مهم عشان نفرق بين الويب والموبايل
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { auth, db } from '../../firebaseConfig';

const AVATARS = [
  { id: '1', icon: 'person', color: '#d97706' },
  { id: '2', icon: 'happy', color: '#10b981' },
  { id: '3', icon: 'glasses', color: '#3b82f6' },
  { id: '4', icon: 'woman', color: '#ec4899' },
  { id: '5', icon: 'man', color: '#8b5cf6' },
  { id: '6', icon: 'construct', color: '#f59e0b' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const unsubscribe = onSnapshot(doc(db, "users", currentUser.uid), (docSnapshot) => {
        if (docSnapshot.exists()) {
          setUserData(docSnapshot.data());
        } else {
          setUserData({
            name: currentUser.displayName || "عميلنا الجديد",
            phoneNumber: currentUser.phoneNumber || currentUser.email,
            avatarColor: '#d97706',
            avatarIcon: 'person'
          });
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const handleUpdateAvatar = async (avatarItem: any) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, "users", currentUser.uid), {
        avatarColor: avatarItem.color,
        avatarIcon: avatarItem.icon
      });
      setModalVisible(false);
    } catch (error) {
      Alert.alert("تنبيه", "يرجى تعديل البيانات أولاً لإنشاء ملفك الشخصي");
    }
  };

  // 👇 دالة الخروج (المعدلة لتعمل على الويب والموبايل)
  const handleLogout = async () => {
    const performLogout = async () => {
      try {
        await signOut(auth);
        router.replace('/(auth)/login');
      } catch (error) {
        console.log(error);
      }
    };

    if (Platform.OS === 'web') {
      // 🌐 لو احنا على الويب: استخدم رسالة المتصفح العادية
      const confirm = window.confirm("هل أنت متأكد أنك تريد تسجيل الخروج؟");
      if (confirm) {
        performLogout();
      }
    } else {
      // 📱 لو موبايل: استخدم الـ Alert الشيك
      Alert.alert("تأكيد الخروج", "هل أنت متأكد أنك تريد تسجيل الخروج؟", [
        { text: "إلغاء", style: "cancel" },
        { text: "خروج", style: "destructive", onPress: performLogout }
      ]);
    }
  };

  const MenuRow = ({ title, icon, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons 
          name={icon} 
          size={22} 
          color={isDestructive ? "#ef4444" : "#333"} 
          style={{ marginLeft: 15 }} 
        />
        <Text style={[styles.menuText, isDestructive && { color: '#ef4444' }]}>{title}</Text>
      </View>
      <Ionicons name="chevron-back" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  if (loading) {
    return <View style={{flex:1, justifyContent:'center'}}><ActivityIndicator color="#d97706"/></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{paddingBottom: 50}}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.avatarWrapper}>
            <View style={[styles.avatarContainer, { backgroundColor: userData?.avatarColor || '#d97706' }]}>
                <Ionicons name={userData?.avatarIcon || "person"} size={45} color="#fff" />
            </View>
            <View style={styles.editBadge}><Ionicons name="pencil" size={12} color="#fff" /></View>
        </TouchableOpacity>
        <Text style={styles.welcomeLabel}>أهلاً بيك يا،</Text>
        <Text style={styles.nameLabel}>{userData?.name || "عميلنا المميز"}</Text>
        <Text style={styles.phoneLabel}>{userData?.phoneNumber || "رقم غير مسجل"}</Text>
      </View>

      <View style={styles.card}>
        <MenuRow title="تعديل البيانات" icon="settings-outline" onPress={() => router.push('/edit-profile' as any)} />
        <View style={styles.divider} />
        <MenuRow title="طلباتي السابقة" icon="document-text-outline" onPress={() => router.push('/(tabs)/my-requests' as any)} />
        <View style={styles.divider} />
        <MenuRow title="الإشعارات" icon="notifications-outline" onPress={() => router.push('/notifications' as any)} />
        <View style={styles.divider} />
        <MenuRow title="تغيير كلمة المرور" icon="lock-closed-outline" onPress={() => router.push('/change-password' as any)} />
        <View style={styles.divider} />
        <MenuRow title="تسجيل خروج" icon="log-out-outline" isDestructive={true} onPress={handleLogout} />
      </View>

      <Text style={styles.versionText}>الإصدار 1.0.0</Text>

      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>اختر صورتك الجديدة 🎨</Text>
                <View style={styles.avatarsGrid}>
                    {AVATARS.map((item) => (
                        <TouchableOpacity key={item.id} style={[styles.avatarOption, { backgroundColor: item.color }]} onPress={() => handleUpdateAvatar(item)}>
                            <Ionicons name={item.icon as any} size={32} color="#fff" />
                        </TouchableOpacity>
                    ))}
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                    <Text style={styles.closeBtnText}>إغلاق</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 20 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 30 },
  avatarWrapper: { position: 'relative', marginBottom: 15 },
  avatarContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#fff', shadowColor: "#000", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, elevation: 5 },
  editBadge: { position: 'absolute', bottom: 5, right: 0, backgroundColor: '#333', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  welcomeLabel: { fontSize: 14, color: '#6b7280', fontFamily: 'Craft', marginBottom: 5 },
  nameLabel: { fontSize: 22, color: '#d97706', fontFamily: 'Craft', fontWeight: 'bold', marginBottom: 5 },
  phoneLabel: { fontSize: 14, color: '#9ca3af', fontFamily: 'Craft' },
  card: { backgroundColor: 'white', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  menuRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 15 },
  menuText: { fontSize: 16, color: '#374151', fontFamily: 'Craft', textAlign: 'right' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginHorizontal: 15 },
  versionText: { textAlign: 'center', color: '#9ca3af', marginTop: 30, fontSize: 12, fontFamily: 'Craft' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontFamily: 'Craft', marginBottom: 25, color: '#333' },
  avatarsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginBottom: 25 },
  avatarOption: { width: 65, height: 65, borderRadius: 35, justifyContent: 'center', alignItems: 'center', elevation: 3 },
  closeBtn: { paddingVertical: 12, paddingHorizontal: 40, backgroundColor: '#f3f4f6', borderRadius: 15 },
  closeBtnText: { fontFamily: 'Craft', color: '#666', fontWeight: 'bold' }
});