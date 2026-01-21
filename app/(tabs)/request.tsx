import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { 
  ActivityIndicator, 
  Alert, 
  Keyboard, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View 
} from 'react-native';
import { db } from '../../firebaseConfig';
import { useAuth } from '../ctx'; // تأكد إن المسار صح لملف الكونتكست

export default function RequestScreen() {
  const router = useRouter();
  const { user } = useAuth(); // بنجيب المستخدم من الكونتكست
  const params = useLocalSearchParams(); 

  // المتغيرات
  const [serviceName, setServiceName] = useState(''); 
  const [unitType, setUnitType] = useState('شقة سكنية'); 
  const [area, setArea] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);

  // تحديث اسم الخدمة عند فتح الصفحة
  useEffect(() => {
    if (params.initialService) {
      setServiceName(params.initialService as string);
    }
  }, [params]);

  const handleSubmit = async () => {
    Keyboard.dismiss();

    // 1️⃣ التحقق من تسجيل الدخول أولاً
    if (!user) {
      Alert.alert("تنبيه", "يجب تسجيل الدخول لإرسال طلب", [
        { text: "تسجيل دخول", onPress: () => router.push('/(auth)/login') }
      ]);
      return;
    }

    // 2️⃣ التحقق من البيانات
    if (!area || !location) {
      Alert.alert("تنبيه", "من فضلك اكتب المساحة والموقع");
      return;
    }

    setLoading(true);

    try {
      // 3️⃣ إرسال الطلب للفايربيس
      await addDoc(collection(db, "requests"), {
        userId: user.uid,
        userName: user.displayName || "عميل",
        userPhone: user.email?.replace('@mansour.app', '') || "غير متوفر", // أو user.phoneNumber لو متاح
        serviceType: serviceName || "طلب عام",
        unitType: unitType,
        areaSize: area,
        location: location,
        notes: details,
        status: "معلق",
        createdAt: serverTimestamp(),
        isRead: false
      });

      setLoading(false);

      Alert.alert(
        "تم الإرسال 🚀", 
        "وصلنا طلبك يا هندسة وهنتواصل معاك فوراً للمعاينة",
        [{ text: "تمام", onPress: () => router.replace('/(tabs)/my-requests') }]
      );

    } catch (error) {
      setLoading(false);
      console.log(error);
      Alert.alert("خطأ", "حصلت مشكلة في الإرسال، تأكد من الإنترنت");
    }
  };

  // زرار اختيار نوع الوحدة
  const UnitTypeButton = ({ title }: { title: string }) => (
    <TouchableOpacity 
      style={[styles.typeBtn, unitType === title && styles.typeBtnActive]} 
      onPress={() => setUnitType(title)}
    >
      <Text style={[styles.typeText, unitType === title && styles.typeTextActive]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{flex: 1, backgroundColor: '#f9f9f9'}}>
      {/* الهيدر */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
           <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.pageTitle}>طلب خدمة جديدة</Text>
        <View style={{width: 30}} /> 
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

          {/* 1. خانة الخدمة (للقراءة فقط) */}
          <Text style={styles.label}>الخدمة المطلوبة</Text>
          <View style={[styles.inputWithIcon, styles.readOnlyContainer]}> 
            <TextInput
              style={[styles.input, styles.readOnlyInput]} 
              value={serviceName}
              editable={false} 
              placeholder="اختر الخدمة من القائمة الرئيسية"
              placeholderTextColor="#d97706"
            />
            <Ionicons name="construct" size={22} color="#d97706" style={{ marginLeft: 10 }} />
          </View>

          {/* 2. نوع الوحدة (أزرار) */}
          <Text style={styles.label}>نوع الوحدة</Text>
          <View style={styles.typesContainer}>
            <UnitTypeButton title="محل تجاري" />
            <UnitTypeButton title="فيلا / دوبلكس" />
            <UnitTypeButton title="شقة سكنية" />
          </View>

          {/* 3. المساحة */}
          <Text style={styles.label}>المساحة التقريبية (م²)</Text>
          <View style={styles.inputWithIcon}>
            <TextInput
              style={[styles.input, {borderWidth: 0, marginBottom: 0, flex: 1}]}
              placeholder="مثال: 150"
              placeholderTextColor="#ccc"
              keyboardType="numeric"
              value={area}
              onChangeText={setArea}
              textAlign="right"
            />
            <Text style={{color: '#888', fontFamily: 'Craft', paddingRight: 10}}>م²</Text>
          </View>

          {/* 4. الموقع */}
          <Text style={styles.label}>موقع المشروع (المدينة / الحي)</Text>
          <View style={styles.inputWithIcon}>
            <TextInput
              style={[styles.input, { borderWidth: 0, marginBottom: 0, flex: 1 }]}
              placeholder="مثال: القاهرة الجديدة - التجمع الخامس"
              placeholderTextColor="#ccc"
              value={location}
              onChangeText={setLocation}
              textAlign="right"
            />
            <Ionicons name="location-outline" size={20} color="#888" style={{ marginLeft: 10 }} />
          </View>

          {/* 5. التفاصيل */}
          <Text style={styles.label}>تفاصيل إضافية (اختياري)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="...اكتب أي تفاصيل مهمة عايز توضحها للمهندس"
            placeholderTextColor="#ccc"
            multiline
            numberOfLines={4}
            value={details}
            onChangeText={setDetails}
            textAlign="right"
            textAlignVertical="top"
          />

          {/* زر الإرسال */}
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
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 50 },
  headerRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  pageTitle: { fontSize: 20, color: '#333', fontFamily: 'Craft' },
  backIcon: { padding: 5, borderRadius: 8 },
  label: { fontSize: 14, color: '#333', marginBottom: 8, textAlign: 'right', marginTop: 15, fontFamily: 'Craft' },
  input: { fontSize: 14, textAlign: 'right', color: '#333', fontFamily: 'Craft', padding: 10 },
  inputWithIcon: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 10, height: 50 },
  readOnlyContainer: { backgroundColor: '#fff7ed', borderColor: '#d97706' },
  readOnlyInput: { borderWidth: 0, marginBottom: 0, flex: 1, color: '#d97706', fontWeight: 'bold' },
  typesContainer: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 5 },
  typeBtn: { flex: 1, backgroundColor: '#e5e7eb', paddingVertical: 12, borderRadius: 12, marginHorizontal: 3, alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#d97706' }, 
  typeText: { fontSize: 12, color: '#4b5563', fontFamily: 'Craft' },
  typeTextActive: { color: '#fff' },
  textArea: { height: 100, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, marginTop: 5 },
  submitBtn: { backgroundColor: '#d97706', padding: 16, borderRadius: 15, alignItems: 'center', marginTop: 30, elevation: 4, marginBottom: 20 },
  submitText: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' },
});