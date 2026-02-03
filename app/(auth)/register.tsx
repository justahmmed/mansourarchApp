import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
  StatusBar, Modal, FlatList
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الشرقية", "المنوفية",
  "القليوبية", "البحيرة", "الغربية", "بور سعيد", "دمياط", "الإسماعيلية",
  "السويس", "كفر الشيخ", "الفيوم", "بني سويف", "المنيا", "أسيوط",
  "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد",
  "مطروح", "شمال سيناء", "جنوب سيناء"
];

export default function RegisterScreen() {
  const router = useRouter();
  
  // States
  const [step, setStep] = useState(1); // 1: بيانات، 2: OTP
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    governorate: '', 
  });
  
  // OTP States
  const [confirm, setConfirm] = useState<any>(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // --- دوال الـ OTP (كتابة وتنقل) ---
  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value !== '' && index < 5) inputRefs.current[index + 1]?.focus();
  };
  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // --- الخطوة 1: إرسال الكود ---
  const handleSendCode = async () => {
    if (!formData.name || !formData.password || !formData.phone || !formData.governorate) {
      Alert.alert('تنبيه', 'برجاء ملء جميع الحقول واختيار المحافظة');
      return;
    }
    if (formData.phone.length < 11) {
       Alert.alert('تنبيه', 'رقم الهاتف غير صحيح');
       return;
    }

    setIsLoading(true);
    try {
      // تنسيق الرقم (+20)
      let phoneNumber = formData.phone.trim();
      if (phoneNumber.startsWith('0')) phoneNumber = phoneNumber.slice(1);
      const formattedPhone = `+20${phoneNumber}`;

      // إرسال الـ SMS
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      setConfirm(confirmation);
      setStep(2); // الانتقال لشاشة الـ OTP
    } catch (error: any) {
      console.log(error);
      if (error.code === 'auth/invalid-phone-number') Alert.alert('خطأ', 'رقم الهاتف غير صحيح');
      else if (error.code === 'auth/too-many-requests') Alert.alert('تنبيه', 'حاولت مرات كثيرة، برجاء الانتظار قليلاً');
      else Alert.alert('خطأ', 'تأكد من الاتصال بالإنترنت ومفتاح الـ SHA');
    } finally {
      setIsLoading(false);
    }
  };

  // --- الخطوة 2: التحقق وإنشاء الحساب ---
  const handleVerifyAndRegister = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
        Alert.alert('تنبيه', 'أدخل الكود كاملاً (6 أرقام)');
        return;
    }

    setIsLoading(true);
    try {
        // 1. التأكد من الكود (ده هيعمل تسجيل دخول برقم الموبايل)
        await confirm.confirm(code);
        
        // 2. بما إننا اتأكدنا إن الرقم معاه، نخرج عشان نعمل الحساب بالإيميل الوهمي والباسورد
        // (عشان نحافظ على نظام تسجيل الدخول الموحد اللي عملناه)
        await auth().signOut();

        // 3. تجهيز الإيميل الوهمي
        let cleanPhone = formData.phone.replace(/\s/g, '').replace(/-/g, '');
        if (cleanPhone.startsWith('+20')) cleanPhone = cleanPhone.replace('+20', '0');
        if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone; // تأكيد إنه يبدأ بـ 0
        const fakeEmail = `${cleanPhone}@mansourapp.com`;

        // 4. إنشاء الحساب الدائم
        const userCredential = await auth().createUserWithEmailAndPassword(fakeEmail, formData.password);
        const user = userCredential.user;

        // 5. حفظ البيانات
        await user.updateProfile({ displayName: formData.name });
        await firestore().collection('users').doc(user.uid).set({
            name: formData.name,
            phone: cleanPhone,
            email: fakeEmail,
            governorate: formData.governorate,
            createdAt: firestore.FieldValue.serverTimestamp(),
            role: 'user',
            isPremium: false
        });

        // 6. مبروك!
        router.replace('/(tabs)');

    } catch (error: any) {
        console.log(error);
        if (error.code === 'auth/invalid-verification-code') Alert.alert('خطأ', 'الكود غير صحيح');
        else if (error.code === 'auth/email-already-in-use') Alert.alert('تنبيه', 'هذا الرقم مسجل بالفعل، سجل دخولك الآن');
        else Alert.alert('خطأ', 'حدث خطأ أثناء إنشاء الحساب');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.gradient}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1}}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
            
            {/* زر الرجوع */}
            <TouchableOpacity style={styles.backButton} onPress={() => step === 1 ? router.back() : setStep(1)}>
               <Ionicons name="arrow-forward" size={24} color="#D4AF37" />
            </TouchableOpacity>

            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons name={step === 1 ? "home-edit-outline" : "message-lock-outline"} size={50} color="#D4AF37" />
              </View>
              <Text style={styles.title}>{step === 1 ? "إنشاء حساب جديد" : "تأكيد رقم الموبايل"}</Text>
              <Text style={styles.subtitle}>
                {step === 1 ? "انضم لـ Mansour Arch وابدأ رحلة تشطيب شقتك" : `أرسلنا كود التحقق للرقم ${formData.phone}`}
              </Text>
            </View>

            {/* --- فورم البيانات (الخطوة 1) --- */}
            {step === 1 && (
                <View style={styles.form}>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="person-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput style={styles.input} placeholder="الاسم بالكامل" placeholderTextColor="#666" value={formData.name} onChangeText={(t) => setFormData({ ...formData, name: t })} />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Ionicons name="call-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput style={styles.input} placeholder="رقم الموبايل" placeholderTextColor="#666" keyboardType="phone-pad" value={formData.phone} onChangeText={(t) => setFormData({ ...formData, phone: t })} />
                    </View>

                    <TouchableOpacity style={styles.inputWrapper} onPress={() => setModalVisible(true)}>
                        <Ionicons name="location-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <Text style={[styles.input, { textAlignVertical: 'center', paddingTop: Platform.OS === 'ios' ? 0 : 4 }, !formData.governorate && { color: '#666' }]}>
                        {formData.governorate || "اختار المحافظة"}
                        </Text>
                        <Ionicons name="chevron-down" size={20} color="#666" />
                    </TouchableOpacity>

                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput style={styles.input} placeholder="كلمة المرور" placeholderTextColor="#666" secureTextEntry={!showPassword} value={formData.password} onChangeText={(t) => setFormData({ ...formData, password: t })} />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={[styles.registerButton, isLoading && styles.disabledButton]} onPress={handleSendCode} disabled={isLoading}>
                        {isLoading ? <ActivityIndicator color="#000" /> : <Text style={styles.registerButtonText}>إرسال كود التحقق</Text>}
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>لديك حساب بالفعل؟ </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                            <Text style={styles.loginLink}>تسجيل الدخول</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* --- فورم الـ OTP (الخطوة 2) --- */}
            {step === 2 && (
                <View style={styles.form}>
                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => { inputRefs.current[index] = ref; }}
                            style={[styles.otpInput, digit !== '' && styles.otpInputActive]}
                            maxLength={1}
                            keyboardType="number-pad"
                            value={digit}
                            onChangeText={(value) => handleOtpChange(value, index)}
                            onKeyPress={(e) => handleKeyPress(e, index)}
                            placeholder="-"
                            placeholderTextColor="#333"
                            selectionColor="#D4AF37"
                        />
                        ))}
                    </View>

                    <TouchableOpacity style={[styles.registerButton, isLoading && styles.disabledButton]} onPress={handleVerifyAndRegister} disabled={isLoading}>
                        {isLoading ? <ActivityIndicator color="#000" /> : <Text style={styles.registerButtonText}>تأكيد وإنشاء الحساب</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={{alignSelf: 'center', marginTop: 20}} onPress={() => setStep(1)}>
                        <Text style={{color: '#D4AF37', fontFamily: 'Craft'}}>تغيير الرقم أو البيانات</Text>
                    </TouchableOpacity>
                </View>
            )}

          </KeyboardAvoidingView>
        </ScrollView>
      </LinearGradient>

      {/* مودال اختيار المحافظة */}
      <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>اختر المحافظة</Text>
            <FlatList
              data={GOVERNORATES}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.modalItem} onPress={() => { setFormData({ ...formData, governorate: item }); setModalVisible(false); }}>
                  <Text style={[styles.modalItemText, formData.governorate === item && { color: '#D4AF37', fontWeight: 'bold' }]}>{item}</Text>
                  {formData.governorate === item && <Ionicons name="checkmark" size={20} color="#D4AF37" />}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeModalText}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  gradient: { flex: 1 },
  content: { flex: 1, padding: 24, paddingTop: 60 },
  backButton: { position: 'absolute', top: 50, right: 20, zIndex: 10, width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  header: { alignItems: 'center', marginBottom: 40, marginTop: 40 },
  iconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.3)' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginTop: 10, fontFamily: 'Craft' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 10, textAlign: 'center', fontFamily: 'Craft' },
  form: { gap: 15 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a1a', borderRadius: 15, paddingHorizontal: 15, height: 60, borderWidth: 1, borderColor: '#333' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 14, textAlign: 'right', fontFamily: 'Craft' },
  registerButton: { backgroundColor: '#D4AF37', height: 60, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: '#D4AF37', shadowOpacity: 0.3, elevation: 5 },
  disabledButton: { opacity: 0.7 },
  registerButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30, marginBottom: 40 },
  footerText: { color: '#888', fontFamily: 'Craft' },
  loginLink: { color: '#D4AF37', fontWeight: 'bold', fontFamily: 'Craft', textDecorationLine: 'underline' },
  
  // OTP Styles
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, direction: 'ltr' },
  otpInput: { width: 45, height: 60, backgroundColor: '#1a1a1a', borderRadius: 12, borderWidth: 1, borderColor: '#333', color: '#fff', fontSize: 22, fontWeight: 'bold', textAlign: 'center', fontFamily: 'Craft' },
  otpInputActive: { borderColor: '#D4AF37', backgroundColor: '#252525' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#1a1a1a', borderRadius: 20, padding: 20, maxHeight: '70%', borderWidth: 1, borderColor: '#D4AF37' },
  modalTitle: { color: '#D4AF37', fontSize: 20, fontFamily: 'Craft', textAlign: 'center', marginBottom: 20, fontWeight: 'bold' },
  modalItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#333', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalItemText: { color: '#fff', fontFamily: 'Craft', fontSize: 16 },
  closeModalBtn: { marginTop: 20, backgroundColor: '#333', padding: 15, borderRadius: 10, alignItems: 'center' },
  closeModalText: { color: '#fff', fontFamily: 'Craft' }
});