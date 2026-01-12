import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import { useCallback, useState } from "react";
import { Image, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
// @ts-ignore
import { auth } from '../../firebaseConfig';

const services = [
  { id: 1, title: "تصميم 3D", desc: "تصور واقعي ثلاثي الأبعاد قبل التنفيذ", icon: "cube-outline" },
  { id: 2, title: "تصميم 2D", desc: "مخططات هندسية احترافية لكل غرف منزلك", icon: "layers-outline" },
  { id: 3, title: "استشارة هندسية", desc: "نصائح من خبراء لأفضل استغلال للمساحات", icon: "construct-outline" },
  { id: 4, title: "معاينة مجانية", desc: "زيارة موقعك لتقييم الاحتياجات والمقاسات", icon: "location-outline" },
];

export default function HomeScreen() {
  const router = useRouter();
  const [name, setName] = useState("منصور");
  const [userImage, setUserImage] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const fetchUserData = async () => {
        try {
          const user = auth.currentUser;
          if (user) {
            const db = getFirestore();
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              const data = docSnap.data();
              if (data.name) setName(data.name.split(" ")[0]);
              if (data.image) setUserImage(data.image);
            }
          }
        } catch (error) { console.log(error); }
      };
      fetchUserData();
    }, [])
  );

  const firstLetter = name ? name.charAt(0) : "م";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* الهيدر */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
            <View style={styles.profileCircle}>
                {userImage ? (
                    <Image source={{ uri: userImage }} style={styles.profileImg} />
                ) : (
                    <Text style={styles.profileChar}>{firstLetter}</Text>
                )}
            </View>
          </TouchableOpacity>
          <Text style={styles.brandName}>منصور للعمارة</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeText}>
              أهلاً {name} <Text style={{ fontSize: 24 }}>👋</Text>
            </Text>
            <Text style={styles.subWelcome}>إيه الخدمة اللي محتاجها النهاردة؟</Text>
          </View>

          <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>خدماتنا</Text>
          </View>

          <View style={styles.grid}>
            {services.map((service) => (
              <View key={service.id} style={styles.card}>
                <View style={styles.iconContainer}>
                  {/* @ts-ignore */}
                  <Ionicons name={service.icon} size={32} color="#d97706" />
                </View>

                <Text style={styles.cardTitle}>{service.title}</Text>
                <Text style={styles.cardDesc}>{service.desc}</Text>

                <TouchableOpacity 
                  style={styles.cardButton}
                  onPress={() => router.push({
                    pathname: "/request",
                    params: { serviceName: service.title } 
                  } as any)}
                >
                  <Text style={styles.cardButtonText}>اطلب الخدمة</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: "#F9FAFB",
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 15 },
  brandName: { fontSize: 18, fontWeight: "bold", color: "#1f2937" },
  profileCircle: { width: 45, height: 45, borderRadius: 25, backgroundColor: "#d97706", justifyContent: "center", alignItems: "center", overflow: 'hidden' },
  profileImg: { width: '100%', height: '100%' },
  profileChar: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  welcomeSection: { alignItems: "center", marginBottom: 30, marginTop: 10 },
  welcomeText: { fontSize: 26, fontWeight: "bold", color: "#1f2937", marginBottom: 5 },
  subWelcome: { fontSize: 16, color: "#6b7280" },
  sectionHeader: { flexDirection: 'row-reverse', marginBottom: 15 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#374151" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: { backgroundColor: "#fff", width: "48%", borderRadius: 16, padding: 16, marginBottom: 16, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, borderWidth: 1, borderColor: "#f3f4f6" },
  iconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center", marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937", marginBottom: 8, textAlign: "center" },
  cardDesc: { fontSize: 12, color: "#6b7280", textAlign: "center", marginBottom: 16, lineHeight: 18, height: 40 },
  cardButton: { backgroundColor: "#d97706", width: "100%", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  cardButtonText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
});