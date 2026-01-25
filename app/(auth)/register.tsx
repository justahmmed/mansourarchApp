import { Ionicons } from '@expo/vector-icons';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { useRouter } from 'expo-router';
import { PhoneAuthProvider } from 'firebase/auth';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { auth, firebaseConfig } from '../../firebaseConfig'; // تأكد إن المسار صح

export default function RegisterScreen() {
  const router = useRouter();
  
  // 1. تعريف الـ Ref
  const recaptchaVerifier = useRef(null);
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [showCityModal, setShowCityModal] = useState(false);
  const cities = ["القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الشرقية", "المنوفية", "القليوبية", "البحيرة", "الغربية", "بور سعيد", "دمياط", "الإسماعيلية", "السويس", "كفر الشيخ", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادى الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"];

  const handleSendOTP = async () => {
    // التحقق من البيانات
    if (!name || !phone || !city || !password) {
      Alert.alert("تنبيه", "من فضلك أكمل جميع البيانات");
      return;
    }
    if (phone.length !== 11 || !phone.startsWith('01')) {
      Alert.alert("تنبيه", "رقم الموبايل غير صحيح");
      return;
    }
    if (password.length < 6) {
      Alert.alert("تنبيه", "كلمة المرور يجب أن تكون 6 خانات على الأقل");
      return;
    }

    setLoading(true);

    try {
      const formattedPhone = `+20${phone.substring(1)}`;
      const provider = new PhoneAuthProvider(auth);
      
      // 2. إرسال الكود (تم حل مشكلة الـ null هنا بإضافة as any)
      const verificationId = await provider.verifyPhoneNumber(
        formattedPhone,
        recaptchaVerifier.current as any 
      );

      setLoading(false);

      // الانتقال لصفحة التأكيد
      router.push({
        pathname: '/(auth)/otp',
        params: { 
          verificationId, 
          name, 
          phone, 
          city,
          password 
        }
      });

    } catch (error: any) {
      setLoading(false);
      console.log(error);
      Alert.alert("خطأ", "فشل إرسال الكود، تأكد من الإنترنت وحاول مرة أخرى");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* المكون المسؤول عن التحقق (مخفي) */}
          <FirebaseRecaptchaVerifierModal
            ref={recaptchaVerifier}
            firebaseConfig={firebaseConfig}
            attemptInvisibleVerification={true}
          />

          <View style={styles.header}>
            <Text style={styles.title}>إنشاء حساب جديد 👋</Text>
            <Text style={styles.subtitle}>سجل بياناتك مرة واحدة وارتاح</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>الاسم بالكامل</Text>
            <TextInput style={styles.input} placeholder="الاسم" placeholderTextColor="#999" value={name} onChangeText={setName} textAlign="right" />

            <Text style={styles.label}>رقم الموبايل</Text>
            <TextInput style={styles.input} placeholder="01xxxxxxxxx" placeholderTextColor="#999" keyboardType="phone-pad" maxLength={11} value={phone} onChangeText={setPhone} textAlign="right" />

            <Text style={styles.label}>المحافظة</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowCityModal(true)}>
              <Text style={[styles.inputText, !city && { color: '#999' }]}>
                {city || "اختر المحافظة"}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" style={{position: 'absolute', left: 15}} />
            </TouchableOpacity>

            <Text style={styles.label}>كلمة المرور (للدخول لاحقاً)</Text>
            <View style={styles.passwordContainer}>
                <TextInput
                style={[styles.input, {borderWidth: 0, marginBottom: 0, flex: 1}]}
                placeholder="******"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                textAlign="right"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{paddingLeft: 10}}>
                    <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#666" />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleSendOTP} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>إرسال كود التحقق 📩</Text>}
            </TouchableOpacity>
            
            <TouchableOpacity style={{marginTop: 20, alignItems: 'center'}} onPress={() => router.push('/(auth)/login')}>
                <Text style={{fontFamily: 'Craft', color: '#666'}}>لديك حساب بالفعل؟ <Text style={{color: '#d97706', fontWeight: 'bold'}}>سجل دخول</Text></Text>
            </TouchableOpacity>
          </View>

          <Modal visible={showCityModal} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>اختر المحافظة</Text>
                <ScrollView>
                  {cities.map((item, index) => (
                    <TouchableOpacity key={index} style={styles.cityItem} onPress={() => { setCity(item); setShowCityModal(false); }}>
                      <Text style={styles.cityText}>{item}</Text>
                      {city === item && <Ionicons name="checkmark" size={20} color="#d97706" />}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setShowCityModal(false)}>
                  <Text style={{color: '#fff', fontFamily: 'Craft'}}>إغلاق</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 20, paddingBottom: 50 },
  header: { marginTop: 40, marginBottom: 30, alignItems: 'center' },
  title: { fontSize: 24, fontFamily: 'Craft', color: '#d97706', marginBottom: 10 },
  subtitle: { fontSize: 14, fontFamily: 'Craft', color: '#666' },
  form: { width: '100%' },
  label: { fontSize: 14, fontFamily: 'Craft', color: '#333', marginBottom: 8, textAlign: 'right', marginTop: 15 },
  input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 15, fontSize: 16, fontFamily: 'Craft', color: '#333', textAlign: 'right', justifyContent: 'center' },
  inputText: { fontSize: 16, fontFamily: 'Craft', color: '#333', textAlign: 'right' },
  passwordContainer: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 12, paddingHorizontal: 15 },
  btn: { backgroundColor: '#d97706', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 15, marginTop: 40 },
  btnText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '60%' },
  modalTitle: { fontSize: 18, fontFamily: 'Craft', textAlign: 'center', marginBottom: 15 },
  cityItem: { flexDirection: 'row-reverse', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  cityText: { fontSize: 16, fontFamily: 'Craft', color: '#333' },
  closeBtn: { backgroundColor: '#333', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 }
});