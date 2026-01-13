import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// بيانات وهمية للطلبات
const initialRequests = [
  { id: '1', title: 'تصميم فيلا مودرن', date: '2025-11-20', status: 'جاري التنفيذ', color: '#d97706' },
  { id: '2', title: 'استشارة هندسية', date: '2025-11-18', status: 'تم الاستلام', color: '#10b981' },
  { id: '3', title: 'معاينة موقع', date: '2025-11-15', status: 'قيد المراجعة', color: '#6b7280' },
];

export default function MyRequestsScreen() {
  const [requests, setRequests] = useState(initialRequests);

  const confirmDelete = (id: string) => {
    Alert.alert(
      "إلغاء الطلب",
      "هل أنت متأكد أنك تريد إلغاء هذا الطلب؟ لا يمكن التراجع عن هذه الخطوة.",
      [
        { text: "تراجع", style: "cancel" },
        { 
          text: "نعم، إلغاء", 
          style: "destructive", 
          onPress: () => deleteRequest(id) 
        }
      ]
    );
  };

  const deleteRequest = (id: string) => {
    setRequests(prev => prev.filter(item => item.id !== id));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>طلباتي السابقة</Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconBox}>
                <Ionicons name="document-text-outline" size={24} color="#d97706" />
            </View>
            <View style={{ flex: 1, paddingHorizontal: 10 }}>
                <Text style={styles.reqTitle}>{item.title}</Text>
                <Text style={styles.reqDate}>{item.date}</Text>
                <Text style={[styles.reqStatus, { color: item.color }]}>{item.status}</Text>
            </View>
            
            {/* زر الحذف */}
            <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
            <View style={styles.emptyState}>
                <Ionicons name="folder-open-outline" size={50} color="#ccc" />
                {/* 👇 ضفت الخط هنا كمان */}
                <Text style={{ color: "#999", marginTop: 10, fontFamily: 'craft' }}>لا توجد طلبات حالياً</Text>
            </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", paddingTop: 50 },
  header: { paddingHorizontal: 20, marginBottom: 10 },
  
  // 👇 الخط الجديد للعنوان
  headerTitle: { fontSize: 24, color: "#1f2937", textAlign: "right", fontFamily: 'craft' },
  
  card: {
    flexDirection: "row-reverse",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2,
  },
  iconBox: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: "#FFF7ED",
    justifyContent: "center", alignItems: "center"
  },
  
  // 👇 الخط الجديد لاسم الطلب
  reqTitle: { fontSize: 16, color: "#333", textAlign: "right", fontFamily: 'craft' },
  
  // 👇 الخط الجديد للتاريخ
  reqDate: { fontSize: 12, color: "#888", textAlign: "right", marginTop: 2, fontFamily: 'craft' },
  
  // 👇 الخط الجديد للحالة
  reqStatus: { fontSize: 12, textAlign: "right", marginTop: 5, fontFamily: 'craft' },
  
  deleteBtn: { padding: 10 },
  emptyState: { alignItems: "center", marginTop: 50 }
});