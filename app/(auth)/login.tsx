import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import auth from '@react-native-firebase/auth';
import React, { useState } from 'react';
import {
  ActivityIndicator, Alert, SafeAreaView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen() {
  const router = useRouter();
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    // 1. تنظيف الرقم
    let cleanPhone = phoneNumber.replace(/\s/g, '').replace(/-/g, '');
    
    if (cleanPhone.startsWith('+20')) {
        cleanPhone = cleanPhone.replace('+20', '0');
    }

    const cleanPass = password.trim();

    if (!cleanPhone || !cleanPass) {
        Alert.alert("تنبيه", "من فضلك اكتب رقم الموبايل وكلمة المرور");
        return;
    }

    setLoading(true);
    try {
      // 2. تحويل الرقم لصيغة الإيميل الوهمي
      const loginEmail = `${cleanPhone}@mansourapp.com`;

      // 3. محاولة الدخول
      await auth().signInWithEmailAndPassword(loginEmail, cleanPass);
      
      setLoading(false);
      // التوجيه بيحصل أوتوماتيك من الـ _layout
      
    } catch (error: any) {
      setLoading(false);
      console.log("Login Error:", error.code);
      
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/invalid-email':
        case 'auth/invalid-credential':
             Alert.alert("خطأ في الدخول", "رقم الموبايل أو كلمة المرور غير صحيحة");
             break;
        case 'auth/wrong-password':
             Alert.alert("خطأ", "كلمة المرور غير صحيحة");
             break;
        case 'auth/too-many-requests':
             Alert.alert("تنبيه", "حاولت كتير غلط، استنى دقيقة وجرب تاني");
             break;
        case 'auth/network-request-failed':
             Alert.alert("مشكلة اتصال", "تأكد من الاتصال بالإنترنت");
             break;
        default:
             Alert.alert("خطأ", "حدث خطأ غير متوقع، حاول مرة أخرى");
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex:1, justifyContent: 'center'}}>
        <View style={styles.content}>
            
            {/* Header / Logo */}
            <View style={styles.header}>
                <View style={styles.iconCircle}>
                    <MaterialCommunityIcons name="home-city" size={50} color="#D4AF37" />
                </View>
                <Text style={styles.title}>أهلاً بيك تاني! 👋</Text>
                <Text style={styles.subtitle}>سجل دخولك وتابع مشاريعك</Text>
            </View>
            
            <View style={styles.form}>
                {/* Phone Input */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>رقم الموبايل</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="call-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput 
                            style={styles.input} 
                            placeholder="01xxxxxxxxx" 
                            placeholderTextColor="#666"
                            value={phoneNumber} 
                            onChangeText={setPhoneNumber} 
                            keyboardType="phone-pad"
                        />
                    </View>
                </View>
                
                {/* Password Input */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>كلمة المرور</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                        <TextInput 
                            style={styles.input} 
                            secureTextEntry={!showPassword} 
                            value={password} 
                            onChangeText={setPassword} 
                            placeholder="********"
                            placeholderTextColor="#666"
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#666" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Forgot Password */}
                <TouchableOpacity onPress={() => router.push('/(auth)/forgot')} style={{alignSelf: 'flex-start', marginTop: 5}}>
                    <Text style={styles.forgotText}>نسيت كلمة المرور؟</Text>
                </TouchableOpacity>

                {/* Login Button */}
                <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
                    {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>دخول 🚀</Text>}
                </TouchableOpacity>

                {/* Register Link */}
                <TouchableOpacity style={styles.registerLink} onPress={() => router.push('/(auth)/register')}>
                    <Text style={{fontFamily: 'Craft', color: '#888'}}>لسه جديد؟ <Text style={{color: '#D4AF37', fontWeight: 'bold'}}>اعمل حساب</Text></Text>
                </TouchableOpacity>
            </View>
        </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1, padding: 20, justifyContent: 'center' },
  content: { width: '100%' },
  
  header: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.3)' },
  title: { fontSize: 26, fontFamily: 'Craft', color: '#fff', marginBottom: 5, fontWeight: 'bold' },
  subtitle: { fontSize: 14, fontFamily: 'Craft', color: '#888' },

  form: { gap: 15 },
  inputGroup: { gap: 8 },
  label: { fontFamily: 'Craft', textAlign: 'right', color: '#ccc', fontSize: 14, marginRight: 5 },
  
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
  
  forgotText: { color: '#D4AF37', fontFamily: 'Craft', fontSize: 12, textDecorationLine: 'underline' },
  
  btn: {
    backgroundColor: '#D4AF37',
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  btnText: { color: '#000', fontFamily: 'Craft', fontSize: 18, fontWeight: 'bold' },
  
  registerLink: { marginTop: 25, alignSelf: 'center' }
});