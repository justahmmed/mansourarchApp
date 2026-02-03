import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import auth from '@react-native-firebase/auth';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ old: false, new: false, confirm: false });
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // دالة لإعادة تسجيل الدخول (مطلوبة من فايربيس لتغيير الباسورد)
  const reauthenticate = async (currentPassword: string) => {
    const user = auth().currentUser;
    if(user && user.email) {
        const cred = auth.EmailAuthProvider.credential(user.email, currentPassword);
        return user.reauthenticateWithCredential(cred);
    }
    throw new Error("User not found");
  };

  const handleChangePassword = async () => {
    if (!formData.oldPassword || !formData.newPassword || !formData.confirmPassword) {
      Alert.alert('تنبيه', 'برجاء ملء جميع الحقول');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert('خطأ', 'كلمة المرور الجديدة غير متطابقة');
      return;
    }

    if (formData.newPassword.length < 6) {
        Alert.alert('تنبيه', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }

    setIsLoading(true);
    try {
      // 1. التأكد من الباسورد القديم
      await reauthenticate(formData.oldPassword);
      
      // 2. تحديث الباسورد
      await auth().currentUser?.updatePassword(formData.newPassword);

      setIsLoading(false);
      Alert.alert('تم بنجاح', 'تم تغيير كلمة المرور بنجاح', [
        { text: 'حسناً', onPress: () => router.back() }
      ]);
      
    } catch (error: any) {
      setIsLoading(false);
      console.log(error);
      if (error.code === 'auth/wrong-password') {
          Alert.alert('خطأ', 'كلمة المرور الحالية غير صحيحة');
      } else {
          Alert.alert('خطأ', 'حدث خطأ أثناء تغيير كلمة المرور، حاول مرة أخرى');
      }
    }
  };

  const PasswordInput = ({ placeholder, value, onChangeText, showKey }: any) => (
    <View style={styles.inputWrapper}>
      <Ionicons name="lock-closed-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#666"
        secureTextEntry={!showPasswords[showKey as keyof typeof showPasswords]}
        value={value}
        onChangeText={onChangeText}
      />
      <TouchableOpacity onPress={() => setShowPasswords({ ...showPasswords, [showKey]: !showPasswords[showKey as keyof typeof showPasswords] })}>
        <Ionicons 
          name={showPasswords[showKey as keyof typeof showPasswords] ? "eye-off-outline" : "eye-outline"} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={28} color="#D4AF37" />
            </TouchableOpacity>
            <Text style={styles.title}>تغيير كلمة المرور</Text>
            <Text style={styles.subtitle}>تأكد من اختيار كلمة مرور قوية لحماية حسابك</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <PasswordInput 
              placeholder="كلمة المرور الحالية"
              value={formData.oldPassword}
              onChangeText={(t: string) => setFormData({...formData, oldPassword: t})}
              showKey="old"
            />
            <PasswordInput 
              placeholder="كلمة المرور الجديدة"
              value={formData.newPassword}
              onChangeText={(t: string) => setFormData({...formData, newPassword: t})}
              showKey="new"
            />
            <PasswordInput 
              placeholder="تأكيد كلمة المرور الجديدة"
              value={formData.confirmPassword}
              onChangeText={(t: string) => setFormData({...formData, confirmPassword: t})}
              showKey="confirm"
            />

            <TouchableOpacity 
              style={[styles.submitBtn, isLoading && styles.disabledBtn]}
              onPress={handleChangePassword}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.submitBtnText}>تحديث كلمة المرور</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  content: { flex: 1, padding: 24 },
  header: { marginTop: 20, marginBottom: 40 },
  backBtn: { marginBottom: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'right', fontFamily: 'Craft' },
  subtitle: { fontSize: 14, color: '#888', marginTop: 10, textAlign: 'right', fontFamily: 'Craft' },
  form: { gap: 20 },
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
  input: { flex: 1, color: '#fff', fontSize: 14, textAlign: 'right', fontFamily: 'Craft' },
  submitBtn: {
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
  disabledBtn: { opacity: 0.6 },
  submitBtnText: { color: '#000', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
});