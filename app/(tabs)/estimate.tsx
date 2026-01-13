import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import * as ScreenCapture from 'expo-screen-capture'; // 1. استدعاء المكتبة
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

export default function EstimateScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultModal, setResultModal] = useState(false);
  
  // داتا الإدخال اليدوي
  const [manualArea, setManualArea] = useState('');

  // داتا الحسابات والنتائج
  const [area, setArea] = useState(0);
  const [costs, setCosts] = useState({
    plumbing: 0,
    plaster: 0,
    flooring: 0,
    paints: 0,
    doors: 0,
    total: 0
  });

  // 2. تفعيل الحماية لما النتيجة تظهر بس
  useEffect(() => {
    const protectScreen = async () => {
      if (resultModal) {
        // لو المودال مفتوح، امنع السكرين شوت والريكورد
        await ScreenCapture.preventScreenCaptureAsync();
      } else {
        // لو المودال اتقفل، اسمح بيهم تاني
        await ScreenCapture.allowScreenCaptureAsync();
      }
    };

    protectScreen();

    // تنظيف: لو خرج من الصفحة خالص نرجع السماحية
    return () => {
      ScreenCapture.allowScreenCaptureAsync();
    };
  }, [resultModal]);

  // دالة اختيار الصورة
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setManualArea('');
    }
  };

  // دالة الحساب
  const calculateCosts = (inputArea: number) => {
      const plumbingCost = inputArea * 450;
      const plasterCost = inputArea * 300;
      const flooringCost = inputArea * 550;
      const paintsCost = inputArea * 250;
      const doorsCost = inputArea * 300;
      const totalCost = plumbingCost + plasterCost + flooringCost + paintsCost + doorsCost;

      setArea(inputArea);
      setCosts({
        plumbing: plumbingCost,
        plaster: plasterCost,
        flooring: flooringCost,
        paints: paintsCost,
        doors: doorsCost,
        total: totalCost
      });
  };

  // دالة المحاكاة (للصورة)
  const analyzeImage = () => {
    setLoading(true);
    setTimeout(() => {
      const randomArea = Math.floor(Math.random() * (180 - 90 + 1)) + 90;
      calculateCosts(randomArea);
      setLoading(false);
      setResultModal(true);
    }, 2500);
  };

  // دالة الحساب اليدوي
  const handleManualCalculate = () => {
      if (!manualArea) {
          Alert.alert("تنبيه", "من فضلك اكتب المساحة الأول");
          return;
      }
      
      const areaNum = parseInt(manualArea);
      if (isNaN(areaNum) || areaNum <= 0) {
          Alert.alert("تنبيه", "من فضلك اكتب رقم صحيح");
          return;
      }

      setLoading(true);
      setTimeout(() => {
          calculateCosts(areaNum);
          setLoading(false);
          setResultModal(true);
      }, 1000);
  };

  const formatMoney = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
    >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerIcon}>
            <Ionicons name="sparkles" size={40} color="#d97706" />
        </View>
        
        <Text style={styles.title}>مُقدّر التكلفة الذكي</Text>
        <Text style={styles.subtitle}>
            ارفع المخطط أو اكتب المساحة وهنحسبلك التكلفة {"\n"}
            <Text style={{ color: "#d97706", fontFamily: 'Craft' }}>بأسعار السوق المصري 2025</Text>
        </Text>

        {/* منطقة الرفع */}
        <TouchableOpacity style={styles.uploadArea} onPress={pickImage}>
            {image ? (
                <View style={{ width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden' }}>
                    <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                    <View style={styles.changeImageBtn}>
                        <Text style={{color: '#fff', fontSize: 12, fontFamily: 'Craft'}}>تغيير الصورة</Text>
                    </View>
                </View>
            ) : (
                <>
                    <View style={styles.uploadIconCircle}>
                        <Ionicons name="cloud-upload-outline" size={30} color="#d97706" />
                    </View>
                    <Text style={styles.uploadText}>اضغط لرفع صورة المخطط</Text>
                    <Text style={styles.uploadSubText}>.jpg, .png, .pdf</Text>
                </>
            )}
        </TouchableOpacity>

        {/* فاصل "أو" */}
        {!image && (
            <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>أو اكتب المساحة يدوياً</Text>
                <View style={styles.dividerLine} />
            </View>
        )}

        {/* منطقة الإدخال اليدوي */}
        {!image && (
            <View style={styles.manualInputContainer}>
                <Text style={styles.inputLabel}>مساحة الشقة (متر مربع)</Text>
                <View style={styles.inputWrapper}>
                    <TextInput 
                        style={styles.textInput}
                        placeholder="مثال: 120"
                        placeholderTextColor="#ccc"
                        keyboardType="numeric"
                        value={manualArea}
                        onChangeText={setManualArea}
                    />
                    <Text style={styles.unitText}>م²</Text>
                </View>
                
                <TouchableOpacity 
                    style={[styles.calcBtn, {marginTop: 15, backgroundColor: manualArea ? '#d97706' : '#ccc'}]}
                    onPress={handleManualCalculate}
                    disabled={!manualArea || loading}
                >
                     {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.calcBtnText}>احسب التكلفة فوراً</Text>
                    )}
                </TouchableOpacity>
            </View>
        )}

        {/* زرار التحليل */}
        {image && (
            <TouchableOpacity 
                style={[styles.calcBtn, loading && {backgroundColor: '#ccc'}]}
                onPress={analyzeImage}
                disabled={loading}
            >
                {loading ? (
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <ActivityIndicator color="#fff" style={{marginRight: 10}} />
                        <Text style={styles.calcBtnText}>جاري تحليل الأبعاد...</Text>
                    </View>
                ) : (
                    <Text style={styles.calcBtnText}>تحليل الصورة وتقدير التكلفة</Text>
                )}
            </TouchableOpacity>
        )}

        {/* المودال */}
        <Modal
            animationType="slide"
            transparent={true}
            visible={resultModal}
            onRequestClose={() => setResultModal(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>نتيجة التقدير المبدئي</Text>
                        <TouchableOpacity onPress={() => setResultModal(false)}>
                            <Ionicons name="close-circle" size={30} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* الملخص */}
                        <View style={styles.summaryBox}>
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryLabel}>المساحة المحسوبة</Text>
                                <Text style={styles.summaryValue}>{area} م²</Text>
                            </View>
                            <View style={[styles.summaryItem, {borderLeftWidth: 1, borderLeftColor: '#eee'}]}>
                                <Text style={styles.summaryLabel}>نوع التشطيب</Text>
                                <Text style={styles.summaryValue}>ألترا مودرن</Text>
                            </View>
                        </View>

                        {/* التكاليف */}
                        <Text style={styles.sectionTitle}>تفاصيل التكلفة (تقريبي)</Text>
                        
                        <View style={styles.costRow}>
                            <Text style={styles.costLabel}>تأسيس سباكة وكهرباء</Text>
                            <Text style={styles.costValue}>{formatMoney(costs.plumbing)} ج.م</Text>
                        </View>
                        <View style={styles.costRow}>
                            <Text style={styles.costLabel}>محارة وجبس بورد</Text>
                            <Text style={styles.costValue}>{formatMoney(costs.plaster)} ج.م</Text>
                        </View>
                        <View style={styles.costRow}>
                            <Text style={styles.costLabel}>أرضيات وسيراميك</Text>
                            <Text style={styles.costValue}>{formatMoney(costs.flooring)} ج.م</Text>
                        </View>
                        <View style={styles.costRow}>
                            <Text style={styles.costLabel}>دهانات وديكور</Text>
                            <Text style={styles.costValue}>{formatMoney(costs.paints)} ج.م</Text>
                        </View>
                        <View style={[styles.costRow, { borderBottomWidth: 0 }]}>
                            <Text style={styles.costLabel}>أبواب وشبابيك</Text>
                            <Text style={styles.costValue}>{formatMoney(costs.doors)} ج.م</Text>
                        </View>

                        {/* الإجمالي */}
                        <View style={styles.totalBox}>
                            <Text style={styles.totalLabel}>إجمالي التكلفة المتوقعة</Text>
                            <Text style={styles.totalValue}>{formatMoney(costs.total)} ج.م</Text>
                            <Text style={styles.note}>* الأسعار استرشادية وقد تختلف بعد المعاينة</Text>
                        </View>

                        <TouchableOpacity 
                            style={styles.actionBtn}
                            onPress={() => setResultModal(false)}
                        >
                            <Text style={styles.actionBtnText}>طلب معاينة وتسعير نهائي</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>

        </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40, alignItems: 'center' },
  headerIcon: { width: 80, height: 80, backgroundColor: "#FFF7ED", borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  
  title: { fontSize: 22, color: "#333", marginBottom: 10, fontFamily: 'Craft' },
  subtitle: { fontSize: 14, color: "#666", textAlign: "center", lineHeight: 22, marginBottom: 30, fontFamily: 'Craft' },
  
  uploadArea: {
    width: '100%', height: 180, 
    borderWidth: 2, borderColor: "#ccc", borderStyle: "dashed", borderRadius: 20,
    justifyContent: 'center', alignItems: 'center', backgroundColor: "#fff", marginBottom: 20,
    overflow: 'hidden'
  },
  uploadIconCircle: { width: 50, height: 50, backgroundColor: "#f3f4f6", borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  uploadText: { fontSize: 16, color: "#333", fontFamily: 'Craft' },
  uploadSubText: { fontSize: 12, color: "#999", marginTop: 5, fontFamily: 'Craft' },
  changeImageBtn: { position: 'absolute', bottom: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 },

  dividerContainer: { flexDirection: 'row-reverse', alignItems: 'center', width: '100%', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  dividerText: { marginHorizontal: 10, color: '#9ca3af', fontFamily: 'Craft', fontSize: 12 },

  manualInputContainer: { width: '100%', marginBottom: 20 },
  inputLabel: { textAlign: 'right', color: '#333', marginBottom: 8, fontFamily: 'Craft', fontSize: 14 },
  inputWrapper: { flexDirection: 'row-reverse', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 12, backgroundColor: '#fff', paddingHorizontal: 15, height: 50 },
  textInput: { flex: 1, textAlign: 'right', fontFamily: 'Craft', fontSize: 16, color: '#333', height: '100%' },
  unitText: { color: '#999', fontFamily: 'Craft', marginLeft: 10 },

  calcBtn: {
    width: '100%', backgroundColor: "#d97706", padding: 15, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
    shadowColor: "#d97706", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, elevation: 4
  },
  calcBtnText: { color: "#fff", fontSize: 16, fontFamily: 'Craft' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, height: '80%' },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, color: '#333', fontFamily: 'Craft' },
  
  summaryBox: { flexDirection: 'row-reverse', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 15, marginBottom: 25 },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#888', marginBottom: 5, fontFamily: 'Craft' },
  summaryValue: { fontSize: 18, color: '#d97706', fontFamily: 'Craft' },

  sectionTitle: { fontSize: 18, color: '#333', marginBottom: 15, textAlign: 'right', fontFamily: 'Craft' },
  costRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  costLabel: { fontSize: 15, color: '#555', fontFamily: 'Craft' },
  costValue: { fontSize: 15, color: '#333', fontFamily: 'Craft' },

  totalBox: { backgroundColor: '#333', borderRadius: 16, padding: 20, marginTop: 20, alignItems: 'center' },
  totalLabel: { color: '#ccc', fontSize: 14, marginBottom: 5, fontFamily: 'Craft' },
  totalValue: { color: '#fff', fontSize: 28, marginBottom: 5, fontFamily: 'Craft' },
  note: { color: '#888', fontSize: 10, fontFamily: 'Craft' },

  actionBtn: { backgroundColor: '#d97706', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 15 },
  actionBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Craft' },
});