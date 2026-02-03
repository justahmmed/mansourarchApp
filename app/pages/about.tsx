import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function AboutScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="chevron-back" size={28} color="#D4AF37" /></TouchableOpacity>
            <Text style={styles.title}>عن F&M للديكور</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
             <View style={styles.logoContainer}>
                <MaterialCommunityIcons name="home-city" size={80} color="#D4AF37" />
                <Text style={styles.brandName}>Mansour Arch</Text>
             </View>
             <Text style={styles.text}>
                نحن شركة رائدة في مجال التشطيبات والديكور الداخلي والخارجي. نهدف لتحويل وحدتك السكنية إلى تحفة فنية باستخدام أحدث تقنيات التصميم والتنفيذ.
             </Text>
             <Text style={styles.text}>
                خبرة أكثر من 10 سنوات في السوق المصري، ونفتخر بتنفيذ أكثر من 500 مشروع ناجح في مختلف المحافظات.
             </Text>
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
    content: { padding: 20 },
    logoContainer: { alignItems: 'center', marginBottom: 30 },
    brandName: { color: '#D4AF37', fontSize: 28, fontFamily: 'Craft', fontWeight: 'bold', marginTop: 10 },
    text: { color: '#ccc', fontSize: 16, fontFamily: 'Craft', lineHeight: 26, textAlign: 'right', marginBottom: 20 }
});