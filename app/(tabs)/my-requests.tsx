import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { 
  ActivityIndicator, 
  Alert, 
  FlatList, 
  RefreshControl, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View 
} from "react-native";
import { db } from "../../firebaseConfig";
import { useAuth } from "../ctx";

export default function ServicesScreen() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 1️⃣ جلب البيانات (تعديل: شيلنا orderBy من الكويري عشان الفايربيس ميزعلش)
  useEffect(() => {
    if (!user) {
        setLoading(false);
        return;
    }

    // بنجيب الطلبات الخاصة باليوزر ده بس (بدون ترتيب من الداتابيز عشان نتفادى مشكلة الـ Index)
    const q = query(
      collection(db, "requests"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedRequests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // 👇 الترتيب بيتم هنا في الجافاسكريبت (الأحدث فوق)
      // بنرتب حسب الثواني بتاعت التوقيت
      fetchedRequests.sort((a: any, b: any) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
      });

      setRequests(fetchedRequests);
      setLoading(false);
    }, (error) => {
      console.log("Error fetching requests:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // 2️⃣ دالة الحذف
  const confirmDelete = (id: string, status: string) => {
    if (status !== "معلق" && status !== "قيد المراجعة") {
        Alert.alert("تنبيه", "لا يمكن حذف الطلب لأنه دخل حيز التنفيذ");
        return;
    }

    Alert.alert(
      "إلغاء الطلب",
      "هل أنت متأكد أنك تريد حذف هذا الطلب نهائياً؟",
      [
        { text: "تراجع", style: "cancel" },
        { 
          text: "حذف", 
          style: "destructive", 
          onPress: async () => {
            try {
                await deleteDoc(doc(db, "requests", id));
            } catch (error) {
                Alert.alert("خطأ", "حدث خطأ أثناء الحذف");
            }
          } 
        }
      ]
    );
  };

  // 3️⃣ تحديد ألوان الحالة
  const getStatusColor = (status: string) => {
    if (status === 'مكتمل') return { color: '#10b981', bg: '#ecfdf5' }; // أخضر
    if (status === 'قيد التنفيذ') return { color: '#3b82f6', bg: '#eff6ff' }; // أزرق
    if (status === 'معلق' || status === 'قيد المراجعة') return { color: '#d97706', bg: '#fff7ed' }; // برتقالي
    return { color: '#6b7280', bg: '#f3f4f6' }; // رمادي
  };

  const renderItem = ({ item }: { item: any }) => {
    const statusStyle = getStatusColor(item.status);
    
    const dateString = item.createdAt?.seconds 
      ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('ar-EG') 
      : 'الآن';

    return (
      <View style={styles.card}>
        <View style={styles.iconBox}>
          <Ionicons name="document-text-outline" size={24} color="#d97706" />
        </View>

        <View style={{ flex: 1, paddingHorizontal: 10 }}>
          <Text style={styles.reqTitle}>{item.serviceType || "طلب خدمة"}</Text>
          <Text style={styles.reqDate}>📅 {dateString}</Text>
          
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
             <Text style={[styles.reqStatus, { color: statusStyle.color }]}>
                {item.status || "قيد المراجعة"}
             </Text>
          </View>
        </View>
        
        {/* زر الحذف يظهر فقط لو الحالة تسمح */}
        {(item.status === "معلق" || item.status === "قيد المراجعة") && (
            <TouchableOpacity onPress={() => confirmDelete(item.id, item.status)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={22} color="#ef4444" />
            </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>طلباتي السابقة 🗂️</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
            <ActivityIndicator size="large" color="#d97706" />
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          renderItem={renderItem}
          refreshControl={
             <RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(false)} colors={['#d97706']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>لا توجد طلبات حالياً</Text>
              <Text style={styles.emptySub}>قدم طلب جديد واستمتع بخدماتنا</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", paddingTop: 50 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 22, color: "#1f2937", textAlign: "right", fontFamily: 'craft' },
  card: {
    flexDirection: "row-reverse",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2,
    borderWidth: 1, borderColor: '#f0f0f0'
  },
  iconBox: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: "#FFF7ED",
    justifyContent: "center", alignItems: "center", marginLeft: 10
  },
  reqTitle: { fontSize: 16, color: "#333", textAlign: "right", fontFamily: 'craft', marginBottom: 4 },
  reqDate: { fontSize: 12, color: "#888", textAlign: "right", marginBottom: 6, fontFamily: 'craft' },
  statusBadge: { alignSelf: 'flex-end', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  reqStatus: { fontSize: 11, fontFamily: 'craft', fontWeight: 'bold' },
  deleteBtn: { padding: 10, backgroundColor: '#FEF2F2', borderRadius: 10, marginRight: 5 },
  emptyState: { alignItems: "center", marginTop: 80 },
  emptyText: { color: "#666", marginTop: 15, fontFamily: 'craft', fontSize: 18 },
  emptySub: { color: "#999", marginTop: 5, fontFamily: 'craft', fontSize: 14 }
});