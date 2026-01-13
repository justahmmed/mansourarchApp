import { Ionicons } from "@expo/vector-icons";
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useAuth } from '../ctx';
// 👇 استدعاءات عشان نجيب الاسم من الداتابيز
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";

// إعدادات الإشعارات
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [expoPushToken, setExpoPushToken] = useState('');
  
  // 👇 متغير للاسم، بنحط قيمته المبدئية "يا هندسة" لحد ما نجيب الاسم الحقيقي
  const [displayName, setDisplayName] = useState("يا هندسة");

  // 👇 الـ useEffect ده بيشتغل أول ما الصفحة تفتح عشان يجيب الاسم
  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        // 1. لو الاسم موجود في البروفايل جاهز، اعرضه
        if (user.displayName) {
            setDisplayName(user.displayName);
        }

        // 2. عشان نتأكد 100%، هنروح نجيبه من الداتابيز (Firestore)
        try {
            const userDocRef = doc(db, "users", user.uid);
            const userDocSnap = await getDoc(userDocRef);
            
            if (userDocSnap.exists()) {
                const userData = userDocSnap.data();
                // لو لقينا حقل اسمه name في الداتابيز، نستخدمه هو
                if (userData.name) {
                    setDisplayName(userData.name);
                }
            }
        } catch (error) {
            console.log("Error fetching user name:", error);
        }
      }
    };

    fetchUserData();
    
    // كود الإشعارات زي ما هو
    registerForPushNotificationsAsync().then(token => {
        if (token) setExpoPushToken(token);
    });
  }, [user]);

  const handleRequestService = (serviceName: string) => {
    router.push({
      pathname: '/(tabs)/request',
      params: { initialService: serviceName }
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* الهيدر */}
      <View style={styles.header}>
        <View>
            <Text style={styles.greeting}>أهلاً بيك يا،</Text>
            {/* 👇 هنا الاسم هيتغير أوتوماتيك لاسم العميل */}
            <Text style={styles.username}>{displayName} 👋</Text>
        </View>
        <TouchableOpacity 
            style={styles.notifBtn} 
            onPress={() => router.push('/notifications')} 
        >
            <Ionicons name="notifications-outline" size={26} color="#333" />
            <View style={styles.badge} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
        
        {/* البانر */}
        <View style={styles.banner}>
            <View style={styles.bannerContent}>
                <Text style={styles.bannerTitle}>صمم بيت أحلامك</Text>
                <Text style={styles.bannerSub}>احسب تكلفة تشطيب شقتك بالذكاء الاصطناعي</Text>
                <TouchableOpacity style={styles.bannerBtn} onPress={() => router.push('/estimate')}>
                    <Text style={styles.bannerBtnText}>احسب التكلفة مجاناً</Text>
                </TouchableOpacity>
            </View>
            <Ionicons name="home" size={80} color="rgba(255,255,255,0.2)" style={{position: 'absolute', left: -10, bottom: -10}} />
        </View>

        {/* الخدمات */}
        <Text style={styles.sectionTitle}>خدماتنا</Text>
        <View style={styles.servicesGrid}>
            <TouchableOpacity style={styles.serviceCard} onPress={() => handleRequestService('تصميم 3D')}>
                <View style={[styles.iconBox, {backgroundColor: '#FFF7ED'}]}>
                    <Ionicons name="cube-outline" size={28} color="#d97706" />
                </View>
                <Text style={styles.serviceTitle}>تصميم 3D</Text>
                <Text style={styles.serviceDesc}>تصور واقعي</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.serviceCard} onPress={() => handleRequestService('تصميم 2D')}>
                <View style={[styles.iconBox, {backgroundColor: '#EFF6FF'}]}>
                    <Ionicons name="layers-outline" size={28} color="#2563EB" />
                </View>
                <Text style={styles.serviceTitle}>تصميم 2D</Text>
                <Text style={styles.serviceDesc}>مخططات هندسية</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.serviceCard} onPress={() => handleRequestService('معاينة مجانية')}>
                <View style={[styles.iconBox, {backgroundColor: '#F0FDF4'}]}>
                    <Ionicons name="location-outline" size={28} color="#16A34A" />
                </View>
                <Text style={styles.serviceTitle}>معاينة مجانية</Text>
                <Text style={styles.serviceDesc}>زيارة الموقع</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.serviceCard} onPress={() => handleRequestService('استشارة هندسية')}>
                <View style={[styles.iconBox, {backgroundColor: '#FEF2F2'}]}>
                    <Ionicons name="construct-outline" size={28} color="#DC2626" />
                </View>
                <Text style={styles.serviceTitle}>استشارة</Text>
                <Text style={styles.serviceDesc}>رأي الخبراء</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

// دالة الإشعارات (زي ما هي)
async function registerForPushNotificationsAsync() {
  let token;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;
    try {
        const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
        token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    } catch (e) {
        token = (await Notifications.getExpoPushTokenAsync()).data;
    }
  }
  return token;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 50, paddingHorizontal: 20 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  greeting: { fontSize: 14, color: '#666', fontFamily: 'Craft', textAlign: 'right' },
  username: { fontSize: 20, color: '#333', fontFamily: 'Craft', textAlign: 'right' },
  notifBtn: { width: 45, height: 45, backgroundColor: '#f9fafb', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  badge: { width: 10, height: 10, backgroundColor: 'red', borderRadius: 5, position: 'absolute', top: 10, right: 10, borderWidth: 2, borderColor: '#fff' },
  banner: { width: '100%', backgroundColor: '#d97706', borderRadius: 20, padding: 20, flexDirection: 'row-reverse', overflow: 'hidden', marginBottom: 25, elevation: 5, shadowColor: '#d97706', shadowOffset: {width: 0, height: 5}, shadowOpacity: 0.3 },
  bannerContent: { flex: 1, alignItems: 'flex-end' },
  bannerTitle: { fontSize: 22, color: '#fff', fontFamily: 'Craft', marginBottom: 5 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontFamily: 'Craft', marginBottom: 15, textAlign: 'right' },
  bannerBtn: { backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
  bannerBtnText: { color: '#d97706', fontSize: 12, fontFamily: 'Craft' },
  sectionTitle: { fontSize: 18, color: '#333', fontFamily: 'Craft', marginBottom: 15, textAlign: 'right' },
  servicesGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  serviceCard: { width: '48%', backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, alignItems: 'center', borderWidth: 1, borderColor: '#f3f4f6', elevation: 2 },
  iconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  serviceTitle: { fontSize: 14, color: '#333', fontFamily: 'Craft', marginBottom: 5 },
  serviceDesc: { fontSize: 11, color: '#888', fontFamily: 'Craft', textAlign: 'center' },
});