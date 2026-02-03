import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, StatusBar, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ContactScreen() {
  const router = useRouter();

  // 👇 عدل الروابط دي ببياناتك الحقيقية
  const CONTACT_LINKS = {
    phone: '+201034315835', // رقمك
    whatsapp: '+201034315835', // رقم الواتس
    facebook: 'https://www.facebook.com/mansourarchh', // 👈 حط لينك البيدج هنا
    instagram: 'https://www.instagram.com/mansour.arch', // 👈 حط لينك الانستا هنا
    location: 'https://maps.app.goo.gl/dXGUtKeqx4w4tBWLA' // لو عندك لوكيشن
  };

  const openLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(url); // محاولة الفتح حتى لو الفحص فشل (لبعض أجهزة الأندرويد)
      }
    } catch {
      Alert.alert("تنبيه", "لا يمكن فتح هذا التطبيق حالياً");
    }
  };

  const handleWhatsApp = () => {
    openLink(`whatsapp://send?phone=${CONTACT_LINKS.whatsapp}&text=مرحباً، أستفسر بخصوص خدمات التشطيب.`);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        
        {/* Header */}
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="chevron-back" size={28} color="#D4AF37" />
            </TouchableOpacity>
            <Text style={styles.title}>تواصل معنا</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
            
            {/* Hero Section */}
            <View style={styles.hero}>
                <MaterialCommunityIcons name="comment-quote-outline" size={60} color="#D4AF37" />
                <Text style={styles.heroTitle}>خلينا على تواصل</Text>
                <Text style={styles.heroSub}>تابعنا على السوشيال ميديا لأحدث أعمالنا، أو كلمنا مباشرة لأي استفسار.</Text>
            </View>

            {/* Quick Contact Actions */}
            <Text style={styles.sectionTitle}>اتصال مباشر</Text>
            
            <TouchableOpacity style={styles.card} onPress={handleWhatsApp}>
                <View style={[styles.iconBox, {backgroundColor: '#25D366'}]}>
                    <FontAwesome5 name="whatsapp" size={24} color="#fff" />
                </View>
                <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>واتساب</Text>
                    <Text style={styles.cardSub}>تحدث معنا مباشرة</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => openLink(`tel:${CONTACT_LINKS.phone}`)}>
                <View style={[styles.iconBox, {backgroundColor: '#D4AF37'}]}>
                    <Ionicons name="call" size={24} color="#000" />
                </View>
                <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>اتصال هاتفي</Text>
                    <Text style={styles.cardSub}>{CONTACT_LINKS.phone}</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color="#666" />
            </TouchableOpacity>

            {/* Social Media */}
            <Text style={styles.sectionTitle}>السوشيال ميديا</Text>

            <TouchableOpacity style={styles.card} onPress={() => openLink(CONTACT_LINKS.facebook)}>
                <View style={[styles.iconBox, {backgroundColor: '#1877F2'}]}>
                    <FontAwesome5 name="facebook-f" size={24} color="#fff" />
                </View>
                <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>فيسبوك</Text>
                    <Text style={styles.cardSub}>تابع صفحة Mansour Arch</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => openLink(CONTACT_LINKS.instagram)}>
                <View style={[styles.iconBox, {backgroundColor: '#E1306C'}]}>
                    <FontAwesome5 name="instagram" size={24} color="#fff" />
                </View>
                <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>انستجرام</Text>
                    <Text style={styles.cardSub}>شاهد معرض الصور والفيديوهات</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color="#666" />
            </TouchableOpacity>

        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1 }, 
    background: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, marginTop: 30 },
    backBtn: { marginRight: 15, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
    title: { color: '#fff', fontSize: 22, fontFamily: 'Craft', fontWeight: 'bold' },
    
    content: { padding: 20, paddingBottom: 50 },
    
    hero: { alignItems: 'center', marginBottom: 30, backgroundColor: '#1a1a1a', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#333' },
    heroTitle: { color: '#fff', fontSize: 20, fontFamily: 'Craft', fontWeight: 'bold', marginTop: 10 },
    heroSub: { color: '#888', fontSize: 14, fontFamily: 'Craft', textAlign: 'center', marginTop: 5, lineHeight: 22 },

    sectionTitle: { color: '#D4AF37', fontSize: 16, fontFamily: 'Craft', fontWeight: 'bold', marginBottom: 15, textAlign: 'right', marginTop: 10 },

    card: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#161616', padding: 15, borderRadius: 18, marginBottom: 15, borderWidth: 1, borderColor: '#252525' },
    iconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
    cardText: { flex: 1, alignItems: 'flex-end' }, // محاذاة النص لليمين
    cardTitle: { color: '#fff', fontSize: 16, fontFamily: 'Craft', fontWeight: 'bold' },
    cardSub: { color: '#666', fontSize: 12, fontFamily: 'Craft', marginTop: 2 },
});