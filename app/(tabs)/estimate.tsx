import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from "react"; // ضفتلك ده عشان يظبط الـ JSX
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function EstimateScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultModal, setResultModal] = useState(false);

  // دالة اختيار الصورة
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false, // لغينا القص زي ما طلبت
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setResultModal(false);
    }
  };

  // دالة المحاكاة
  const analyzeImage = () => {
    setLoading(true);
    // محاكاة وقت التحليل (3 ثواني)
    setTimeout(() => {
      setLoading(false);
      setResultModal(true);
    }, 3000);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerIcon}>
         <Ionicons name="sparkles" size={40} color="#d97706" />
      </View>
      
      <Text style={styles.title}>مُقدّر التكلفة الذكي</Text>
      <Text style={styles.subtitle}>
        ارفع صورة المخطط وهنحسبلك التكلفة {"\n"}
        <Text style={{ color: "#d97706", fontWeight: "bold" }}>بأسعار السوق المصري 2025</Text>
      </Text>

      {/* منطقة الرفع */}
      <TouchableOpacity style={styles.uploadArea} onPress={pickImage}>
        {image ? (
             <View style={{ width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden' }}>
                <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                <View style={styles.changeImageBtn}>
                    <Text style={{color: '#fff', fontSize: 12}}>تغيير الصورة</Text>
                </View>
             </View>
        ) : (
            <>
                <View style={styles.uploadIconCircle}>
                    <Ionicons name="cloud-upload-outline" size={30} color="#d97706" />
                </View>
                <Text style={styles.uploadText}>اضغط لرفع المخطط</Text>
                <Text style={styles.uploadSubText}>يقبل جميع الصيغ</Text>
            </>
        )}
      </TouchableOpacity>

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
                <Text style={styles.calcBtnText}>تحليل وتقدير التكلفة</Text>
            )}
          </TouchableOpacity>
      )}

      {/* المودال بتاع النتيجة */}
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
                    {/* ملخص المساحة */}
                    <View style={styles.summaryBox}>
                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>المساحة المقدرة</Text>
                            <Text style={styles.summaryValue}>120 م²</Text>
                        </View>
                        <View style={[styles.summaryItem, {borderLeftWidth: 1, borderLeftColor: '#eee'}]}>
                            <Text style={styles.summaryLabel}>نوع التشطيب</Text>
                            <Text style={styles.summaryValue}>ألترا مودرن</Text>
                        </View>
                    </View>

                    {/* جدول التكاليف */}
                    <Text style={styles.sectionTitle}>تفاصيل التكلفة (تقريبي)</Text>
                    
                    <View style={styles.costRow}>
                        <Text style={styles.costLabel}>تأسيس سباكة وكهرباء</Text>
                        <Text style={styles.costValue}>45,000 ج.م</Text>
                    </View>
                    <View style={styles.costRow}>
                        <Text style={styles.costLabel}>محارة وجبس بورد</Text>
                        <Text style={styles.costValue}>35,000 ج.م</Text>
                    </View>
                    <View style={styles.costRow}>
                        <Text style={styles.costLabel}>أرضيات وسيراميك</Text>
                        <Text style={styles.costValue}>55,000 ج.م</Text>
                    </View>
                    <View style={styles.costRow}>
                        <Text style={styles.costLabel}>دهانات وديكور</Text>
                        <Text style={styles.costValue}>25,000 ج.م</Text>
                    </View>
                    <View style={[styles.costRow, { borderBottomWidth: 0 }]}>
                        <Text style={styles.costLabel}>أبواب وشبابيك</Text>
                        <Text style={styles.costValue}>30,000 ج.م</Text>
                    </View>

                    {/* الإجمالي */}
                    <View style={styles.totalBox}>
                        <Text style={styles.totalLabel}>إجمالي التكلفة المتوقعة</Text>
                        <Text style={styles.totalValue}>190,000 ج.م</Text>
                        <Text style={styles.note}>* الأسعار قابلة للتغيير بناءً على المعاينة الفعلية</Text>
                    </View>

                    <TouchableOpacity 
                        style={styles.actionBtn}
                        onPress={() => {
                            setResultModal(false);
                        }}
                    >
                        <Text style={styles.actionBtnText}>طلب معاينة فعلية</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </View>
      </Modal>

      {/* المميزات (بتختفي لما يرفع صورة عشان الزحمة) */}
      {!image && (
        <View style={styles.featuresBox}>
            <Text style={styles.featuresTitle}>مميزات التحليل</Text>
            <View style={styles.featureItem}>
                <Text style={styles.featureText}>أسعار محدثة 2025-2026</Text>
                <Ionicons name="trending-up-outline" size={20} color="#d97706" />
            </View>
            <View style={styles.featureItem}>
                <Text style={styles.featureText}>تحليل تلقائي للمساحة</Text>
                <Ionicons name="home-outline" size={20} color="#d97706" />
            </View>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", paddingTop: 60, paddingHorizontal: 20, alignItems: 'center' },
  headerIcon: { width: 80, height: 80, backgroundColor: "#FFF7ED", borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#333", marginBottom: 10 },
  subtitle: { fontSize: 14, color: "#666", textAlign: "center", lineHeight: 22, marginBottom: 30 },
  
  uploadArea: {
    width: '100%', height: 220, 
    borderWidth: 2, borderColor: "#ccc", borderStyle: "dashed", borderRadius: 20,
    justifyContent: 'center', alignItems: 'center', backgroundColor: "#fff", marginBottom: 20,
    overflow: 'hidden'
  },
  uploadIconCircle: { width: 50, height: 50, backgroundColor: "#f3f4f6", borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  uploadText: { fontSize: 16, fontWeight: "bold", color: "#333" },
  uploadSubText: { fontSize: 12, color: "#999", marginTop: 5 },
  
  changeImageBtn: {
      position: 'absolute', bottom: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15
  },

  calcBtn: {
    width: '100%', backgroundColor: "#d97706", padding: 15, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
    shadowColor: "#d97706", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, elevation: 4
  },
  calcBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  featuresBox: { width: '100%', backgroundColor: "#FFF7ED", padding: 20, borderRadius: 16, marginBottom: 20 },
  featuresTitle: { fontSize: 16, fontWeight: "bold", color: "#d97706", textAlign: "center", marginBottom: 15 },
  featureItem: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 10 },
  featureText: { marginRight: 10, color: "#555", fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, height: '80%' },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  
  summaryBox: { flexDirection: 'row-reverse', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 15, marginBottom: 25 },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#888', marginBottom: 5 },
  summaryValue: { fontSize: 16, fontWeight: 'bold', color: '#d97706' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'right' },
  costRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  costLabel: { fontSize: 15, color: '#555' },
  costValue: { fontSize: 15, fontWeight: 'bold', color: '#333' },

  totalBox: { backgroundColor: '#333', borderRadius: 16, padding: 20, marginTop: 20, alignItems: 'center' },
  totalLabel: { color: '#ccc', fontSize: 14, marginBottom: 5 },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 5 },
  note: { color: '#888', fontSize: 10 },

  actionBtn: { backgroundColor: '#d97706', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 15 },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});