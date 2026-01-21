import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../ctx';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [hasNotifications, setHasNotifications] = useState(false);

  // الاسم بيجي من بيانات الدخول، لو مش موجود بيكتب "عميلنا المميز"
  const displayName = user?.displayName || "عميلنا المميز";

  // تريك بسيط عشان نشوف لو فيه إشعارات جديدة (اختياري)
  useEffect(() => {
    // ممكن نربطها بالداتابيز لو حابب، أو نسيبها ثابتة دلوقتي
    // دي مجرد شكل جمالي للنقطة الحمراء
    setHasNotifications(true); 
  }, []);

  return (
    <View style={styles.mainContainer}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false} // 👈 دي اللي بتخفي شريط السكرول المزعج
      >
        
        {/* الهيدر: الاسم والإشعارات */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>صباح الفل،</Text>
            <Text style={styles.username}>{displayName}</Text>
          </View>

          <TouchableOpacity 
            style={styles.notifBtn} 
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color="#333" />
            {hasNotifications && <View style={styles.redDot} />}
          </TouchableOpacity>
        </View>

        {/* البانر الإعلاني الكبير */}
        <View style={styles.banner}>
          <View style={{flex: 1}}>
            <Text style={styles.bannerTitle}>شطب شقتك بأحدث التصميمات</Text>
            <Text style={styles.bannerSub}>خصم خاص 10% لفترة محدودة</Text>
            <TouchableOpacity 
              style={styles.bannerBtn} 
              onPress={() => router.push({ pathname: '/request', params: { initialService: 'تشطيب متكامل' } } as any)}
            >
              <Text style={styles.bannerBtnText}>اطلب معاينة</Text>
            </TouchableOpacity>
          </View>
          {/* صورة تعبيرية (ممكن تغير اللينك لأي صورة عندك) */}
          <Image 
              source={{ uri: 'https://cdn-icons-png.flaticon.com/512/609/609803.png' }} 
              style={styles.bannerImg} 
          />
        </View>

        {/* قسم الخدمات */}
        <Text style={styles.sectionTitle}>خدماتنا المميزة</Text>
        
        <View style={styles.servicesGrid}>
          {/* كارت 1: حساب التكلفة */}
          <TouchableOpacity 
            style={styles.serviceCard} 
            onPress={() => router.push('/estimate')}
          >
             <View style={[styles.iconBox, {backgroundColor: '#dcfce7'}]}>
               <Ionicons name="calculator" size={32} color="#16a34a" />
             </View>
             <Text style={styles.serviceText}>حساب تكلفة</Text>
          </TouchableOpacity>

          {/* كارت 2: طلب جديد */}
          <TouchableOpacity 
            style={styles.serviceCard} 
            onPress={() => router.push('/request')}
          >
             <View style={[styles.iconBox, {backgroundColor: '#fff7ed'}]}>
               <Ionicons name="add-circle" size={32} color="#d97706" />
             </View>
             <Text style={styles.serviceText}>طلب جديد</Text>
          </TouchableOpacity>

          {/* كارت 3: تصميمات */}
          <TouchableOpacity 
            style={styles.serviceCard} 
            onPress={() => router.push({ pathname: '/request', params: { initialService: 'تصميم 3D' } } as any)}
          >
             <View style={[styles.iconBox, {backgroundColor: '#e0f2fe'}]}>
               <Ionicons name="cube" size={32} color="#0284c7" />
             </View>
             <Text style={styles.serviceText}>تصميم 3D</Text>
          </TouchableOpacity>
        </View>

        {/* بانر صغير إضافي (تجميلي) */}
        <View style={styles.miniBanner}>
           <Ionicons name="construct" size={24} color="#666" style={{marginLeft: 10}} />
           <Text style={styles.miniBannerText}>فريق هندسي متكامل في خدمتك</Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 20, paddingTop: 50, paddingBottom: 30 },
  
  // Header
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  greeting: { fontSize: 14, fontFamily: 'Craft', color: '#666', textAlign: 'right' },
  username: { fontSize: 20, fontFamily: 'Craft', color: '#d97706', fontWeight: 'bold', textAlign: 'right' },
  notifBtn: { width: 45, height: 45, borderRadius: 25, backgroundColor: '#f9f9f9', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  redDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'red', position: 'absolute', top: 10, right: 12, borderWidth: 1, borderColor: '#fff' },
  
  // Banner
  banner: { backgroundColor: '#FFF7ED', borderRadius: 20, padding: 20, flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 30, elevation: 2, shadowColor: '#000', shadowOffset: {width:0, height:2}, shadowOpacity:0.05 },
  bannerTitle: { fontSize: 16, fontFamily: 'Craft', fontWeight: 'bold', color: '#333', marginBottom: 5, textAlign: 'right' },
  bannerSub: { fontSize: 12, fontFamily: 'Craft', color: '#d97706', marginBottom: 15, textAlign: 'right' },
  bannerBtn: { backgroundColor: '#d97706', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 10, alignSelf: 'flex-end' },
  bannerBtnText: { color: '#fff', fontFamily: 'Craft', fontSize: 12 },
  bannerImg: { width: 80, height: 80, marginRight: 10, resizeMode: 'contain' },

  // Services
  sectionTitle: { fontSize: 18, fontFamily: 'Craft', color: '#333', marginBottom: 15, textAlign: 'right' },
  servicesGrid: { flexDirection: 'row-reverse', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  serviceCard: { width: '30%', alignItems: 'center', marginBottom: 15 },
  iconBox: { width: 65, height: 65, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  serviceText: { fontFamily: 'Craft', fontSize: 12, color: '#333', textAlign: 'center' },

  // Mini Banner
  miniBanner: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#f9fafb', padding: 15, borderRadius: 12, marginTop: 10, borderWidth: 1, borderColor: '#eee' },
  miniBannerText: { fontFamily: 'Craft', color: '#555', fontSize: 13 }
});