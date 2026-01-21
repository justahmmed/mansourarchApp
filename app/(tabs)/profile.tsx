import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore'; 
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView, StyleSheet, Text, TouchableOpacity,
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

  // 1️⃣ جلب البيانات بشكل لحظي
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        setLoading(false); 
        return;
    }

    const unsubscribe = onSnapshot(doc(db, "users", currentUser.uid), (docSnapshot) => {
        if (docSnapshot.exists()) {
            setUserData(docSnapshot.data());
        } else {
            setUserData({ 
                name: currentUser.displayName || "مستخدم جديد",
                phoneNumber: currentUser.phoneNumber || currentUser.email?.replace('@mansour.app', '')
            });
        }
        setLoading(false); 
    }, (error) => {
        console.log("Error fetching profile:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2️⃣ دالة تحديث الأفاتار
  const handleUpdateAvatar = async (avatarItem: any) => {
    try {
      if (auth.currentUser) {
        const userRef = doc(db, "users", auth.currentUser.uid);
        await setDoc(userRef, {
            avatarId: avatarItem.id,
            avatarColor: avatarItem.color,
            avatarIcon: avatarItem.icon
        }, { merge: true });
        
        setModalVisible(false); 
        Alert.alert("✅ تم", "تم تغيير الصورة الشخصية بنجاح!");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("خطأ", "تأكد من اتصال الإنترنت");
    }
  };

  // 3️⃣ دالة الخروج
  const handleLogout = async () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد أنك تريد الخروج؟", [
        { text: "إلغاء", style: "cancel" },
        { 
            text: "خروج", 
            style: "destructive", 
            onPress: async () => {
                try {
                    await signOut(auth);
                    router.replace("/(auth)/login");
                } catch (error) {
                    Alert.alert("خطأ", "حدثت مشكلة أثناء الخروج");
                }
            } 
        }
    ]);
  };

  // 👇 التعديل هنا: عكسنا ترتيب الأيقونة والنص عشان يظهروا صح (أيقونة يمين)
  const MenuRow = ({ title, icon, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      
      {/* الجزء اليمين: النص + الأيقونة */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[styles.menuText, isDestructive && { color: '#ef4444' }]}>{title}</Text>
        <Ionicons 
          name={icon} 
          size={22} 
          color={isDestructive ? "#ef4444" : "#333"} 
          style={{ marginLeft: 15 }} // مسافة بين النص والأيقونة
        />
      </View>

      {/* الجزء الشمال: السهم */}
      <Ionicons name="chevron-back" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{paddingBottom: 50}}>
      
      {/* الهيدر والأفاتار */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={{position: 'relative'}}>
            <View style={[styles.avatarContainer, { backgroundColor: userData?.avatarColor || '#FFF7ED', borderColor: userData?.avatarColor || '#FED7AA' }]}>
                <Ionicons name={userData?.avatarIcon || "person"} size={40} color="#fff" />
            </View>
            <View style={styles.editIconBadge}>
                <Ionicons name="pencil" size={12} color="#fff" />
            </View>
        </TouchableOpacity>
        
        {loading ? (
            <ActivityIndicator color="#d97706" style={{marginTop: 10}} />
        ) : (
            <>
                <Text style={styles.welcomeText}>أهلاً بيك يا،</Text>
                <Text style={styles.headerTitle}>
                    {userData?.name || "عميلنا المميز"}
                </Text>
                <Text style={styles.subTitle}>
                    {userData?.phoneNumber || auth.currentUser?.email?.replace('@mansour.app', '')}
                </Text>
            </>
        )}
      </View>

      {/* قائمة الإعدادات */}
      <View style={styles.card}>
        
        <MenuRow 
          title="تعديل البيانات" 
          icon="settings-outline" 
          onPress={() => router.push('/edit-profile' as any)} 
        />

        <View style={styles.divider} />

        <MenuRow 
          title="طلباتي السابقة" 
          icon="document-text-outline" 
          onPress={() => router.push('/(tabs)/my-requests' as any)} 
        />
        
        <View style={styles.divider} />
        
        <MenuRow 
          title="الإشعارات" 
          icon="notifications-outline" 
          onPress={() => router.push('/notifications' as any)} 
        />

        <View style={styles.divider} />

        <MenuRow 
          title="تغيير كلمة المرور" 
          icon="lock-closed-outline" 
          onPress={() => router.push('/change-password' as any)} 
        />

        <View style={styles.divider} />
        
        {/* زرار الخروج */}
        <MenuRow 
          title="تسجيل خروج" 
          icon="log-out-outline" 
          isDestructive={true}
          onPress={handleLogout} 
        />
      </View>

      <Text style={styles.versionText}>الإصدار 1.0.0</Text>

      {/* مودال الأفاتار */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>اختر أيقونة تعبر عنك</Text>
                <View style={styles.avatarsGrid}>
                    {AVATARS.map((item) => (
                        <TouchableOpacity 
                            key={item.id} 
                            style={[styles.avatarOption, { backgroundColor: item.color }]}
                            onPress={() => handleUpdateAvatar(item)}
                        >
                            <Ionicons name={item.icon as any} size={30} color="#fff" />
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
  header: { alignItems: 'center', marginBottom: 30, marginTop: 40 },
  avatarContainer: {
    width: 90, height: 90, borderRadius: 45,
    justifyContent: 'center', alignItems: 'center', marginBottom: 15,
    borderWidth: 3, borderColor: '#fff', 
    shadowColor: "#000", shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, elevation: 5
  },
  editIconBadge: {
    position: 'absolute', bottom: 5, right: 0, 
    backgroundColor: '#333', width: 28, height: 28, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff'
  },
  welcomeText: { fontSize: 14, color: '#6b7280', fontFamily: 'Craft', marginBottom: 2 },
  headerTitle: { fontSize: 24, color: '#d97706', fontFamily: 'Craft', marginBottom: 5 },
  subTitle: { fontSize: 14, color: '#9ca3af', fontFamily: 'Craft' },
  card: { backgroundColor: 'white', borderRadius: 16, paddingVertical: 5, paddingHorizontal: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  
  // تنسيق الصف نفسه
  menuRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 15 },
  
  // تنسيق النص
  menuText: { fontSize: 16, color: '#374151', fontFamily: 'Craft' }, // شلنا الـ marginRight عشان الترتيب الجديد
  
  divider: { height: 1, backgroundColor: '#f3f4f6', marginHorizontal: 15 },
  versionText: { textAlign: 'center', color: '#9ca3af', marginTop: 30, fontSize: 12, fontFamily: 'Craft' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontFamily: 'Craft', marginBottom: 20, color: '#333' },
  avatarsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 15, marginBottom: 20 },
  avatarOption: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  closeBtn: { paddingVertical: 10, paddingHorizontal: 30, backgroundColor: '#f3f4f6', borderRadius: 20 },
  closeBtnText: { fontFamily: 'Craft', color: '#666' }
});