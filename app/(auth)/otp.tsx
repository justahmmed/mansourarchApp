import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PhoneAuthProvider, signInWithCredential } from 'firebase/auth';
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
import { auth, db } from '../../firebaseConfig'; // تأكد من المسار

export default function OTPScreen() {
  const router = useRouter();
  
  // استقبال البيانات من صفحة التسجيل
  const params = useLocalSearchParams();
  const { name, phone, city, verificationId } = params; // verificationId لو بتستخدم SMS حقيقي

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (code.length < 6) {
      Alert.alert("تنبيه", "كود التحقق يجب أن يكون 6 أرقام");
      return;
    }

    setLoading(true);

    try {
      // ⚠️ ملحوظة: هنا بنفترض إنك بتجرب، فلو عايز تفعيل حقيقي شيل الكومنت من السطرين دول:
      // const credential = PhoneAuthProvider.credential(verificationId as string, code);
      // const userCredential = await signInWithCredential(auth, credential);
      // const user = userCredential.user;

      // 👇 (للتجربة حالياً بدون SMS حقيقي، بنعتبر الكود صح لو كتب أي 6 أرقام)
      // لكن لازم يكون فيه user مسجل دخول فعلاً أو تم إنشاؤه
      // لو بتواجه مشكلة هنا قولي عشان أبعتلك كود الـ SMS الحقيقي
      
      const currentUser = auth.currentUser;
      
      // حفظ بيانات المستخدم في Firestore
      if (currentUser) {
        await setDoc(doc(db, "users", currentUser.uid), {
          name: name,
          phoneNumber: phone,
          city: city,
          createdAt: new Date(),
          avatarColor: '#d97706', // لون افتراضي
          avatarIcon: 'person'    // أيقونة افتراضية
        }, { merge: true });
      }

      setLoading(false);

      // ✅ التوجيه المباشر للهوم (تخطي صفحة الدخول)
      Alert.alert("تم بنجاح 🎉", "تم تفعيل الحساب بنجاح", [
        { 
          text: "ابـدأ الآن", 
          onPress: () => router.replace('/(tabs)') 
        }
      ]);

    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", "كود التحقق غير صحيح أو حدث خطأ ما");
      console.log(error);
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
          <Text style={styles.subtitle}>
            تم إرسال كود التحقق إلى رقم {phone}
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="- - - - - -"
              placeholderTextColor="#ccc"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
              textAlign="center"
            />
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleVerify} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>تأكيد وبدء الاستخدام</Text>
            )}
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
  input: { 
    backgroundColor: '#f9f9f9', 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 15, 
    padding: 15, 
    fontSize: 24, 
    fontFamily: 'Craft', 
    letterSpacing: 10,
    color: '#333'
  },
  btn: { backgroundColor: '#d97706', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' }
});