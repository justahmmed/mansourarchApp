import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";

import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";

// 👇 التعديل السحري هنا: ../../ بدل ../
// @ts-ignore
import { app, auth } from '../../firebaseConfig';

const UNIT_TYPES = ["شقة سكنية", "فيلا / دوبلكس", "محل تجاري", "مكتب إداري", "أخرى", "عيادة طبية", "شاليه ساحلي"];

export default function RequestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [serviceName, setServiceName] = useState("");
  const [unitType, setUnitType] = useState(UNIT_TYPES[0]);
  const [area, setArea] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (params.serviceName) {
      setServiceName(params.serviceName as string);
    } else {
      setServiceName("تصميم وتشطيب");
    }
  }, [params.serviceName]);


  const handleSubmit = async () => {
    if (!area || !location) {
      Alert.alert("تنبيه", "من فضلك أكمل بيانات المساحة والموقع");
      return;
    }

    setLoading(true);

    try {
      const user = auth.currentUser;
      
      if (!user) {
        Alert.alert("خطأ", "يجب تسجيل الدخول لإرسال طلب");
        setLoading(false);
        return;
      }

      const db = getFirestore(app);

      const requestData = {
        userId: user.uid,
        userName: user.displayName || "مستخدم",
        phone: user.phoneNumber || "غير مسجل",
        service: serviceName,
        projectType: unitType,
        area: area,
        location: location,
        notes: notes,
        status: 'pending',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, "requests"), requestData);

      setLoading(false);

      Alert.alert(
        "تم الإرسال بنجاح ✅", 
        "تم استلام طلبك وسيقوم أحد مهندسينا بالتواصل معك قريباً على رقم هاتفك المسجل.",
        [
          { text: "تم", onPress: () => router.replace("/(tabs)") }
        ]
      );

    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", "حدث مشكلة أثناء الإرسال: " + error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>طلب خدمة جديدة</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          
          <Text style={styles.label}>الخدمة المطلوبة</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>{serviceName}</Text>
            <Ionicons name="construct-outline" size={20} color="#d97706" />
          </View>

          <Text style={styles.label}>نوع الوحدة</Text>
          <View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 0 }}
              style={{ transform: [{ scaleX: -1 }] }} 
            >
              {UNIT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.chip,
                    unitType === type && styles.activeChip,
                    { transform: [{ scaleX: -1 }] } 
                  ]}
                  onPress={() => setUnitType(type)}
                >
                  <Text style={[
                    styles.chipText,
                    unitType === type && styles.activeChipText
                  ]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <Text style={styles.label}>المساحة التقريبية (م²)</Text>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="مثال: 150"
              placeholderTextColor="#999"
              style={styles.input}
              keyboardType="numeric"
              value={area}
              onChangeText={setArea}
            />
          </View>

          <Text style={styles.label}>موقع المشروع (المدينة / الحي)</Text>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="مثال: القاهرة الجديدة - التجمع الخامس"
              placeholderTextColor="#999"
              style={styles.input}
              value={location}
              onChangeText={setLocation}
            />
            <Ionicons name="location-outline" size={20} color="#666" style={{marginLeft: 10}} />
          </View>

          <Text style={styles.label}>تفاصيل إضافية (اختياري)</Text>
          <TextInput
            placeholder="اكتب أي تفاصيل مهمة عايز توضحها للمهندس..."
            placeholderTextColor="#999"
            style={[styles.input, styles.textArea]}
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.submitBtnText}>إرسال الطلب 🚀</Text>
            )}
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#1f2937" },
  backBtn: { padding: 5, backgroundColor: '#eee', borderRadius: 8 },
  form: { flex: 1 },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 10, marginTop: 15, textAlign: "right" },
  readOnlyInput: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#FFF7ED', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#FED7AA' },
  readOnlyText: { flex: 1, textAlign: 'right', color: '#d97706', fontWeight: 'bold', fontSize: 16, marginRight: 10 },
  chip: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#e5e7eb', marginLeft: 10, borderWidth: 1, borderColor: 'transparent' },
  activeChip: { backgroundColor: '#d97706', borderColor: '#d97706' },
  chipText: { color: '#374151', fontSize: 14 },
  activeChipText: { color: '#fff', fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 15 },
  input: { flex: 1, paddingVertical: 15, textAlign: 'right', fontSize: 16, color: '#333' },
  textArea: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', height: 120, padding: 15 },
  submitBtn: { backgroundColor: "#d97706", padding: 18, borderRadius: 12, alignItems: "center", marginTop: 40, marginBottom: 20, shadowColor: "#d97706", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, elevation: 4 },
  submitBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});