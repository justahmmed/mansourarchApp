import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView, Platform,
  SafeAreaView,
  StyleSheet, Text, TextInput, TouchableOpacity,
  View
} from "react-native";

import { signInAnonymously } from "firebase/auth";
// 👇 استدعاء الدوال عشان نحفظ البيانات
import { doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
// @ts-ignore
import { app, auth } from '../../firebaseConfig'; // تأكد إن app معمول له export في ملف config

export default function OtpScreen() {
  const router = useRouter();
  // 👇 بنستلم الاسم والمحافظة هنا
  const { verificationId, phoneNumber, name, governorate } = useLocalSearchParams();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<Array<any>>([]);

  useEffect(() => {
    let interval: any;
    if (timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timeLeft]);

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    if (!text && index > 0) {
        inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      Alert.alert("تنبيه", "من فضلك أدخل الكود كاملاً (6 أرقام)");
      return;
    }
    setLoading(true);

    try {
      // 1. محاكاة التحقق من الكود
      if (code === '123456') {
          
          // 2. تسجيل دخول (محاكاة)
          const userCredential = await signInAnonymously(auth);
          const uid = userCredential.user.uid;

          // 3. 👇 حفظ بيانات المستخدم في Firestore لو جاي من صفحة التسجيل
          if (name) {
             const db = getFirestore(app);
             await setDoc(doc(db, "users", uid), {
               name: name,                // الاسم اللي كتبه
               phoneNumber: phoneNumber,  // الرقم
               governorate: governorate,  // المحافظة
               role: 'user',
               createdAt: serverTimestamp(),
             });
             console.log("تم حفظ بيانات المستخدم بنجاح ✅");
          }

          setLoading(false);
          // 4. الانتقال للرئيسية
          router.replace('/(tabs)');
      } else {
          await new Promise(resolve => setTimeout(resolve, 500));
          throw new Error("الكود غير صحيح، جرب 123456");
      }

    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", error.message);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert("نجاح", "تم إرسال كود جديد!");
      setTimeLeft(30);
      setCanResend(false);
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backArrow}>←</Text>
                <Text style={styles.backText}>رجوع</Text>
            </TouchableOpacity>
        </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <View style={styles.content}>
            
          <Text style={styles.title}>تأكيد الرقم</Text>
          <Text style={styles.subtitle}>
            {phoneNumber ? `تم إرسال رمز التحقق إلى ${phoneNumber}` : 'تم إرسال رمز التحقق إلى رقمك'}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref: any) => (inputRefs.current[index] = ref)}
                style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
                keyboardType="number-pad"
                maxLength={1}
                onChangeText={(text) => handleOtpChange(text, index)}
                value={digit}
                autoFocus={index === 0}
              />
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={handleVerify} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>تأكيد ودخول</Text>}
          </TouchableOpacity>
          
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>لم تستلم الرمز؟ </Text>
            <TouchableOpacity onPress={handleResend} disabled={!canResend}>
              <Text style={[styles.resendLink, !canResend && styles.disabledLink]}>
                {canResend ? "إعادة الإرسال" : `إعادة الإرسال (${formatTime(timeLeft)})`}
              </Text>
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
  header: { padding: 20, alignItems: 'flex-end' },
  backButton: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  backArrow: { fontSize: 24, color: '#333', marginRight: 5, fontWeight: 'bold' },
  backText: { fontSize: 18, color: '#333', fontWeight: 'bold' },
  content: { flex: 1, justifyContent: 'center', padding: 24, marginTop: -50 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#888', marginBottom: 40, textAlign: 'center' },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40 },
  otpInput: { width: 45, height: 60, backgroundColor: '#F9F9F9', borderRadius: 12, borderWidth: 1, borderColor: '#eee', fontSize: 24, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  otpInputFilled: { borderColor: '#FF6B00', backgroundColor: '#FFF0E6' },
  button: { width: '100%', height: 55, backgroundColor: '#FF6B00', borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: "#FF6B00", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  resendContainer: { marginTop: 25, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  resendText: { color: '#666', fontSize: 15 },
  resendLink: { color: '#FF6B00', fontWeight: 'bold', fontSize: 15 },
  disabledLink: { color: '#aaa' }
});