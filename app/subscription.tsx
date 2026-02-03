import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView, StatusBar } from 'react-native';
import { useAuth } from './ctx';
import { LinearGradient } from 'expo-linear-gradient';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const SUPPORT_PHONE = "201034315835"; 

  const copyUserId = async () => {
    if (user?.uid) {
      await Clipboard.setStringAsync(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubscribe = (type: 'pack' | 'premium') => {
    if (!user?.uid) return;
    let message = type === 'pack' 
      ? `مرحباً، أرغب في شحن باقة (10 مقايسات) بـ 100 جنيه.%0A%0Aرقم المستخدم:%0A${user.uid}`
      : `مرحباً، أرغب في الاشتراك في الباقة الاحترافية (Pro) بـ 200 جنيه.%0A%0Aرقم المستخدم:%0A${user.uid}`;
    
    Linking.openURL(`whatsapp://send?phone=${SUPPORT_PHONE}&text=${message}`).catch(() => Alert.alert("خطأ", "واتساب غير مثبت"));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <ScrollView contentContainerStyle={{paddingBottom: 40}}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
               <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>الباقات والاشتراكات 💎</Text>
          </View>

          <View style={styles.hero}>
             <Text style={styles.heroTitle}>استثمر في شغلك</Text>
             <Text style={styles.heroSub}>اختار الخطة اللي تناسب حجم عملك</Text>
          </View>

          {/* باقة التوفير */}
          <View style={styles.card}>
             <View style={styles.badge}><Text style={styles.badgeText}>الأكثر طلباً 🔥</Text></View>
             <Text style={styles.cardTitle}>باقة التوفير</Text>
             <View style={styles.priceContainer}>
                 <Text style={styles.price}>100</Text><Text style={styles.currency}>ج.م</Text>
             </View>
             <Text style={styles.subPrice}>10 مقايسات كاملة</Text>
             <View style={styles.divider} />
             <View style={styles.featureRow}><Ionicons name="checkmark-circle" size={18} color="#D4AF37" /><Text style={styles.featureText}>صلاحية مدى الحياة</Text></View>
             <View style={styles.featureRow}><Ionicons name="checkmark-circle" size={18} color="#D4AF37" /><Text style={styles.featureText}>دعم فني سريع</Text></View>
             <TouchableOpacity style={styles.btn} onPress={() => handleSubscribe('pack')}>
                 <Text style={styles.btnText}>شحن الآن</Text>
             </TouchableOpacity>
          </View>

          {/* باقة المحترفين */}
          <View style={[styles.card, {borderColor: '#D4AF37', borderWidth: 2, backgroundColor: '#0f0f0f'}]}>
             <View style={[styles.badge, {backgroundColor: '#D4AF37'}]}><Text style={[styles.badgeText, {color: '#000'}]}>VIP 👑</Text></View>
             <Text style={styles.cardTitle}>اشتراك المحترفين</Text>
             <View style={styles.priceContainer}>
                 <Text style={styles.price}>200</Text><Text style={styles.currency}>ج.م</Text><Text style={{fontSize:12, color:'#888'}}>/شهر</Text>
             </View>
             <Text style={styles.subPrice}>عدد لا نهائي من المقايسات</Text>
             <View style={styles.divider} />
             <View style={styles.featureRow}><Ionicons name="checkmark-circle" size={18} color="#D4AF37" /><Text style={styles.featureText}>حجز معاينات مفتوح</Text></View>
             <View style={styles.featureRow}><Ionicons name="checkmark-circle" size={18} color="#D4AF37" /><Text style={styles.featureText}>أولوية في التنفيذ</Text></View>
             <TouchableOpacity style={[styles.btn, {backgroundColor: '#D4AF37'}]} onPress={() => handleSubscribe('premium')}>
                 <Text style={[styles.btnText, {color: '#000'}]}>اشتراك شهري</Text>
             </TouchableOpacity>
          </View>

          <View style={styles.idBox}>
             <Text style={styles.idLabel}>رقم المستخدم (ID) للدفع:</Text>
             <TouchableOpacity style={styles.copyRow} onPress={copyUserId}>
                <Text style={styles.idValue}>{user?.uid}</Text>
                <Ionicons name={copied ? "checkmark" : "copy-outline"} size={20} color="#D4AF37" />
             </TouchableOpacity>
          </View>

        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  header: { padding: 20, paddingTop: 30, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  closeBtn: { padding: 8, backgroundColor: '#1a1a1a', borderRadius: 20, borderWidth: 1, borderColor: '#333' },
  headerTitle: { color: '#fff', fontSize: 18, fontFamily: 'Craft', fontWeight: 'bold' },
  
  hero: { alignItems: 'center', marginBottom: 20, marginTop: 10 },
  heroTitle: { color: '#D4AF37', fontSize: 24, fontFamily: 'Craft', fontWeight: 'bold' },
  heroSub: { color: '#888', fontSize: 14, fontFamily: 'Craft', marginTop: 5 },
  
  card: { backgroundColor: '#1a1a1a', marginHorizontal: 20, marginBottom: 20, padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#333', elevation: 3 },
  badge: { position: 'absolute', top: -10, left: 20, backgroundColor: '#333', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: '#444' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold', fontFamily: 'Craft' },
  
  cardTitle: { color: '#fff', fontSize: 20, fontFamily: 'Craft', fontWeight: 'bold', marginTop: 10, textAlign: 'right' },
  priceContainer: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: 5, marginTop: 5 },
  price: { color: '#D4AF37', fontSize: 32, fontFamily: 'Craft', fontWeight: 'bold' },
  currency: { color: '#888', fontSize: 16, fontFamily: 'Craft' },
  subPrice: { color: '#666', fontSize: 12, fontFamily: 'Craft', textAlign: 'right' },
  
  divider: { height: 1, backgroundColor: '#333', marginVertical: 15 },
  
  featureRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 8 },
  featureText: { color: '#ccc', fontSize: 14, fontFamily: 'Craft' },
  
  btn: { padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 20, backgroundColor: '#252525', borderWidth: 1, borderColor: '#D4AF37' },
  btnText: { color: '#D4AF37', fontSize: 16, fontFamily: 'Craft', fontWeight: 'bold' },
  
  idBox: { alignItems: 'center', padding: 20, marginTop: 10 },
  idLabel: { color: '#888', marginBottom: 10, fontFamily: 'Craft' },
  copyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a1a', padding: 15, borderRadius: 10, gap: 10, borderWidth: 1, borderColor: '#333' },
  idValue: { color: '#fff', fontSize: 12, fontFamily: 'System' },
});