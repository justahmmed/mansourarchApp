import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import auth from '@react-native-firebase/auth';
import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator, Alert, SafeAreaView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform, StatusBar, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  
  // مراحل الصفحة: 1. طلب رقم 2. كود OTP 3. باسورد جديد
  const [step, setStep] = useState(1); 
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmResult, setConfirmResult] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // ⏱️ العداد
  useEffect(() => {
    let interval: any;
    if (step === 2 && timeLeft > 0) {
        interval = setInterval(() => setTimeLeft((p) => p - 1), 1000);
    } else if (timeLeft === 0) {
        setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timeLeft]);

  // 1. إرسال الكود
  const sendCode = async () => {
    if (phone.length < 10) { Alert.alert("تنبيه", "رقم الموبايل غير صحيح"); return; }
    
    setLoading(true);
    try {
        const formattedPhone = phone.startsWith('+20') ? phone : `+20${phone.startsWith('0') ? phone.slice(1) : phone}`;
        const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
        setConfirmResult(confirmation);
        setStep(2); 
        
        // إعادة ضبط العداد
        setTimeLeft(30);
        setCanResend(false);
        
        Alert.alert("تم الإرسال", "وصلك كود التحقق 💬");
    } catch (err: unknown) {
        console.log(err);
        Alert.alert("خطأ", "فشل إرسال الكود، تأكد من الرقم والإنترنت");
    } finally { setLoading(false); }
  };

  // 2. تأكيد الكود
  const verifyCode = async () => {
    if (code.length !== 6) { Alert.alert("تنبيه", "الكود 6 أرقام"); return; }
    setLoading(true);
    try {
        const credential = auth.PhoneAuthProvider.credential(confirmResult.verificationId, code);
        // تسجيل دخول مؤقت عشان نقدر نغير الباسورد
        await auth().signInWithCredential(credential);
        setStep(3); 
    } catch {
        Alert.alert("خطأ", "الكود غير صحيح");
    } finally { setLoading(false); }
  };

  // 3. حفظ كلمة المرور الجديدة
  const saveNewPassword = async () => {
    if (newPassword.length < 6) { Alert.alert("تنبيه", "كلمة المرور قصيرة جداً (6 أحرف على الأقل)"); return; }
    setLoading(true);
    try {
        const user = auth().currentUser;
        if (user) {
            // تحديث الباسورد
            await user.updatePassword(newPassword);
            
            // تحديث الإيميل الوهمي لضمان توافقه مع الرقم
            const cleanPhone = phone.replace(/\s/g, '').replace(/-/g, '').replace('+20', '0');
            if (cleanPhone.startsWith('+20')) { /* handle if needed */ }
            // تنظيف الرقم ليكون 01xxxxxxxxx
            const finalPhone = cleanPhone.startsWith('0') ? cleanPhone : '0' + cleanPhone; 
            
            const fakeEmail = `${finalPhone}@mansourapp.com`;
            try { await user.updateEmail(fakeEmail); } catch {} 
            
            Alert.alert("تم بنجاح 🎉", "تم تغيير كلمة المرور، سجل دخول دلوقتي 🚀", [
                { text: "دخول", onPress: () => router.replace('/(auth)/login') }
            ]);
        }
    } catch {
        Alert.alert("خطأ", "حدث خطأ أثناء حفظ كلمة المرور");
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-forward" size={24} color="#D4AF37" />
                </TouchableOpacity>
                <View style={styles.iconCircle}>
                    <MaterialCommunityIcons name="lock-reset" size={50} color="#D4AF37" />
                </View>
                <Text style={styles.title}>استعادة كلمة المرور</Text>
            </View>

            {/* Step 1: Input Phone */}
            {step === 1 && (
                <View style={styles.form}>
                    <Text style={styles.desc}>اكتب رقم موبايلك عشان نبعتلك كود تغيير الباسورد</Text>
                    
                    <View style={styles.inputWrapper}>
                        <Ionicons name="call-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput 
                            style={styles.input} 
                            placeholder="01xxxxxxxxx" 
                            placeholderTextColor="#666"
                            value={phone} 
                            onChangeText={setPhone} 
                            keyboardType="phone-pad" 
                        />
                    </View>
                    
                    <TouchableOpacity style={styles.btn} onPress={sendCode} disabled={loading}>
                        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>إرسال الكود 📲</Text>}
                    </TouchableOpacity>
                </View>
            )}

            {/* Step 2: Verify Code */}
            {step === 2 && (
                <View style={styles.form}>
                    <Text style={styles.desc}>تم الإرسال إلى {phone}</Text>
                    
                    <View style={styles.inputWrapper}>
                        <MaterialCommunityIcons name="message-lock-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput 
                            style={[styles.input, {letterSpacing: 5, fontSize: 20, textAlign: 'center'}]} 
                            placeholder="------" 
                            placeholderTextColor="#666"
                            value={code} 
                            onChangeText={setCode} 
                            keyboardType="number-pad" 
                            maxLength={6} 
                        />
                    </View>

                    <TouchableOpacity style={styles.btn} onPress={verifyCode} disabled={loading}>
                        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>تحقق ✅</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.resendBtn, { opacity: canResend ? 1 : 0.5 }]} 
                        onPress={sendCode} 
                        disabled={!canResend || loading}
                    >
                        <Text style={styles.resendText}>
                            {canResend ? "إعادة إرسال الكود" : `إعادة الإرسال بعد ${timeLeft} ثانية`}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Step 3: New Password */}
            {step === 3 && (
                <View style={styles.form}>
                    <Text style={styles.desc}>اكتب كلمة المرور الجديدة</Text>
                    
                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput 
                            style={styles.input} 
                            placeholder="********" 
                            placeholderTextColor="#666"
                            value={newPassword} 
                            onChangeText={setNewPassword} 
                            secureTextEntry={!showPassword} 
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.btn} onPress={saveNewPassword} disabled={loading}>
                        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>حفظ وتغيير 💾</Text>}
                    </TouchableOpacity>
                </View>
            )}

        </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  
  header: { alignItems: 'center', marginBottom: 40 },
  backBtn: { position: 'absolute', top: 0, right: 0, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.3)' },
  title: { fontSize: 24, fontFamily: 'Craft', color: '#fff', fontWeight: 'bold' },
  
  form: { gap: 20 },
  desc: { fontFamily: 'Craft', color: '#888', textAlign: 'center', marginBottom: 10, fontSize: 14 },
  
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 60,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 16, textAlign: 'right', fontFamily: 'Craft' },
  
  btn: {
    backgroundColor: '#D4AF37',
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  btnText: { color: '#000', fontFamily: 'Craft', fontSize: 18, fontWeight: 'bold' },
  
  resendBtn: { marginTop: 15, alignSelf: 'center' },
  resendText: { color: '#D4AF37', fontFamily: 'Craft', fontSize: 14, textDecorationLine: 'underline' }
});