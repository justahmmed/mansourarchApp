import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet, Text, TouchableOpacity, View
} from "react-native";
// استدعاءات الفايربيس
import { collection, deleteDoc, doc, getDocs, orderBy, query, where } from "firebase/firestore";

// 👇👇 التعديل هنا: نقطتين بس (../) عشان الملف جوه app
// @ts-ignore
import { auth, db } from '../firebaseConfig';

export default function MyRequestsScreen() {
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = async () => {
    try {
      // التأكد من المصادقة
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      console.log("جاري جلب الطلبات للمستخدم:", user.uid);

      // بنستخدم db اللي استدعيناه من الكونفيج
      const q = query(
        collection(db, "requests"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);
      const requestsList: any[] = [];
      
      querySnapshot.forEach((doc) => {
        let date = "تاريخ غير معروف";
        if (doc.data().createdAt) {
             const d = doc.data().createdAt.toDate();
             date = d.toISOString().split('T')[0];
        }
        requestsList.push({ id: doc.id, date: date, ...doc.data() });
      });

      console.log("عدد الطلبات:", requestsList.length);
      setRequests(requestsList);
    } catch (error) {
      console.log("خطأ في جلب الطلبات:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleDelete = async (id: string) => {
    Alert.alert("حذف الطلب", "هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      { 
        text: "حذف", style: "destructive", 
        onPress: async () => {
            try {
                await deleteDoc(doc(db, "requests", id));
                setRequests(prev => prev.filter(req => req.id !== id));
            } catch (error) {
                Alert.alert("خطأ", "فشل الحذف");
            }
        }
      }
    ]);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  // دالة تحديد الألوان
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'approved': return { text: 'تمت الموافقة', color: '#10B981' };
      case 'completed': return { text: 'تم الاستلام', color: '#10B981' };
      case 'rejected': return { text: 'مرفوض', color: '#EF4444' };
      case 'processing': return { text: 'جاري التنفيذ', color: '#d97706' };
      default: return { text: 'قيد المراجعة', color: '#6b7280' };
    }
  };

  const renderItem = ({ item }: any) => {
    const statusInfo = getStatusInfo(item.status);
    return (
      <View style={styles.card}>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
             <Ionicons name="trash-outline" size={22} color="#EF4444" />
        </TouchableOpacity>
        <View style={styles.cardContent}>
             <Text style={styles.serviceTitle}>{item.service || "خدمة عامة"}</Text>
             <Text style={styles.dateText}>{item.date}</Text>
             <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.text}
             </Text>
        </View>
        <View style={styles.iconContainer}>
             <Ionicons name="document-text-outline" size={28} color="#d97706" />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{padding: 10}}>
             <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>طلباتي السابقة</Text>
        <View style={{width: 40}} /> 
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#d97706" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="clipboard-outline" size={80} color="#ddd" />
              <Text style={styles.emptyText}>لم تقم بأي طلبات حتى الآن</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { padding: 20, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#111827" },
  listContent: { padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 15, marginBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, borderWidth: 1, borderColor: "#f3f4f6" },
  iconContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#FFF7ED', justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  cardContent: { flex: 1, alignItems: 'flex-end' },
  serviceTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937", marginBottom: 4 },
  dateText: { fontSize: 12, color: "#9ca3af", marginBottom: 4 },
  statusText: { fontSize: 13, fontWeight: "bold" },
  deleteBtn: { padding: 10 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 10 },
});