import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView, Platform, SafeAreaView,
  StyleSheet, Text, TextInput, TouchableOpacity,
  View
} from "react-native";
// استدعاءات البحث في الداتابيز
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";

export default function LoginScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleNextStep = async () => {
    // 1. التحقق من الرقم
    if (!phoneNumber || phoneNumber.length < 10) {
      Alert.alert("تنبيه", "يرجى كتابة رقم هاتف صحيح");
      return;
    }
    
    setLoading(true);

    try {
      // تظبيط شكل الرقم (+20)
      const formattedPhone = phoneNumber.startsWith("+") 
        ? phoneNumber 
        : `+20${phoneNumber.startsWith("0") ? phoneNumber.slice(1) : phoneNumber}`;

      // 2. البحث في الداتابيز: هل الرقم ده مسجل؟
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("phoneNumber", "==", formattedPhone));
      const querySnapshot = await getDocs(q);

      setLoading(false);

      if (!querySnapshot.empty) {
        // ✅ الحالة الأولى: العميل مسجل قبل كده
        // نوديه صفحة OTP عشان يعمل Login
        router.push({
            pathname: "/(auth)/otp",
            params: { 
                mode: "login", // بنعرف الـ OTP إن ده دخول
                phoneNumber: formattedPhone 
            }
        });
      } else {
        // 🆕 الحالة الثانية: العميل جديد
        // نوديه صفحة Register يكمل بياناته
        router.push({
            pathname: "/(auth)/register",
            params: { 
                phoneNumber: formattedPhone // بنبعت الرقم عشان مايكتبوش تاني
            }
        });
      }

    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", "حدث خطأ في الاتصال، حاول مرة أخرى");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          
          <View style={styles.header}>
            <Text style={styles.appName}>المنصور للمعمار 🏗️</Text>
            <Text style={styles.title}>أهلاً بك</Text>
            <Text style={styles.subtitle}>ادخل رقم هاتفك للمتابعة</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>رقم الموبايل</Text>
            <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="01xxxxxxxxx"
                  placeholderTextColor="#ccc"
                  keyboardType="phone-pad"
                  onChangeText={setPhoneNumber}
                  maxLength={11}
                />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleNextStep} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>متابعة</Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  keyboardView: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  appName: { fontSize: 20, color: '#d97706', marginBottom: 10, fontFamily: 'Craft' },
  title: { fontSize: 32, color: '#333', marginBottom: 8, fontFamily: 'Craft' },
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center', fontFamily: 'Craft' },
  form: { marginBottom: 30 },
  label: { fontSize: 14, color: '#333', marginBottom: 8, marginLeft: 4, textAlign: 'right', fontFamily: 'Craft' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', borderRadius: 12, borderWidth: 1, borderColor: '#eee', marginBottom: 20, height: 55 },
  input: { flex: 1, height: '100%', paddingHorizontal: 15, fontSize: 16, color: '#333', textAlign: 'right', fontFamily: 'Craft' },
  button: { width: '100%', height: 55, backgroundColor: '#d97706', borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: "#d97706", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#fff', fontSize: 18, fontFamily: 'Craft' },
});