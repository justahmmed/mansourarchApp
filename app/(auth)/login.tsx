import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { auth } from '../../firebaseConfig';

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert("تنبيه", "برجاء كتابة الرقم وكلمة المرور");
      return;
    }
    setLoading(true);
    try {
      // تحويل الرقم لإيميل النظام للدخول
      const fakeEmail = `${phone}@mansour.app`;
      
      await signInWithEmailAndPassword(auth, fakeEmail, password);
      
      setLoading(false);
      // توجيه للهوم مباشرة
      router.replace('/(tabs)');
    } catch (error: any) {
      setLoading(false);
      Alert.alert("خطأ", "رقم الهاتف أو كلمة المرور غير صحيحة");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <View style={{alignItems: 'center', marginTop: 50, marginBottom: 40}}>
             {/* ممكن تحط اللوجو بتاعك هنا */}
             <Image source={{uri: 'https://cdn-icons-png.flaticon.com/512/2942/2942544.png'}} style={{width: 80, height: 80, marginBottom: 15}} />
             <Text style={styles.title}>أهلاً بيك يا هندسة 👋</Text>
             <Text style={styles.subtitle}>سجل دخول وتابع طلباتك</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>رقم الموبايل</Text>
            <TextInput style={styles.input} placeholder="01xxxxxxxxx" keyboardType="phone-pad" value={phone} onChangeText={setPhone} textAlign="right" />

            <Text style={styles.label}>كلمة المرور</Text>
            <View style={styles.passwordContainer}>
                <TextInput
                style={[styles.input, {borderWidth: 0, marginBottom: 0, flex: 1}]}
                placeholder="******"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                textAlign="right"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{paddingLeft: 10}}>
                    <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#666" />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>دخول 🚀</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={{marginTop: 20, alignItems: 'center'}} onPress={() => router.push('/(auth)/register')}>
                <Text style={{fontFamily: 'Craft', color: '#666'}}>ليس لديك حساب؟ <Text style={{color: '#d97706', fontWeight: 'bold'}}>سجل الآن</Text></Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  title: { fontSize: 22, fontFamily: 'Craft', color: '#333', fontWeight: 'bold' },
  subtitle: { fontSize: 14, fontFamily: 'Craft', color: '#666' },
  form: { width: '100%' },
  label: { fontSize: 14, fontFamily: 'Craft', color: '#333', marginBottom: 8, textAlign: 'right', marginTop: 15 },
  input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 15, fontSize: 16, fontFamily: 'Craft', textAlign: 'right' },
  passwordContainer: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 12, paddingHorizontal: 15 },
  btn: { backgroundColor: '#d97706', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 40 },
  btnText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' }
});