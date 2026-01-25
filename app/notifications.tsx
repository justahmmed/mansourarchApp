import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Image
} from 'react-native';
import { db } from '../firebaseConfig';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // بنجيب الإشعارات مترتبة من الأحدث للأقدم
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notes: any[] = [];
      snapshot.forEach((doc) => {
        notes.push({ id: doc.id, ...doc.data() });
      });
      
      setNotifications(notes);
      setLoading(false); // 👈 دي اللي بتوقف التحميل لما البيانات تيجي
    }, (error) => {
      console.log("Error fetching notifications:", error);
      setLoading(false); // 👈 ولو حصل خطأ برضه نوقف التحميل
    });

    return () => unsubscribe();
  }, []);

  // شكل التحميل
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#d97706" />
        <Text style={{marginTop: 10, fontFamily: 'Craft', color: '#666'}}>جاري تحميل الإشعارات...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>الإشعارات 🔔</Text>
      </View>

      {notifications.length === 0 ? (
        // الشكل لو مفيش إشعارات
        <View style={styles.emptyState}>
          <Ionicons name="notifications-off-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>لا توجد إشعارات جديدة حالياً</Text>
        </View>
      ) : (
        // قائمة الإشعارات
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.iconContainer}>
                 <Ionicons name="megaphone" size={24} color="#d97706" />
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardBody}>{item.body}</Text>
                {item.createdAt && (
                  <Text style={styles.date}>
                    {new Date(item.createdAt.seconds * 1000).toLocaleDateString('ar-EG')}
                  </Text>
                )}
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', alignItems: 'center' },
  title: { fontSize: 20, fontFamily: 'Craft', color: '#333', fontWeight: 'bold' },
  
  card: { flexDirection: 'row-reverse', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  iconContainer: { width: 50, height: 50, backgroundColor: '#fff8e1', borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  cardTitle: { fontSize: 16, fontFamily: 'Craft', color: '#333', textAlign: 'right', marginBottom: 5, fontWeight: 'bold' },
  cardBody: { fontSize: 14, fontFamily: 'Craft', color: '#666', textAlign: 'right', lineHeight: 20 },
  date: { fontSize: 12, fontFamily: 'Craft', color: '#999', textAlign: 'left', marginTop: 10 },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, fontFamily: 'Craft', color: '#999', marginTop: 20 }
});