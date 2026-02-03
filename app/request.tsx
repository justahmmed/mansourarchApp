import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './ctx';

export default function RequestScreen() {
  const router = useRouter();
  const { service } = useLocalSearchParams();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    area: '',
    notes: '',
  });

  useEffect(() => {
    if (user) {
      firestore().collection('users').doc(user.uid).get().then(doc => {
        // ✅ الحل السحري للإيرور هنا (as any)
        if ((doc as any).exists) {
          const data = doc.data();
          setFormData(prev => ({
            ...prev,
            name: data?.name || '',
            phone: data?.phone || '',
          }));
        }
      });
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone || !formData.area) {
      Alert.alert('تنبيه', 'برجاء ملء الحقول الأساسية (الاسم، الهاتف، المساحة)');
      return;
    }

    setIsLoading(true);
    try {
      await firestore().collection('requests').add({
        userId: user?.uid,
        serviceType: service || 'تشطيب متكامل',
        userName: formData.name,
        userPhone: formData.phone,
        area: formData.area,
        notes: formData.notes,
        status: 'pending',
        address: 'سيتم التحديد في المعاينة',
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      setIsLoading(false);
      setIsSuccess(true);
    } catch {
      setIsLoading(false);
      Alert.alert('خطأ', 'حدث خطأ أثناء إرسال الطلب');
    }
  };

  if (isSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
          <View style={styles.successContainer}>
            <View style={styles.successIconBg}>
              <Ionicons name="checkmark-done-circle" size={100} color="#D4AF37" />
            </View>
            <Text style={styles.successTitle}>تم إرسال طلبك بنجاح!</Text>
            <Text style={styles.successDesc}>
              شكراً لثقتك في Mansour.Arch للديكور. سيقوم أحد مهندسينا بالتواصل معك خلال 24 ساعة للمعاينة.
            </Text>
            <TouchableOpacity 
              style={styles.homeBtn}
              onPress={() => router.replace('/(tabs)')}
            >
              <Text style={styles.homeBtnText}>العودة للرئيسية</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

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
              <View>
                <Text style={styles.headerTitle}>طلب خدمة</Text>
                <Text style={styles.headerSubtitle}>{service || 'تشطيب متكامل'}</Text>
              </View>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>الاسم بالكامل</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="أدخل اسمك الثلاثي"
                    placeholderTextColor="#444"
                    value={formData.name}
                    onChangeText={(t) => setFormData({...formData, name: t})}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>رقم الهاتف</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={20} color="#D4AF37" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="رقم الموبايل (واتساب)"
                    placeholderTextColor="#444"
                    keyboardType="phone-pad"
                    value={formData.phone}
                    onChangeText={(t) => setFormData({...formData, phone: t})}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>المساحة التقريبية (متر مربع)</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="ruler-square" size={20} color="#D4AF37" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="مثلاً: 150"
                    placeholderTextColor="#444"
                    keyboardType="numeric"
                    value={formData.area}
                    onChangeText={(t) => setFormData({...formData, area: t})}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>ملاحظات إضافية (اختياري)</Text>
                <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="اكتب أي تفاصيل إضافية عن شقتك أو الستايل المفضل..."
                    placeholderTextColor="#444"
                    multiline
                    numberOfLines={4}
                    value={formData.notes}
                    onChangeText={(t) => setFormData({...formData, notes: t})}
                  />
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.submitBtn, isLoading && styles.disabledBtn]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.submitBtnText}>تأكيد إرسال الطلب</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 35, marginTop: 10 },
  backBtn: { marginRight: 15, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold', fontFamily: 'Craft' },
  headerSubtitle: { color: '#D4AF37', fontSize: 14, fontWeight: '600', marginTop: 2, fontFamily: 'Craft' },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { color: '#888', fontSize: 14, marginRight: 5, fontFamily: 'Craft', textAlign: 'right' },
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
  textAreaWrapper: { height: 120, alignItems: 'flex-start', paddingTop: 15 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 15, textAlign: 'right', fontFamily: 'Craft' },
  textArea: { textAlignVertical: 'top', height: '100%' },
  submitBtn: {
    backgroundColor: '#D4AF37',
    height: 60,
    borderRadius: 18,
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
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  successIconBg: { width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 30, borderWidth: 1, borderColor: '#D4AF37' },
  successTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', textAlign: 'center', fontFamily: 'Craft' },
  successDesc: { color: '#888', fontSize: 16, textAlign: 'center', marginTop: 15, lineHeight: 24, fontFamily: 'Craft' },
  homeBtn: { backgroundColor: '#D4AF37', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 15, marginTop: 40 },
  homeBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16, fontFamily: 'Craft' },
});