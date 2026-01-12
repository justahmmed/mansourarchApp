import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الشرقية", "المنوفية", 
  "القليوبية", "البحيرة", "الغربية", "بور سعيد", "دمياط", "الإسماعيلية", 
  "السويس", "كفر الشيخ", "الفيوم", "بني سويف", "المنيا", "أسيوط", 
  "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", 
  "مطروح", "شمال سيناء", "جنوب سيناء"
];

export default function RegisterScreen() {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [selectedGov, setSelectedGov] = useState(""); 
  const [modalVisible, setModalVisible] = useState(false);

  const handleRegister = () => {
    // 1. التحقق من صحة البيانات
    if (name.length < 3) {
        Alert.alert("تنبيه", "الاسم قصير جداً");
        return;
    }
    if (!selectedGov) {
        Alert.alert("تنبيه", "من فضلك اختر المحافظة");
        return;
    }
    if (phone.length < 10) {
        Alert.alert("تنبيه", "رقم الهاتف غير صحيح");
        return;
    }
    if (password !== confirmPassword) {
        Alert.alert("خطأ", "كلمة المرور غير متطابقة");
        return;
    }
    
    // تظبيط شكل الرقم (+20)
    const formattedPhone = phone.startsWith("+") 
      ? phone 
      : `+20${phone.startsWith("0") ? phone.slice(1) : phone}`;

    // 2. التوجيه لصفحة الـ OTP مع نقل البيانات (الاسم والمحافظة)
    router.push({ 
        pathname: "/(auth)/otp", 
        params: { 
            phoneNumber: formattedPhone,
            name: name,          // بعتنا الاسم
            governorate: selectedGov // بعتنا المحافظة
        } 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Text style={styles.brandName}>المنصور للمعمار 🏗️</Text>
          <Text style={styles.title}>حساب جديد</Text>
          <Text style={styles.subtitle}>املأ البيانات لإنشاء حساب جديد</Text>
        </View>

        <View style={styles.form}>
          
          <Text style={styles.label}>الاسم بالكامل</Text>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="مثال: منصور أحمد"
              placeholderTextColor="#9ca3af"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          </View>

          <Text style={styles.label}>رقم الهاتف</Text>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="01xxxxxxxxx"
              placeholderTextColor="#9ca3af"
              style={[styles.input, { textAlign: 'right' }]}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <Text style={styles.prefix}>+20</Text>
          </View>

          <Text style={styles.label}>المحافظة / المنطقة</Text>
          <TouchableOpacity 
            style={styles.inputContainer} 
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="chevron-down" size={20} color="#6b7280" style={{ marginLeft: 15 }} />
            <Text style={[styles.input, { lineHeight: 55, color: selectedGov ? "#1f2937" : "#9ca3af" }]}>
              {selectedGov || "اختر المحافظة"}
            </Text>
            <Ionicons name="location-outline" size={20} color="#6b7280" style={{ marginRight: 15 }} />
          </TouchableOpacity>

          <Text style={styles.label}>كلمة المرور</Text>
          <View style={styles.inputContainer}>
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#6b7280" />
            </TouchableOpacity>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="#9ca3af"
              secureTextEntry={!showPassword}
              style={[styles.input, { textAlign: 'right', paddingRight: 40 }]}
              value={password}
              onChangeText={setPassword}
            />
          </View>

           <Text style={styles.label}>تأكيد كلمة المرور</Text>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="#9ca3af"
              secureTextEntry={true}
              style={[styles.input, { textAlign: 'right' }]}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>إتمام التسجيل</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>لديك حساب بالفعل؟ </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.link}>تسجيل الدخول</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>اختر المحافظة</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={GOVERNORATES}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedGov(item);
                    setModalVisible(false);
                  }}
                >
                  <Text style={[
                      styles.modalItemText, 
                      selectedGov === item && { color: "#d97706", fontWeight: "bold" }
                  ]}>
                      {item}
                  </Text>
                  {selectedGov === item && <Ionicons name="checkmark" size={20} color="#d97706" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { padding: 24, paddingBottom: 50 },
  header: { alignItems: "center", marginBottom: 30, marginTop: 20 },
  brandName: { fontSize: 18, color: "#d97706", fontWeight: "bold", marginBottom: 10 },
  title: { fontSize: 26, fontWeight: "bold", color: "#111827", marginBottom: 5 },
  subtitle: { fontSize: 14, color: "#6b7280" },
  form: { width: "100%" },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 8, marginTop: 10, textAlign: "right" },
  inputContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#F9F9F9", borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB", height: 55 },
  input: { flex: 1, height: "100%", paddingHorizontal: 15, fontSize: 16, color: "#1f2937", textAlign: "right" },
  prefix: { paddingHorizontal: 15, color: "#6b7280", fontWeight: "bold", borderLeftWidth: 1, borderLeftColor: "#E5E7EB" },
  eyeIcon: { paddingHorizontal: 15 },
  button: { backgroundColor: "#d97706", height: 55, borderRadius: 12, justifyContent: "center", alignItems: "center", marginTop: 30, shadowColor: "#d97706", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 4 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  footer: { flexDirection: "row-reverse", justifyContent: "center", marginTop: 20 },
  footerText: { color: "#6b7280", fontSize: 15 },
  link: { color: "#d97706", fontWeight: "bold", fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "50%", padding: 20 },
  modalHeader: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 15, borderBottomWidth: 1, borderBottomColor: "#eee", paddingBottom: 10 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  modalItem: { flexDirection: "row-reverse", justifyContent: "space-between", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  modalItemText: { fontSize: 16, color: "#333", textAlign: "right" },
});