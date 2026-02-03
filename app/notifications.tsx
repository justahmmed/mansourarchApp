import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './ctx'; // 👈 تأكد من مسار ملف الـ ctx

export default function NotificationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  
  // 1. تعريف الـ State للبيانات الحقيقية
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 2. دالة جلب البيانات من Firestore
  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const snapshot = await firestore()
        .collection('notifications')
        .where('userId', '==', user.uid) // هات تنبيهات المستخدم ده بس
        .orderBy('createdAt', 'desc')    // الأحدث أولاً
        .get();
      
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setNotifications(data);
    } catch (error) {
      console.log("Error fetching notifications:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  // تشغيل الدالة أول ما الصفحة تفتح
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return 'clipboard-check-outline';
      case 'promo': return 'ticket-percent-outline';
      case 'info': return 'lightbulb-on-outline';
      default: return 'bell-outline';
    }
  };

  const renderNotificationItem = ({ item }: { item: any }) => {
    // 3. تنسيق التاريخ من Firestore Timestamp
    let timeString = '';
    if (item.createdAt?.toDate) {
        timeString = item.createdAt.toDate().toLocaleDateString('ar-EG', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        });
    }

    return (
      <TouchableOpacity 
        style={[styles.notificationCard, !item.isRead && styles.unreadCard]} 
        activeOpacity={0.8}
        // ممكن تضيف هنا كود يخلي التنبيه مقروء لما تدوس عليه
      >
        <View style={[styles.iconBg, { backgroundColor: item.isRead ? '#252525' : 'rgba(212, 175, 55, 0.15)' }]}>
          <MaterialCommunityIcons 
            name={getIcon(item.type) as any} 
            size={24} 
            color={item.isRead ? '#666' : '#D4AF37'} 
          />
        </View>
        <View style={styles.textContainer}>
          <View style={styles.cardHeader}>
            <Text style={[styles.notifTitle, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
          <Text style={styles.notifTime}>{timeString}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconBg}>
        <Ionicons name="notifications-off-outline" size={60} color="#333" />
      </View>
      <Text style={styles.emptyTitle}>لا توجد تنبيهات</Text>
      <Text style={styles.emptyDesc}>سنقوم بإخطارك هنا بأحدث العروض وتحديثات طلباتك.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={28} color="#D4AF37" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>التنبيهات</Text>
            <Text style={styles.headerSubtitle}>تابع آخر التحديثات والعروض</Text>
          </View>
        </View>

        {loading ? (
            <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <ActivityIndicator size="large" color="#D4AF37" />
            </View>
        ) : (
            <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D4AF37" />
            }
            />
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  header: { padding: 25, paddingTop: 20, flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  backBtn: { marginRight: 15, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold', fontFamily: 'Craft' },
  headerSubtitle: { color: '#666', fontSize: 13, marginTop: 2, fontFamily: 'Craft' },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  
  notificationCard: {
    flexDirection: 'row-reverse', // عشان العربي
    backgroundColor: '#161616',
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#252525',
    alignItems: 'center',
  },
  unreadCard: {
    backgroundColor: '#1c1c1c',
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  iconBg: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15, // عشان عكسنا الاتجاه
  },
  textContainer: { flex: 1 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  notifTitle: { color: '#aaa', fontSize: 15, fontWeight: '600', fontFamily: 'Craft', textAlign: 'right' },
  unreadTitle: { color: '#fff' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D4AF37' },
  notifBody: { color: '#666', fontSize: 13, lineHeight: 18, fontFamily: 'Craft', textAlign: 'right' },
  notifTime: { color: '#444', fontSize: 11, marginTop: 8, fontFamily: 'Craft', textAlign: 'right' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 120, paddingHorizontal: 50 },
  emptyIconBg: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: 'Craft' },
  emptyDesc: { color: '#666', fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 22, fontFamily: 'Craft' },
});