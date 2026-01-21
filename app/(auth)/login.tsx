import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert, SafeAreaView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import auth from '@react-native-firebase/auth';

export default function LoginScreen() {
  const router = useRouter();
  
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!phone || !password) {
      Alert.alert("تنبيه", "الرجاء كتابة الرقم وكلمة المرور");
      return;
    }

    setLoading(true);

    try {
      // تحويل الرقم لنفس الإيميل الوهمي اللي سجلنا بيه
      const fakeEmail = `${phone}@mansour.app`;
      
      await auth().signInWithEmailAndPassword(fakeEmail, password);
      
      setLoading(false);
      // التوجيه بيتم أوتوماتيك من ملف _layout بس زيادة تأكيد:
      router.replace("/(tabs)");

    } catch (error: any) {
      setLoading(false);
      console.log(error);
      Alert.alert("خطأ", "رقم الهاتف أو كلمة المرور غير صحيحة");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
       <View style={styles.content}>
          <Text style={styles.title}>أهلاً بك 👋</Text>
          <Text style={styles.subtitle}>سجل دخول للمتابعة</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>رقم الموبايل</Text>
            <TextInput 
              style={styles.input} 
              placeholder="01xxxxxxxxx" 
              keyboardType="number-pad" 
              value={phone} 
              onChangeText={setPhone} 
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>كلمة المرور</Text>
            <TextInput 
              style={styles.input} 
              placeholder="******" 
              secureTextEntry 
              value={password} 
              onChangeText={setPassword} 
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>دخول</Text>}
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.regText}>ليس لديك حساب؟ </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.regLink}>إنشاء حساب جديد</Text>
            </TouchableOpacity>
          </View>
       </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: 'center' },
  content: { padding: 24 },
  title: { fontSize: 32, fontFamily: 'Craft', color: '#333', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 18, fontFamily: 'Craft', color: '#666', marginBottom: 40, textAlign: 'center' },
  inputContainer: { marginBottom: 20 },
  label: { fontFamily: 'Craft', fontSize: 14, color: '#333', marginBottom: 8, textAlign: 'right' },
  input: { height: 55, backgroundColor: '#f9f9f9', borderRadius: 12, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 15, fontFamily: 'Craft', textAlign: 'right', fontSize: 16 },
  button: { height: 60, backgroundColor: '#d97706', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 20, fontFamily: 'Craft' },
  registerRow: { flexDirection: 'row-reverse', justifyContent: 'center', marginTop: 30 },
  regText: { fontFamily: 'Craft', color: '#666', fontSize: 16 },
  regLink: { fontFamily: 'Craft', color: '#d97706', fontWeight: 'bold', fontSize: 16 },
});