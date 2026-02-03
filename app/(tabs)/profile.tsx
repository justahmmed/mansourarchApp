import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Dimensions,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../ctx'; 
import firestore from '@react-native-firebase/firestore';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // جلب بيانات المستخدم الحقيقية
  useEffect(() => {
    if (user) {
      const subscriber = firestore()
        .collection('users')
        .doc(user.uid)
        .onSnapshot(documentSnapshot => {
          setUserData(documentSnapshot.data());
          setLoading(false);
        });
      return () => subscriber();
    }
  }, [user]);

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل أنت متأكد أنك تريد تسجيل الخروج؟', [
      { text: 'إلغاء', style: 'cancel' },
      { 
        text: 'خروج', 
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        }
      },
    ]);
  };

  const ProfileItem = ({ icon, title, subtitle, onPress, color = "#D4AF37", isLast = false }: any) => (
    <TouchableOpacity 
      style={[styles.itemContainer, isLast && { borderBottomWidth: 0 }]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name="chevron-back" size={18} color="#444" />
      <View style={styles.itemTextContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
      </View>
      <View style={[styles.iconBg, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
      return (
          <View style={[styles.container, {justifyContent:'center', alignItems:'center'}]}>
              <ActivityIndicator color="#D4AF37" size="large" />
          </View>
      )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <ScrollView showsVerticalScrollIndicator={false}>
          
          {/* 1. Profile Header */}
          <View style={styles.header}>
            <View style={styles.avatarWrapper}>
                {/* استخدام صورة افتراضية لو مفيش صورة */}
                <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{userData?.name?.charAt(0) || 'U'}</Text>
                </View>
              <TouchableOpacity style={styles.editBadge} onPress={() => router.push('/edit-profile')}>
                <Ionicons name="pencil" size={14} color="#000" />
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{userData?.name || 'مستخدم جديد'}</Text>
            {/* عرضنا المحافظة بدل الإيميل عشان يبقى أنسب */}
            <Text style={styles.userEmail}>{userData?.governorate || 'مصر'}</Text> 
            <Text style={styles.userPhone}>{userData?.phone || 'رقم الهاتف غير مسجل'}</Text>
            
            {/* Quick Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>--</Text>
                <Text style={styles.statLabel}>طلباتي</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{userData?.isPremium ? 'VIP' : 'Free'}</Text>
                <Text style={styles.statLabel}>العضوية</Text>
              </View>
            </View>
          </View>

          {/* 2. Settings Groups */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>إعدادات الحساب</Text>
            <View style={styles.card}>
              <ProfileItem 
                icon="person-outline" 
                title="تعديل الملف الشخصي" 
                subtitle="الاسم، رقم الهاتف، المحافظة"
                onPress={() => router.push('/edit-profile')}
              />
              <ProfileItem 
                icon="lock-closed-outline" 
                title="تغيير كلمة المرور" 
                onPress={() => router.push('/change-password')}
              />
              <ProfileItem 
                icon="notifications-outline" 
                title="التنبيهات" 
                isLast={true}
                onPress={() => router.push('/notifications')}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>الدعم والمساعدة</Text>
            <View style={styles.card}>
              <ProfileItem 
                icon="help-circle-outline" 
                title="الأسئلة الشائعة" 
                onPress={() => router.push('/pages/faq'as any)} // ✅ تم الربط
              />
              <ProfileItem 
                icon="chatbubble-ellipses-outline" 
                title="تواصل معنا" 
                onPress={() => router.push('/pages/contact'as any)} // ✅ تم الربط
              />
              <ProfileItem 
                icon="information-circle-outline" 
                title="عن Mansour.Arch للديكور" 
                isLast={true}
                onPress={() => router.push('/pages/about'as any)} // ✅ تم الربط
              />
            </View>
          </View>

          {/* 3. Logout Button */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#e74c3c" />
            <Text style={styles.logoutText}>تسجيل الخروج</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>النسخة 1.0.0</Text>
          <View style={{ height: 100 }} />
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  header: { alignItems: 'center', paddingVertical: 40 },
  
  avatarWrapper: { position: 'relative', marginBottom: 15 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#D4AF37', backgroundColor: '#333', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 40, color: '#D4AF37', fontFamily: 'Craft', fontWeight: 'bold' },
  
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#D4AF37', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#000' },
  
  userName: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: 'Craft' },
  userEmail: { color: '#666', fontSize: 14, marginTop: 5, fontFamily: 'Craft' },
  userPhone: { color: '#888', fontSize: 14, marginTop: 2, fontFamily: 'Craft' },
  
  statsRow: { flexDirection: 'row', backgroundColor: '#1a1a1a', borderRadius: 20, padding: 20, marginTop: 25, width: width - 80, justifyContent: 'space-around', borderWidth: 1, borderColor: '#333' },
  statItem: { alignItems: 'center' },
  statValue: { color: '#D4AF37', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4, fontFamily: 'Craft' },
  statDivider: { width: 1, height: '100%', backgroundColor: '#333' },

  section: { paddingHorizontal: 20, marginTop: 30 },
  sectionTitle: { color: '#888', fontSize: 14, fontWeight: 'bold', marginBottom: 15, marginRight: 10, fontFamily: 'Craft', textAlign: 'right' },
  card: { backgroundColor: '#1a1a1a', borderRadius: 25, overflow: 'hidden', borderWidth: 1, borderColor: '#333' },
  
  itemContainer: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#252525' },
  iconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  itemTextContainer: { flex: 1, alignItems: 'flex-end' },
  itemTitle: { color: '#fff', fontSize: 15, fontWeight: '600', fontFamily: 'Craft' },
  itemSubtitle: { color: '#666', fontSize: 12, marginTop: 2, fontFamily: 'Craft' },

  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 40, marginHorizontal: 20, height: 55, borderRadius: 15, backgroundColor: 'rgba(231, 76, 60, 0.1)', borderWidth: 1, borderColor: 'rgba(231, 76, 60, 0.2)' },
  logoutText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold', marginLeft: 10, fontFamily: 'Craft' },
  versionText: { color: '#333', textAlign: 'center', marginTop: 20, fontSize: 12, fontFamily: 'Craft' },
});