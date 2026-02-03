import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router'; // ✅ ضفنا useFocusEffect
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../ctx';

export default function MyRequestsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // جلب البيانات من Firestore
  const fetchRequests = useCallback(async () => {
    if (!user) return;
    try {
      const snapshot = await firestore()
        .collection('requests')
        .where('userId', '==', user.uid)
        .orderBy('createdAt', 'desc') // ⚠️ متنساش: لو الداتا مظهرتش، بص في التيرمنال واضغط على لينك الـ Index
        .get();

      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRequests(data);
    } catch (error) {
      console.log('Error fetching requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  // ✅ التعديل الأهم: الصفحة هتعمل ريفرش لوحدها لما تفتحه
  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [fetchRequests])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#D4AF37'; // قيد المراجعة (ذهبي)
      case 'approved': return '#2ecc71'; // تم الموافقة (أخضر)
      case 'rejected': return '#e74c3c'; // مرفوض (أحمر)
      default: return '#888';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'قيد المراجعة';
      case 'approved': return 'تمت الموافقة';
      case 'rejected': return 'مرفوض';
      default: return 'غير معروف';
    }
  };

  const renderRequestItem = ({ item }: { item: any }) => {
    const date = item.createdAt?.toDate ? item.createdAt.toDate().toLocaleDateString('ar-EG') : 'الآن';

    return (
      <TouchableOpacity style={styles.requestCard} activeOpacity={0.9}>
        <View style={styles.cardHeader}>
          <View style={styles.typeContainer}>
            <View style={styles.iconBg}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={24} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.typeText}>{item.serviceType}</Text>
              <Text style={styles.dateText}>{date}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { borderColor: getStatusColor(item.status) }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>العنوان</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{item.address || 'غير محدد'}</Text>
          </View>
           
          {item.totalCost && (
             <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>التكلفة</Text>
                <Text style={styles.infoValue}>{item.totalCost.toLocaleString()} ج.م</Text>
             </View>
          )}
          
          <TouchableOpacity style={styles.detailsBtn}>
            <Ionicons name="chevron-back" size={20} color="#D4AF37" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="clipboard-text-search-outline" size={80} color="#333" />
      <Text style={styles.emptyTitle}>لا توجد طلبات حالياً</Text>
      <Text style={styles.emptyDesc}>ابدأ باستخدام حاسبة الـ AI لتقدير تكاليف شقتك وإرسال أول طلب لنا.</Text>
      <TouchableOpacity 
        style={styles.startBtn}
        // ✅ تصحيح المسار ليعمل بشكل سليم
        onPress={() => router.push('/estimate' as any)}
      >
        <Text style={styles.startBtnText}>ابدأ التقدير الآن</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>طلباتي</Text>
          <Text style={styles.headerSubtitle}>تابع حالة مشاريعك مع Mansour.Arch</Text>
        </View>

        {loading ? (
            <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <ActivityIndicator size="large" color="#D4AF37" />
            </View>
        ) : (
            <FlatList
            data={requests}
            renderItem={renderRequestItem}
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
  header: { padding: 25, paddingTop: 30 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold', fontFamily: 'Craft' },
  headerSubtitle: { color: '#888', fontSize: 14, marginTop: 5, fontFamily: 'Craft' },
  listContent: { padding: 20, paddingBottom: 100 },
  
  requestCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  typeContainer: { flexDirection: 'row', alignItems: 'center' },
  iconBg: { width: 45, height: 45, backgroundColor: 'rgba(212, 175, 55, 0.1)', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  typeText: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: 'Craft' },
  dateText: { color: '#666', fontSize: 12, marginTop: 2, fontFamily: 'Craft' },
  statusBadge: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: 'bold', fontFamily: 'Craft' },
  
  cardDivider: { height: 1, backgroundColor: '#333', marginVertical: 15 },
  
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoItem: { gap: 4, flex: 1 },
  infoLabel: { color: '#666', fontSize: 10, fontFamily: 'Craft' },
  infoValue: { color: '#D4AF37', fontSize: 14, fontWeight: 'bold', fontFamily: 'Craft' },
  detailsBtn: { width: 35, height: 35, backgroundColor: '#252525', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 20, fontFamily: 'Craft' },
  emptyDesc: { color: '#666', fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 22, fontFamily: 'Craft' },
  startBtn: { backgroundColor: '#D4AF37', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 15, marginTop: 30 },
  startBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16, fontFamily: 'Craft' },
});