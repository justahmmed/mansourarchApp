import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  ScrollView, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View
} from 'react-native';
import { doc, onSnapshot } from 'firebase/firestore'; // 👈 عشان نقرأ الاسم Realtime
import { useAuth } from '../ctx'; 
import { db } from '../../firebaseConfig';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [realName, setRealName] = useState(user?.displayName || "...");

  // 👇 الكود ده بيجيب الاسم من الداتابيز مباشرة عشان نضمن إنه صح 100%
  useEffect(() => {
    if (user?.uid) {
        const unsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
            if (doc.exists() && doc.data()?.name) {
                setRealName(doc.data().name); // بياخد الاسم اللي اتسجل في OTP
            }
        });
        return () => unsub();
    }
  }, [user]);

  // مكون الكارت
  const ServiceCard = ({ title, subTitle, icon, bgColor, route, params }: any) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => router.push(params ? { pathname: route, params } : route)}
    >
      <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
        {icon}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubTitle}>{subTitle}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
      
      {/* الهيدر: الاسم الحقيقي */}
      <View style={styles.header}>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>أهلاً بيك يا،</Text>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center' }}>
            {/* هنا الاسم هيظهر زي ما اتكتب في التسجيل بالظبط */}
            <Text style={styles.userName}>👋 {realName}</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={24} color="#333" />
          <View style={styles.redDot} />
        </TouchableOpacity>
      </View>

      {/* البانر البرتقالي */}
      <View style={styles.bannerContainer}>
        <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>صمم بيت أحلامك</Text>
            <Text style={styles.bannerSubTitle}>احسب تكلفة تشطيب شقتك بالذكاء الاصطناعي</Text>
            <TouchableOpacity style={styles.calcBtn} onPress={() => router.push('/estimate')}>
                <Text style={styles.calcBtnText}>احسب التكلفة مجاناً</Text>
            </TouchableOpacity>
        </View>
        <Ionicons name="home" size={120} color="rgba(255,255,255,0.15)" style={styles.bannerIcon} />
      </View>

      {/* الخدمات */}
      <Text style={styles.sectionTitle}>خدماتنا</Text>
      
      <View style={styles.gridContainer}>
        <ServiceCard 
          title="تصميم 3D" 
          subTitle="تصور واقعي"
          route="/request"
          params={{ initialService: 'تصميم 3D' }}
          bgColor="#FFF7ED"
          icon={<MaterialCommunityIcons name="cube-outline" size={32} color="#d97706" />}
        />
        <ServiceCard 
          title="تصميم 2D" 
          subTitle="مخططات هندسية"
          route="/request"
          params={{ initialService: 'تصميم 2D' }}
          bgColor="#EFF6FF"
          icon={<Ionicons name="layers-outline" size={32} color="#3b82f6" />}
        />
        <ServiceCard 
          title="معاينة مجانية" 
          subTitle="زيارة الموقع"
          route="/request"
          params={{ initialService: 'معاينة مجانية' }}
          bgColor="#ECFDF5"
          icon={<Ionicons name="location-outline" size={32} color="#10b981" />}
        />
        <ServiceCard 
          title="استشارة" 
          subTitle="رأي الخبراء"
          route="/request"
          params={{ initialService: 'استشارة هندسية' }}
          bgColor="#FEF2F2"
          icon={<Ionicons name="construct-outline" size={32} color="#ef4444" />}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20 },
  header: { 
    marginTop: 40, marginBottom: 25, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' 
  },
  welcomeContainer: { alignItems: 'flex-end' },
  welcomeText: { fontSize: 14, fontFamily: 'Craft', color: '#666', marginBottom: 2 },
  userName: { fontSize: 20, fontFamily: 'Craft', color: '#000', fontWeight: 'bold' },
  notificationBtn: { 
    width: 45, height: 45, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', 
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 
  },
  redDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: 'red', borderWidth: 1, borderColor: '#fff' },
  bannerContainer: {
    backgroundColor: '#ea580c', borderRadius: 20, padding: 20, height: 180, position: 'relative', overflow: 'hidden', marginBottom: 30, justifyContent: 'center'
  },
  bannerContent: { zIndex: 2, alignItems: 'flex-end' },
  bannerTitle: { fontSize: 22, color: '#fff', fontFamily: 'Craft', fontWeight: 'bold', marginBottom: 5 },
  bannerSubTitle: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontFamily: 'Craft', marginBottom: 20 },
  calcBtn: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  calcBtnText: { color: '#ea580c', fontFamily: 'Craft', fontWeight: 'bold', fontSize: 14 },
  bannerIcon: { position: 'absolute', left: -20, bottom: -20, zIndex: 1 },
  sectionTitle: { fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'right' },
  gridContainer: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', gap: 15 },
  card: {
    width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 15, alignItems: 'center', marginBottom: 10,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3
  },
  iconContainer: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontFamily: 'Craft', fontWeight: 'bold', color: '#333', marginBottom: 2 },
  cardSubTitle: { fontSize: 11, fontFamily: 'Craft', color: '#888' }
});