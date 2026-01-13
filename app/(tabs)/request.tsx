import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../../firebaseConfig';
import { useAuth } from '../ctx';

export default function RequestScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams(); 

  const [serviceName, setServiceName] = useState(''); 
  const [unitType, setUnitType] = useState('شقة سكنية'); 
  const [area, setArea] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (params.initialService) {
      setServiceName(params.initialService as string);
    }
  }, [params]);

  const handleSubmit = async () => {
    if (!serviceName || !area || !location) {
      Alert.alert("تنبيه", "من فضلك اكتب المساحة والموقع");
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, "requests"), {
        userId: user?.uid,
        userPhone: user?.phoneNumber || "غير متوفر",
        serviceType: serviceName, 
        unitType: unitType,
        area: area,
        location: location,
        details: details,
        status: "قيد المراجعة",
        createdAt: serverTimestamp(),
      });

      setLoading(false);

      Alert.alert(
        "تم الإرسال 🚀", 
        "وصلنا طلبك يا هندسة وهنتواصل معاك فوراً",
        [{ text: "تمام", onPress: () => router.replace('/(tabs)/my-requests') }]
      );

    } catch (error) {
      setLoading(false);
      Alert.alert("خطأ", "حصلت مشكلة في الإرسال، جرب تاني");
    }
  };

  const UnitTypeButton = ({ title }: { title: string }) => (
    <TouchableOpacity 
      style={[styles.typeBtn, unitType === title && styles.typeBtnActive]} 
      onPress={() => setUnitType(title)}
    >
      <Text style={[styles.typeText, unitType === title && styles.typeTextActive]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* الهيدر */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
           <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.pageTitle}>طلب خدمة جديدة</Text>
      </View>

      {/* 1. خانة الخدمة */}
      <Text style={styles.label}>الخدمة المطلوبة</Text>
      <View style={[styles.inputWithIcon, styles.readOnlyContainer]}> 
        <TextInput
          style={[styles.input, styles.readOnlyInput]} 
          value={serviceName}
          editable={false} 
          placeholder="اختر الخدمة من القائمة"
          placeholderTextColor="#d97706"
        />
        <Ionicons name="construct" size={22} color="#d97706" style={{ marginLeft: 10 }} />
      </View>

      <Text style={styles.label}>نوع الوحدة</Text>
      <View style={styles.typesContainer}>
        <UnitTypeButton title="محل تجاري" />
        <UnitTypeButton title="فيلا / دوبلكس" />
        <UnitTypeButton title="شقة سكنية" />
      </View>

      {/* 2. المساحة */}
      <Text style={styles.label}>المساحة التقريبية (م²)</Text>
      <TextInput
        style={styles.input}
        placeholder="مثال: 150"
        placeholderTextColor="#555"
        keyboardType="numeric"
        value={area}
        onChangeText={setArea}
      />

      {/* 3. الموقع */}
      <Text style={styles.label}>موقع المشروع (المدينة / الحي)</Text>
      <View style={styles.inputWithIcon}>
        <TextInput
          style={[styles.input, { borderWidth: 0, marginBottom: 0, flex: 1 }]}
          placeholder="مثال: القاهرة الجديدة - التجمع الخامس"
          placeholderTextColor="#555"
          value={location}
          onChangeText={setLocation}
        />
        <Ionicons name="location-outline" size={20} color="#333" style={{ marginLeft: 10 }} />
      </View>

      {/* 4. التفاصيل */}
      <Text style={styles.label}>تفاصيل إضافية (اختياري)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="...اكتب أي تفاصيل مهمة عايز توضحها للمهندس"
        placeholderTextColor="#555"
        multiline
        numberOfLines={4}
        value={details}
        onChangeText={setDetails}
      />

      <TouchableOpacity 
        style={styles.submitBtn} 
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>إرسال الطلب 🚀</Text>
        )}
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f9f9f9' },
  headerRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25, marginTop: 10 },
  
  // 👇 الخط الجديد للعنوان
  pageTitle: { fontSize: 20, color: '#000', fontFamily: 'craft' },
  
  backIcon: { padding: 5, backgroundColor: '#eee', borderRadius: 8 },
  
  // 👇 الخط الجديد للعناوين الصغيرة
  label: { fontSize: 14, color: '#1f2937', marginBottom: 8, textAlign: 'right', marginTop: 10, fontFamily: 'craft' },

  // 👇 الخط الجديد للخانات
  input: { 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#e5e7eb', 
    borderRadius: 10, 
    padding: 12, 
    fontSize: 14, // صغرت الخط سنة بسيطة عشان مايبقاش ضخم
    textAlign: 'right', 
    marginBottom: 5,
    color: '#000',
    fontFamily: 'craft' // 👈 هنا
  },
  
  inputWithIcon: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingHorizontal: 10, marginBottom: 5 },
  
  readOnlyContainer: {
    backgroundColor: '#fff', 
    borderColor: '#d97706', 
    borderWidth: 1.5,
  },
  readOnlyInput: {
    borderWidth: 0, 
    marginBottom: 0,
    flex: 1,
    color: '#d97706', 
    opacity: 1,
    fontFamily: 'craft' // 👈 وهنا
  },

  typesContainer: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 15 },
  typeBtn: { flex: 1, backgroundColor: '#e5e7eb', paddingVertical: 12, borderRadius: 20, marginHorizontal: 3, alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#d97706' }, 
  
  // 👇 الخط الجديد لأزرار الاختيار
  typeText: { fontSize: 12, color: '#4b5563', fontFamily: 'craft' },
  typeTextActive: { color: '#fff' },
  
  textArea: { height: 100, textAlignVertical: 'top', marginTop: 5 },
  submitBtn: { backgroundColor: '#d97706', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 30, elevation: 2 },
  
  // 👇 الخط الجديد لزر الإرسال
  submitText: { color: '#fff', fontSize: 18, fontFamily: 'craft' },
});