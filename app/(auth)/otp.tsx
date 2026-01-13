import { Ionicons } from "@expo/vector-icons";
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

// استدعاءات الفايربيس
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

// الباسورد السري الموحد
const SECRET_PASS_SUFFIX = "MansourArch#2025"; 

export default function OtpScreen() {
  const router = useRouter();
  const { mode, phoneNumber, name, governorate } = useLocalSearchParams();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<Array<any>>([]);

  // العداد التنازلي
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

  // التعامل مع الخانات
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

    // الكود الثابت للتجربة
    if (code === '123456') {
        try {
            const rawPhone = phoneNumber?.toString().replace("+20", "") || ""; 
            const fakeEmail = `${rawPhone}@mansour-arch.com`;
            const secretPassword = `${rawPhone}${SECRET_PASS_SUFFIX}`;

            if (mode === "register") {
                // إنشاء حساب جديد
                const userCredential = await createUserWithEmailAndPassword(auth, fakeEmail, secretPassword);
                const user = userCredential.user;

                await updateProfile(user, { displayName: name?.toString() });

                await setDoc(doc(db, "users", user.uid), {
                    name: name,
                    phoneNumber: phoneNumber,
                    governorate: governorate,
                    role: "user",
                    createdAt: Timestamp.now(),
                });
                
                // وقف التحميل قبل التوجيه
                setLoading(false);
                
                // التوجيه الصريح للتابس
                router.replace("/(tabs)"); 

            } else {
                // تسجيل دخول
                await signInWithEmailAndPassword(auth, fakeEmail, secretPassword);
                
                setLoading(false);
                // التوجيه الصريح للتابس
                router.replace("/(tabs)");
            }

        } catch (error: any) {
            setLoading(false);
            console.error(error);
            
            let msg = error.message;
            if(error.code === 'auth/wrong-password') msg = "حدث خطأ في النظام (تأكد من البيانات)";
            if(error.code === 'auth/email-already-in-use') msg = "هذا الحساب موجود بالفعل، حاول تسجيل الدخول";
            if(error.code === 'auth/user-not-found') msg = "هذا الحساب غير موجود";
            if(error.code === 'auth/invalid-credential') msg = "بيانات الاعتماد غير صالحة";
            
            Alert.alert("خطأ", msg);
        }
    } else {
        setLoading(false);
        Alert.alert("خطأ", "كود التحقق غير صحيح (جرب 123456)");
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert("تم", "تم إرسال كود جديد (123456)");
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
                <Ionicons name="arrow-forward" size={24} color="#333" />
                <Text style={styles.backText}>رجوع</Text>
            </TouchableOpacity>
        </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <View style={styles.content}>
            
          <Text style={styles.title}>تأكيد الرقم</Text>
          <Text style={styles.subtitle}>
             تم إرسال رمز التحقق إلى الرقم {"\n"}
             <Text style={{color: '#d97706'}}>{phoneNumber}</Text>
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
                selectTextOnFocus
                // cursorColor مش مدعومة في كل نسخ الويب فممكن نشيلها لو عملت مشاكل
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
  header: { padding: 20, alignItems: 'flex-end', marginTop: 10 },
  backButton: { flexDirection: 'row-reverse', alignItems: 'center', padding: 5 },
  backText: { fontSize: 16, color: '#333', fontFamily: 'Craft', marginRight: 5 },
  content: { flex: 1, justifyContent: 'center', padding: 24, marginTop: -80 },
  title: { fontSize: 28, color: '#333', marginBottom: 10, textAlign: 'center', fontFamily: 'Craft' },
  subtitle: { fontSize: 16, color: '#888', marginBottom: 40, textAlign: 'center', fontFamily: 'Craft', lineHeight: 24 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40, direction: 'ltr' },
  otpInput: { width: 45, height: 60, backgroundColor: '#F9F9F9', borderRadius: 12, borderWidth: 1, borderColor: '#eee', fontSize: 24, color: '#333', textAlign: 'center', fontFamily: 'Craft' },
  otpInputFilled: { borderColor: '#d97706', backgroundColor: '#FFF7ED' },
  button: { width: '100%', height: 55, backgroundColor: '#d97706', borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: "#d97706", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#fff', fontSize: 18, fontFamily: 'Craft' },
  resendContainer: { marginTop: 25, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center' },
  resendText: { color: '#666', fontSize: 14, fontFamily: 'Craft' },
  resendLink: { color: '#d97706', fontSize: 14, fontFamily: 'Craft' },
  disabledLink: { color: '#aaa' }
});