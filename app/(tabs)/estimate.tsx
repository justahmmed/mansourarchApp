import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../ctx';

const { width } = Dimensions.get('window');

export default function EstimateScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<null | number>(null);
   
  const [formData, setFormData] = useState({
    area: '',
    level: 'لوكس',
    rooms: '2',
    location: 'القاهرة',
  });

  // ✅ 1. تحديث الأسعار لتكون "سعر أساس" للمعادلة الذكية (أسعار 2026)
  const finishLevels = [
    { id: 'لوكس', title: 'تشطيب لوكس', icon: 'home-outlinxe', basePrice: 5000 },
    { id: 'سوبر لوكس', title: 'سوبر لوكس', icon: 'star-outline', basePrice: 10000 },
    { id: 'الترا لوكس', title: 'ألترا لوكس VIP', icon: 'diamond-outline', basePrice: 15000 },
  ];

  // ✅ 2. خوارزمية الذكاء الاصطناعي (Smart AI Pricing Engine)
  const calculateSmartCost = (areaInput: string, roomsInput: string, levelId: string) => {
      const area = parseFloat(areaInput);
      const rooms = parseInt(roomsInput.replace('+', '')) || 1; 
      const levelObj = finishLevels.find(l => l.id === levelId);
      const basePrice = levelObj ? levelObj.basePrice : 9000;

      if (!area || isNaN(area)) return 0;

      // تحليل الكثافة (Density Factor)
      const density = area / rooms; 
      let densityFactor = 1.0;

      if (density < 25) {
          densityFactor = 1.15; // زيادة 15% للشقق الصغيرة المزدحمة
      } else if (density < 35) {
          densityFactor = 1.08; // زيادة 8%
      }

      // عامل المساحة (Scale Factor)
      let scaleFactor = 1.0;
      if (area > 200) scaleFactor = 0.95; 

      // نسبة الهادر (Waste Factor)
      const wasteFactor = 1.05; 

      // المعادلة النهائية
      const totalCost = area * basePrice * densityFactor * scaleFactor * wasteFactor;

      // تقريب الرقم لأقرب 500 جنيه
      return Math.ceil(totalCost / 500) * 500;
  };

  const handleEstimate = () => {
    if (!formData.area) {
        Alert.alert("تنبيه", "برجاء إدخال مساحة الوحدة");
        return;
    }
    setLoading(true);
    
    // محاكاة التفكير والتحليل
    setTimeout(() => {
      const smartTotal = calculateSmartCost(formData.area, formData.rooms, formData.level);
      setResult(smartTotal);
      setLoading(false);
      setStep(3); 
    }, 1500);
  };

  const handleBooking = async () => {
      if (!user) {
          Alert.alert("تنبيه", "يجب تسجيل الدخول أولاً لحجز المعاينة", [
              { text: "تسجيل الدخول", onPress: () => router.push('/(auth)/login') }
          ]);
          return;
      }

      setSaving(true);
      try {
          await firestore().collection('requests').add({
              userId: user.uid,
              userName: user.displayName || 'عميل التطبيق',
              userPhone: user.phoneNumber || '',
              serviceType: `تشطيب ${formData.level}`,
              area: formData.area,
              rooms: formData.rooms,
              totalCost: result, // حفظ السعر الذكي
              status: 'pending',
              address: formData.location,
              createdAt: firestore.FieldValue.serverTimestamp(),
          });

          setSaving(false);
          
          Alert.alert("تم الحجز بنجاح 🎉", "تم إرسال التقدير للمهندس المختص وسيتم التواصل معك قريباً.", [
              // ✅ تصحيح المسار هنا كمان عشان يروح للصفحة الصح
              { text: "عرض الطلب", onPress: () => router.push('/(tabs)/my-requests' as any) }
          ]);

      } catch (error) {
          console.log(error);
          setSaving(false);
          Alert.alert("خطأ", "حدث مشكلة أثناء الحجز، حاول مرة أخرى.");
      }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
           
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>تقدير التكلفة بالذكاء الاصطناعي</Text>
            <View style={styles.stepIndicator}>
              {[1, 2, 3].map((s) => (
                <View key={s} style={[styles.stepDot, step >= s && styles.stepDotActive]} />
              ))}
            </View>
          </View>

          {step === 1 && (
            <View style={styles.stepContainer}>
              <Text style={styles.sectionTitle}>1. مواصفات الوحدة</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>المساحة (متر مربع)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مثلاً: 120"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={formData.area}
                  onChangeText={(v) => setFormData({...formData, area: v})}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>عدد الغرف</Text>
                <View style={styles.roomsContainer}>
                  {['1', '2', '3', '4+'].map((r) => (
                    <TouchableOpacity 
                      key={r} 
                      style={[styles.roomBtn, formData.rooms === r && styles.activeRoomBtn]}
                      onPress={() => setFormData({...formData, rooms: r})}
                    >
                      <Text style={[styles.roomBtnText, formData.rooms === r && styles.activeRoomBtnText]}>{r}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(2)}>
                <Text style={styles.nextBtnText}>التالي</Text>
                <Ionicons name="arrow-back" size={20} color="#000" />
              </TouchableOpacity>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={styles.sectionTitle}>2. مستوى التشطيب</Text>
              {finishLevels.map((level) => (
                <TouchableOpacity 
                  key={level.id} 
                  style={[styles.levelCard, formData.level === level.id && styles.activeLevelCard]}
                  onPress={() => setFormData({...formData, level: level.id})}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconBox, formData.level === level.id && {backgroundColor: '#000'}]}>
                    <MaterialCommunityIcons 
                        name={level.icon as any} 
                        size={28} 
                        color={formData.level === level.id ? '#D4AF37' : '#666'} 
                    />
                  </View>
                  <View style={styles.levelInfo}>
                    <Text style={[styles.levelTitle, formData.level === level.id && styles.activeLevelText]}>{level.title}</Text>
                    {/* عرض سعر الأساس */}
                    <Text style={styles.levelDesc}>يبدأ من {level.basePrice.toLocaleString()} ج.م / للمتر</Text>
                  </View>
                  {formData.level === level.id ? (
                      <Ionicons name="radio-button-on" size={24} color="#000" />
                  ) : (
                      <Ionicons name="radio-button-off" size={24} color="#666" />
                  )}
                </TouchableOpacity>
              ))}
               
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.backBtn} onPress={() => setStep(1)}>
                  <Text style={styles.backBtnText}>السابق</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.estimateBtn} onPress={handleEstimate}>
                  {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.estimateBtnText}>تحليل وعرض السعر</Text>}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {step === 3 && result && (
            <View style={styles.resultContainer}>
              <View style={styles.successIcon}>
                <MaterialCommunityIcons name="robot-happy-outline" size={60} color="#D4AF37" />
              </View>
              
              <Text style={styles.resultLabel}>التكلفة التقديرية الإجمالية</Text>
              <Text style={styles.resultValue}>{result.toLocaleString()} ج.م</Text>
               
              <View style={styles.detailsCard}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailVal}>{formData.level}</Text>
                    <Text style={styles.detailLabel}>المستوى:</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                    <Text style={styles.detailVal}>{formData.area} م²</Text>
                    <Text style={styles.detailLabel}>المساحة:</Text>
                </View>
                
                <View style={styles.aiBadge}>
                    <Text style={styles.aiText}>تم التحليل بواسطة AI Mansour.Arch</Text>
                    <Ionicons name="sparkles" size={12} color="#D4AF37" />
                </View>
              </View>

              <Text style={styles.disclaimer}>* هذه التكلفة تقريبية شاملة الخامات والمصنعيات.</Text>

              <TouchableOpacity 
                style={styles.consultBtn}
                onPress={handleBooking} 
                disabled={saving}
              >
                {saving ? (
                    <ActivityIndicator color="#000" />
                ) : (
                    <Text style={styles.consultBtnText}>تأكيد وحجز المعاينة</Text>
                )}
              </TouchableOpacity>
               
              <TouchableOpacity style={styles.resetBtn} onPress={() => {setStep(1); setResult(null);}}>
                <Text style={styles.resetBtnText}>حساب مساحة أخرى</Text>
                <Ionicons name="refresh" size={16} color="#666" />
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 50 },
  header: { alignItems: 'center', marginVertical: 20 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: 'Craft' },
  stepIndicator: { flexDirection: 'row', marginTop: 20, gap: 8 },
  stepDot: { width: 30, height: 4, backgroundColor: '#333', borderRadius: 2 },
  stepDotActive: { backgroundColor: '#D4AF37', width: 40 },
  stepContainer: { gap: 20, marginTop: 20 },
  sectionTitle: { color: '#D4AF37', fontSize: 18, fontWeight: 'bold', marginBottom: 10, fontFamily: 'Craft', textAlign: 'right' },
  inputGroup: { gap: 10 },
  label: { color: '#ccc', fontSize: 14, fontFamily: 'Craft', textAlign: 'right' },
  input: { backgroundColor: '#1a1a1a', height: 60, borderRadius: 15, paddingHorizontal: 20, color: '#fff', borderWidth: 1, borderColor: '#333', textAlign: 'right', fontFamily: 'Craft', fontSize: 16 },
  roomsContainer: { flexDirection: 'row', justifyContent: 'space-between', direction: 'rtl' },
  roomBtn: { width: (width - 70) / 4, height: 50, backgroundColor: '#1a1a1a', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  activeRoomBtn: { backgroundColor: '#D4AF37', borderColor: '#D4AF37' },
  roomBtnText: { color: '#fff', fontWeight: 'bold', fontFamily: 'Craft' },
  activeRoomBtnText: { color: '#000' },
  nextBtn: { backgroundColor: '#D4AF37', height: 60, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 30, gap: 10 },
  nextBtnText: { color: '#000', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
  levelCard: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#1a1a1a', padding: 15, borderRadius: 18, borderWidth: 1, borderColor: '#333', marginBottom: 12 },
  activeLevelCard: { backgroundColor: '#D4AF37', borderColor: '#D4AF37' },
  iconBox: { width: 50, height: 50, borderRadius: 12, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  levelInfo: { flex: 1 },
  levelTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: 'Craft', textAlign: 'right', marginBottom: 4 },
  levelDesc: { color: '#888', fontSize: 11, fontFamily: 'Craft', textAlign: 'right' },
  activeLevelText: { color: '#000' },
  btnRow: { flexDirection: 'row-reverse', gap: 15, marginTop: 30 },
  backBtn: { flex: 1, height: 60, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333', backgroundColor: '#1a1a1a' },
  backBtnText: { color: '#fff', fontFamily: 'Craft', fontWeight: 'bold' },
  estimateBtn: { flex: 2, backgroundColor: '#D4AF37', height: 60, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  estimateBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold', fontFamily: 'Craft' },
  resultContainer: { alignItems: 'center', paddingTop: 10 },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#D4AF37' },
  resultLabel: { color: '#888', fontSize: 16, fontFamily: 'Craft' },
  resultValue: { color: '#D4AF37', fontSize: 40, fontWeight: 'bold', marginVertical: 10, fontFamily: 'Craft', textShadowColor: 'rgba(212, 175, 55, 0.3)', textShadowOffset: {width: 0, height: 4}, textShadowRadius: 10 },
  detailsCard: { backgroundColor: '#1a1a1a', width: '100%', padding: 20, borderRadius: 20, marginVertical: 20, borderWidth: 1, borderColor: '#333' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  detailLabel: { color: '#888', fontFamily: 'Craft' },
  detailVal: { color: '#fff', fontFamily: 'Craft', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
  aiBadge: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 15, backgroundColor: 'rgba(212, 175, 55, 0.1)', padding: 8, borderRadius: 10, alignSelf: 'center' },
  aiText: { color: '#D4AF37', fontSize: 10, fontFamily: 'Craft', marginRight: 5 },
  disclaimer: { color: '#555', fontSize: 11, textAlign: 'center', marginTop: 5, fontFamily: 'Craft' },
  consultBtn: { backgroundColor: '#D4AF37', width: '100%', height: 60, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 25 },
  consultBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16, fontFamily: 'Craft' },
  resetBtn: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 5 },
  resetBtnText: { color: '#666', fontFamily: 'Craft' },
});