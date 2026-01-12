import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView, Platform, SafeAreaView,
  StyleSheet, Text, TextInput, TouchableOpacity,
  View
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    // 1. التحقق من صحة الرقم
    if (!phoneNumber || phoneNumber.length < 10) {
      Alert.alert("تنبيه", "يرجى كتابة رقم هاتف صحيح");
      return;
    }
    
    // تظبيط شكل الرقم
    const formattedPhone = phoneNumber.startsWith("+") 
      ? phoneNumber 
      : `+20${phoneNumber.startsWith("0") ? phoneNumber.slice(1) : phoneNumber}`;

    setLoading(true);

    try {
      // 2. 👇 التعديل هنا: محاكاة الإرسال عشان نتفادى إيرور المكتبة الناقصة
      // بنستنى ثانية كأننا بنكلم السيرفر
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setLoading(false);
      
      // 3. التوجيه لصفحة الـ OTP مع الرقم
      // بنبعت verificationId وهمي عشان الصفحة التانية تفهم إننا في وضع التيست
      router.push({
        pathname: "/(auth)/otp",
        params: { 
          verificationId: 'simulation', 
          phoneNumber: formattedPhone 
        }
      });

    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", error.message);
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
            <Text style={styles.title}>تسجيل الدخول</Text>
            <Text style={styles.subtitle}>أهلاً بك، تابع أعمالك الآن</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>رقم الموبايل</Text>
            <TextInput
              style={styles.input}
              placeholder="01xxxxxxxxx"
              placeholderTextColor="#ccc"
              keyboardType="phone-pad"
              onChangeText={setPhoneNumber}
            />

            <TouchableOpacity style={styles.button} onPress={handleSendOTP} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>إرسال كود التحقق</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>ليس لديك حساب؟ </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.linkText}>إنشاء حساب جديد</Text>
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
  appName: { fontSize: 20, fontWeight: 'bold', color: '#d97706', marginBottom: 10, letterSpacing: 1 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center' },
  form: { marginBottom: 30 },
  label: { fontSize: 14, color: '#333', fontWeight: '600', marginBottom: 8, marginLeft: 4, textAlign: 'right' },
  input: { width: '100%', height: 55, backgroundColor: '#F9F9F9', borderRadius: 12, paddingHorizontal: 15, fontSize: 16, color: '#333', marginBottom: 20, borderWidth: 1, borderColor: '#eee', textAlign: 'right' },
  button: { width: '100%', height: 55, backgroundColor: '#d97706', borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: "#d97706", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  footer: { flexDirection: 'row-reverse', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#666', fontSize: 15 },
  linkText: { color: '#d97706', fontSize: 15, fontWeight: 'bold' }
});