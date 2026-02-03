import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './ctx';

// ✅ 1. خرجنا الـ Component ده بره الدالة الرئيسية عشان الكيبورد ميفصلش
const EditInput = ({ label, value, onChangeText, icon, keyboardType = "default", editable = true }: any) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.inputWrapper, !editable && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={20} color="#D4AF37" style={styles.inputIcon} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#444"
        keyboardType={keyboardType as any}
        editable={editable} 
      />
    </View>
  </View>
);

export default function EditProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        try {
          const userDoc = await firestore().collection('users').doc(user.uid).get();
          // ✅ 2. حل إيرور التايب سكريبت (as any)
          if ((userDoc as any).exists) {
            const data = userDoc.data();
            setFormData({
              name: data?.name || '',
              email: user.email || '', 
              phone: data?.phone || '',
              address: data?.address || '',
            });
          }
        } catch (e) { console.log(e); }
      };
      fetchUserData();
    }
  }, [user]);

  const handleUpdate = async () => {
    if (!formData.name || !formData.phone) {
      Alert.alert('تنبيه', 'برجاء ملء الاسم ورقم الهاتف');
      return;
    }

    setIsLoading(true);
    try {
      if (user) {
          await firestore().collection('users').doc(user.uid).update({
            name: formData.name,
            phone: formData.phone,
            address: formData.address,
            updatedAt: firestore.FieldValue.serverTimestamp(),
          });

          setIsLoading(false);
          Alert.alert('تم التحديث', 'تم حفظ بياناتك بنجاح', [
            { text: 'حسناً', onPress: () => router.back() }
          ]);
      }
    } catch {
      setIsLoading(false);
      Alert.alert('خطأ', 'حدث خطأ أثناء تحديث البيانات');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Ionicons name="chevron-back" size={28} color="#D4AF37" />
              </TouchableOpacity>
              <Text style={styles.title}>تعديل الملف الشخصي</Text>
            </View>

            <View style={styles.form}>
              <EditInput 
                label="الاسم بالكامل"
                value={formData.name}
                onChangeText={(t: string) => setFormData(prev => ({...prev, name: t}))}
                icon="person-outline"
              />
              
              <EditInput 
                label="البريد الإلكتروني"
                value={formData.email}
                icon="mail-outline"
                editable={false} 
              />

              <EditInput 
                label="رقم الهاتف"
                value={formData.phone}
                onChangeText={(t: string) => setFormData(prev => ({...prev, phone: t}))}
                icon="call-outline"
                keyboardType="phone-pad"
              />
              
              <EditInput 
                label="العنوان / المنطقة"
                value={formData.address}
                onChangeText={(t: string) => setFormData(prev => ({...prev, address: t}))}
                icon="location-outline"
              />

              <TouchableOpacity 
                style={[styles.saveBtn, isLoading && styles.disabledBtn]}
                onPress={handleUpdate}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.saveBtnText}>حفظ التعديلات</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  scrollContent: { padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 40, marginTop: 10 },
  backBtn: { marginRight: 15, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', fontFamily: 'Craft' },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { color: '#888', fontSize: 14, marginRight: 5, fontFamily: 'Craft', textAlign: 'right' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a1a', borderRadius: 15, paddingHorizontal: 15, height: 60, borderWidth: 1, borderColor: '#333' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 15, textAlign: 'right', fontFamily: 'Craft' },
  saveBtn: { backgroundColor: '#D4AF37', height: 60, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 30, shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  disabledBtn: { opacity: 0.6 },
  saveBtnText: { color: '#000', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
});