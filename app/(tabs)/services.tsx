import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

// ✅ نفس قائمة الخدمات المحدثة
const SERVICES_DATA = [
  { 
    id: '1', 
    title: 'تشطيب متكامل', 
    desc: 'من الطوب للمفتاح بأعلى جودة',
    icon: 'home-modern', 
    color: '#D4AF37' 
  },
  { 
    id: '2', 
    title: 'تصميم داخلي 3D', 
    desc: 'شاهد شقتك قبل التنفيذ',
    icon: 'palette-swatch', 
    color: '#D4AF37' 
  },
  { 
    id: '3', 
    title: 'تنسيق حدائق', 
    desc: 'تصميم وتنفيذ اللاندسكيب',
    icon: 'leaf', 
    color: '#D4AF37' 
  },
  { 
    id: '4', 
    title: 'معاينة مجانية', 
    desc: 'احجز موعدك (الخميس فقط مجاناً)',
    icon: 'map-marker-radius', 
    color: '#D4AF37' 
  },
  { 
    id: '5', 
    title: 'تصميم 2D', 
    desc: 'مخططات هندسية دقيقة',
    icon: 'floor-plan', 
    color: '#D4AF37' 
  },
  { 
    id: '6', 
    title: 'استشارات هندسية', 
    desc: 'حلول ذكية لمساحتك',
    icon: 'briefcase-account', 
    color: '#D4AF37' 
  },
];

export default function ServicesScreen() {
  const router = useRouter();

  const handleRequest = (service: any) => {
    // 💡 بما أن الحجز من الـ Home، هنرجع للرئيسية
    router.push('/(tabs)'); 
  };

  const renderServiceItem = ({ item }: { item: typeof SERVICES_DATA[0] }) => (
    <TouchableOpacity 
      style={styles.serviceCard}
      activeOpacity={0.8}
      onPress={() => handleRequest(item)}
    >
      <LinearGradient
        colors={['#1a1a1a', '#0f0f0f']}
        style={styles.cardGradient}
      >
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={item.icon as any} size={32} color="#D4AF37" />
        </View>
        <Text style={styles.serviceTitle}>{item.title}</Text>
        <Text style={styles.serviceDesc}>{item.desc}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.moreText}>اطلب الخدمة</Text>
          <Ionicons name="chevron-back" size={14} color="#D4AF37" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>خدماتنا</Text>
          <Text style={styles.headerSubtitle}>حلول متكاملة لتشطيب وتجهيز منزلك</Text>
        </View>

        <FlatList
          data={SERVICES_DATA}
          renderItem={renderServiceItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.columnWrapper}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  header: { padding: 25, paddingTop: 30 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold', fontFamily: 'Craft' },
  headerSubtitle: { color: '#888', fontSize: 14, marginTop: 5, fontFamily: 'Craft' },
  listContent: { paddingBottom: 100 },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: 20 },
  
  serviceCard: {
    width: (width - 55) / 2,
    marginBottom: 15,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
    elevation: 5,
    shadowColor: '#D4AF37',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardGradient: {
    padding: 20,
    height: 200,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 55,
    height: 55,
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  serviceTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Craft'
  },
  serviceDesc: {
    color: '#666',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
    fontFamily: 'Craft'
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  moreText: {
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 5,
    fontFamily: 'Craft'
  },
});