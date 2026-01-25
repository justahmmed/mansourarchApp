import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, PhoneAuthProvider, signInWithCredential, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { auth, db } from '../../firebaseConfig'; 

export default function OTPScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // استقبال كل البيانات بما فيها الباسورد
  const { verificationId, name, phone, city, password } = params;

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (code.length !== 6) {
      Alert.alert("تنبيه", "الكود لازم يكون 6 أرقام");
      return;
    }

    setLoading(true);

    try {
      // 1. التحقق من أن الكود صحيح (إثبات ملكية الرقم)
      const credential = PhoneAuthProvider.credential(
        verificationId as string,
        code
      );
      
      // نسجل دخول مؤقت عشان نتأكد
      const tempUserCredential = await signInWithCredential(auth, credential);
      
      // لو وصلنا هنا يبقى الكود صح والرقم بتاعه ✅
      // دلوقتي هنمسح المستخدم المؤقت ده عشان نعمل واحد جديد نضيف بالباسورد
      if (tempUserCredential.user) {
        await tempUserCredential.user.delete();
      }

      // 2. إنشاء الحساب الأساسي (رقم + باسورد)
      // بنعمل إيميل وهمي للسيستم
      const fakeEmail = `${phone}@mansour.app`;
      const finalUserCredential = await createUserWithEmailAndPassword(auth, fakeEmail, password as string);
      const user = finalUserCredential.user;

      // 3. تحديث البروفايل وحفظ البيانات
      await updateProfile(user, { displayName: name as string });
      
      await setDoc(doc(db, "users", user.uid), {
        name, 
        phone, 
        city,
        createdAt: new Date(),
        avatarColor: '#d97706',
        avatarIcon: 'person'
      });

      setLoading(false);
      
      // نجاح وبدء التطبيق
      Alert.alert("مبروك 🎉", "تم تفعيل حسابك بنجاح! يمكنك الآن الدخول برقمك وكلمة المرور.", [
        { text: "ابـدأ الآن", onPress: () => router.replace('/(tabs)') }
      ]);

    } catch (error: any) {
      setLoading(false);
      console.log(error);

      if (error.code === 'auth/email-already-in-use') {
         Alert.alert("عفواً", "هذا الرقم مسجل بالفعل، يرجى تسجيل الدخول");
         router.replace('/(auth)/login');
      } else {
         Alert.alert("خطأ", "كود التحقق غير صحيح أو انتهت صلاحيته");
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.content}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>تأكيد الرقم 📱</Text>
          <Text style={styles.subtitle}>أدخل الكود الذي وصلك على {phone}</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} placeholder="- - - - - -" placeholderTextColor="#ccc" keyboardType="number-pad" maxLength={6} value={code} onChangeText={setCode} textAlign="center" />
          </View>
          <TouchableOpacity style={styles.btn} onPress={handleVerify} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>تأكيد وإنشاء الحساب 🚀</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingTop: 40, flex: 1 },
  backBtn: { alignSelf: 'flex-end', padding: 5, marginBottom: 20 },
  title: { fontSize: 24, fontFamily: 'Craft', color: '#d97706', textAlign: 'center', marginBottom: 10 },
  subtitle: { fontSize: 14, fontFamily: 'Craft', color: '#666', textAlign: 'center', marginBottom: 30 },
  inputContainer: { marginVertical: 20 },
  input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#ddd', borderRadius: 15, padding: 15, fontSize: 24, fontFamily: 'Craft', letterSpacing: 10, color: '#333' },
  btn: { backgroundColor: '#d97706', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' }
});