import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function FAQScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="chevron-back" size={28} color="#D4AF37" /></TouchableOpacity>
            <Text style={styles.title}>الأسئلة الشائعة</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.item}>
                <Text style={styles.q}>س: ما هي تكلفة المعاينة؟</Text>
                <Text style={styles.a}>ج: المعاينة مجانية تماماً أيام الخميس، وللمشتركين في الباقات المميزة في أي وقت.</Text>
            </View>
            <View style={styles.item}>
                <Text style={styles.q}>س: هل يوجد تقسيط؟</Text>
                <Text style={styles.a}>ج: نعم، نوفر أنظمة سداد مرنة تناسب جميع الميزانيات على مراحل التنفيذ.</Text>
            </View>
             <View style={styles.item}>
                <Text style={styles.q}>س: كم تستغرق مدة التشطيب؟</Text>
                <Text style={styles.a}>ج: تعتمد المدة على المساحة ومستوى التشطيب، ولكن في المتوسط تتراوح من شهرين إلى 3 أشهر.</Text>
            </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}
const styles = StyleSheet.create({
    container: { flex: 1 }, background: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, marginTop: 30 },
    backBtn: { marginRight: 15, padding: 5, backgroundColor: '#222', borderRadius: 20 },
    title: { color: '#fff', fontSize: 22, fontFamily: 'Craft', fontWeight: 'bold' },
    content: { padding: 20, gap: 15 },
    item: { backgroundColor: '#222', padding: 15, borderRadius: 15, marginBottom: 10 },
    q: { color: '#D4AF37', fontSize: 16, fontFamily: 'Craft', fontWeight: 'bold', textAlign: 'right', marginBottom: 5 },
    a: { color: '#ccc', fontSize: 14, fontFamily: 'Craft', textAlign: 'right', lineHeight: 20 }
});