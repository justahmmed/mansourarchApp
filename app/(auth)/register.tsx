import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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

export default function RegisterScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  
  // للمحافظات
  const [showCityModal, setShowCityModal] = useState(false);
  const cities = ["القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الشرقية", "المنوفية", "القليوبية", "البحيرة", "الغربية", "بور سعيد", "دمياط", "الإسماعيلية", "السويس", "كفر الشيخ", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادى الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"];

  const handleNext = () => {
    if (!name || !phone || !city) {
      Alert.alert("تنبيه", "الرجاء إدخال جميع البيانات واختيار المحافظة");
      return;
    }
    if (phone.length < 11) {
      Alert.alert("تنبيه", "رقم الهاتف غير صحيح");
      return;
    }

    // الانتقال لصفحة الـ OTP مع البيانات
    router.push({
      pathname: '/otp',
      params: { name, phone, city }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <Text style={styles.title}>إنشاء حساب جديد 👋</Text>
            <Text style={styles.subtitle}>سجل بياناتك عشان تقدر تطلب خدماتنا</Text>
          </View>

          <View style={styles.form}>
            {/* الاسم */}
            <Text style={styles.label}>الاسم بالكامل</Text>
            <TextInput
              style={styles.input}
              placeholder="اكتب اسمك هنا"
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
              textAlign="right"
            />

            {/* رقم الهاتف */}
            <Text style={styles.label}>رقم الموبايل</Text>
            <TextInput
              style={styles.input}
              placeholder="01xxxxxxxxx"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              textAlign="right"
            />

            {/* المحافظة (Dropdown) */}
            <Text style={styles.label}>المحافظة</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowCityModal(true)}>
              <Text style={[styles.inputText, !city && { color: '#999' }]}>
                {city || "اختر المحافظة"}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" style={{position: 'absolute', left: 15}} />
            </TouchableOpacity>

            {/* زر التالي */}
            <TouchableOpacity style={styles.btn} onPress={handleNext}>
              <Text style={styles.btnText}>التالي</Text>
              <Ionicons name="arrow-back" size={20} color="#fff" style={{ marginRight: 10 }} />
            </TouchableOpacity>
          </View>

          {/* مودال اختيار المحافظة */}
          <Modal visible={showCityModal} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>اختر المحافظة</Text>
                <ScrollView>
                  {cities.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      style={styles.cityItem} 
                      onPress={() => { setCity(item); setShowCityModal(false); }}
                    >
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
  
  // إصلاح الألوان هنا
  input: { 
    backgroundColor: '#f9f9f9', // لون خلفية رصاصي فاتح عشان يبان
    borderWidth: 1, 
    borderColor: '#eee', 
    borderRadius: 12, 
    padding: 15, 
    fontSize: 16, 
    fontFamily: 'Craft', 
    color: '#333', // لون الخط غامق
    textAlign: 'right',
    justifyContent: 'center'
  },
  inputText: { fontSize: 16, fontFamily: 'Craft', color: '#333', textAlign: 'right' },
  
  btn: { 
    backgroundColor: '#d97706', 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 18, 
    borderRadius: 15, 
    marginTop: 40 
  },
  btnText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '60%' },
  modalTitle: { fontSize: 18, fontFamily: 'Craft', textAlign: 'center', marginBottom: 15 },
  cityItem: { flexDirection: 'row-reverse', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  cityText: { fontSize: 16, fontFamily: 'Craft', color: '#333' },
  closeBtn: { backgroundColor: '#333', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 }
});