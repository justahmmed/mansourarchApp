import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../../firebaseConfig';
import { useAuth } from '../ctx';

export default function MyRequestsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // حالة ظهور القائمة المنبثقة
  const [modalVisible, setModalVisible] = useState(false);

  // قائمة الخدمات
  const servicesList = [
    { id: 1, title: 'تصميم 3D', icon: 'cube-outline' },
    { id: 2, title: 'تصميم 2D', icon: 'layers-outline' },
    { id: 3, title: 'معاينة مجانية', icon: 'location-outline' },
    { id: 4, title: 'استشارة هندسية', icon: 'construct-outline' },
  ];

  const fetchRequests = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "requests"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
                                      .sort((a: any, b: any) => b.createdAt - a.createdAt); 
      setRequests(data);
    } catch (error) {
      console.log("Error fetching requests:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [user])
  );

  const handleSelectService = (serviceName: string) => {
    setModalVisible(false); 
    router.push({
      pathname: '/(tabs)/request',
      params: { initialService: serviceName }
    });
  };

  const renderItem = ({ item }: any) => {
    let statusText = item.status || "قيد المراجعة";
    if (statusText === "pending") statusText = "قيد المراجعة";
    const isCompleted = statusText === "مكتمل" || statusText === "completed";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.serviceTitle}>{item.serviceType || "طلب جديد"}</Text>
          <View style={[styles.statusBadge, { backgroundColor: isCompleted ? '#d4edda' : '#fff3cd' }]}>
            <Text style={[styles.statusText, { color: isCompleted ? '#155724' : '#856404' }]}>{statusText}</Text>
          </View>
        </View>
        <View style={{flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 5}}>
           <Text style={styles.date}>📅 {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('ar-EG') : 'الآن'}</Text>
           {item.area && <Text style={styles.areaInfo}>📐 {item.area} م²</Text>}
        </View>
        <Text style={styles.details} numberOfLines={2}>{item.details || "لا توجد تفاصيل إضافية"}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>سجل طلباتي</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#d97706" style={{ marginTop: 50 }} />
      ) : requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="file-tray-outline" size={60} color="#ccc" />
          <Text style={styles.emptyText}>ليس لديك طلبات سابقة</Text>
          <Text style={styles.subText}>ابدأ بطلب خدمة جديدة الآن 👇</Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchRequests(); }} />}
        />
      )}

      {/* الزرار العائم */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={30} color="white" />
        <Text style={styles.fabText}>طلب جديد</Text>
      </TouchableOpacity>

      {/* النافذة المنبثقة (Modal) لاختيار الخدمة */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>اختر نوع الخدمة 🏗️</Text>
            
            {servicesList.map((service) => (
              <TouchableOpacity 
                key={service.id} 
                style={styles.serviceOption} 
                onPress={() => handleSelectService(service.title)}
              >
                <View style={styles.serviceIconBox}>
                  <Ionicons name={service.icon as any} size={24} color="#d97706" />
                </View>
                <Text style={styles.serviceOptionText}>{service.title}</Text>
                <Ionicons name="chevron-back" size={20} color="#ccc" />
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20 },
  header: { marginBottom: 15, marginTop: 40, alignItems: 'center' },
  
  // 👇 الخط الجديد في العنوان
  headerTitle: { fontSize: 22, color: '#333', fontFamily: 'craft' },
  
  card: { backgroundColor: 'white', borderRadius: 12, padding: 15, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  
  // 👇 الخط الجديد في تفاصيل الكارت
  serviceTitle: { fontSize: 16, color: '#d97706', flex: 1, textAlign: 'right', marginLeft: 10, fontFamily: 'craft' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontFamily: 'craft' },
  date: { fontSize: 12, color: '#888', fontFamily: 'craft' },
  areaInfo: { fontSize: 12, color: '#555', fontFamily: 'craft' },
  details: { fontSize: 12, color: '#666', textAlign: 'right', marginTop: 5, fontFamily: 'craft' },
  
  // 👇 الخط الجديد في حالة "فارغ"
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 18, color: '#666', marginTop: 10, fontFamily: 'craft' },
  subText: { fontSize: 14, color: '#999', marginTop: 5, fontFamily: 'craft' },
  
  // 👇 الخط الجديد في الزرار العائم
  fab: { position: 'absolute', bottom: 30, left: 20, backgroundColor: '#d97706', flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 30, elevation: 5 },
  fabText: { color: 'white', fontSize: 16, marginLeft: 5, fontFamily: 'craft' },

  // 👇 الخط الجديد في المودال
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, minHeight: 300 },
  modalTitle: { fontSize: 20, textAlign: 'center', marginBottom: 20, color: '#333', fontFamily: 'craft' },
  serviceOption: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  serviceIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff8f0', justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  serviceOptionText: { fontSize: 14, color: '#333', flex: 1, textAlign: 'right', fontFamily: 'craft' },
  closeButton: { marginTop: 20, padding: 15, alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 10 },
  closeButtonText: { color: '#666', fontSize: 16, fontFamily: 'craft' },
});