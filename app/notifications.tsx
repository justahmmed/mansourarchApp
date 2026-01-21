import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../firebaseConfig';

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchNotifications = async () => {
      try {
        // تايم أوت لوقف التحميل إجباري لو طول
        setTimeout(() => { if (isMounted) setLoading(false); }, 5000);

        const q = query(collection(db, "global_notifications"));
        const snapshot = await getDocs(q);

        if (isMounted) {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // الترتيب بالكود
            data.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setNotifications(data);
            setLoading(false);
        }
      } catch (error) {
        if (isMounted) setLoading(false);
      }
    };
    fetchNotifications();
    return () => { isMounted = false; };
  }, []);

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
        <View style={styles.contentContainer}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
            <Text style={styles.time}>{item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('ar-EG') : 'الآن'}</Text>
        </View>
        <View style={styles.iconBox}><Ionicons name="notifications" size={24} color="#d97706" /></View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-forward" size={24} color="#333" /></TouchableOpacity>
        <Text style={styles.headerTitle}>الإشعارات</Text>
        <View style={{width: 24}} /> 
      </View>

      {loading ? <ActivityIndicator size="large" color="#d97706" style={{marginTop: 50}} /> : 
       notifications.length === 0 ? 
        <View style={styles.emptyContainer}><Text style={styles.emptyText}>لا توجد إشعارات حالياً</Text></View> : 
        <FlatList data={notifications} renderItem={renderItem} showsVerticalScrollIndicator={false} />
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 15 },
  headerTitle: { fontSize: 20, fontFamily: 'Craft', color: '#333' },
  card: { flexDirection: 'row', padding: 15, marginBottom: 10, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#f3f4f6', alignItems: 'center', shadowColor: "#000", shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.05, elevation: 2 },
  contentContainer: { flex: 1, alignItems: 'flex-end' }, 
  cardTitle: { fontSize: 16, fontFamily: 'Craft', color: '#333', marginBottom: 5, textAlign: 'right', fontWeight: 'bold' },
  cardBody: { fontSize: 13, fontFamily: 'Craft', color: '#666', textAlign: 'right' },
  time: { fontSize: 11, fontFamily: 'Craft', color: '#999', marginTop: 8, textAlign: 'right' },
  iconBox: { width: 40, height: 40, backgroundColor: '#FFF7ED', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontFamily: 'Craft', color: '#999' }
});