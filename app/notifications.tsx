import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const notifs = [
  { id: '1', title: 'تم استلام طلبك', body: 'جاري مراجعة طلب التصميم 3D الخاص بك', time: 'منذ ساعة' },
  { id: '2', title: 'عرض خاص', body: 'خصم 20% على باقات التشطيب لفترة محدودة', time: 'منذ يوم' },
];

export default function NotificationsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>الإشعارات</Text>
        <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifs}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardBody}>{item.body}</Text>
                <Text style={styles.time}>{item.time}</Text>
            </View>
            <View style={styles.iconBox}>
                <Ionicons name="notifications" size={20} color="#d97706" />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold" },
  card: { flexDirection: 'row', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', alignItems: 'center' },
  cardTitle: { fontWeight: "bold", fontSize: 16, textAlign: 'right', color: '#333' },
  cardBody: { color: "#666", textAlign: 'right', marginTop: 4 },
  time: { color: "#999", fontSize: 12, textAlign: 'right', marginTop: 8 },
  iconBox: { width: 40, height: 40, backgroundColor: '#FFF7ED', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
});