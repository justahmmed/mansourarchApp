import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
  TextInput, SafeAreaView, Dimensions, Platform, StatusBar,
  Modal, ActivityIndicator, Alert, ScrollView, RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import firestore from '@react-native-firebase/firestore';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../ctx'; 

const { width } = Dimensions.get('window');

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true,
  }),
});

const SERVICES = [
  { id: '1', title: 'تشطيب متكامل', icon: 'home-modern', color: '#D4AF37' },
  { id: '2', title: 'تصميم داخلي 3D', icon: 'palette-swatch', color: '#D4AF37' },
  { id: '3', title: 'تنسيق حدائق', icon: 'leaf', color: '#D4AF37' },
  { id: '4', title: 'معاينة مجانية', icon: 'map-marker-radius', color: '#D4AF37' },
  { id: '5', title: 'تصميم 2D', icon: 'floor-plan', color: '#D4AF37' },
  { id: '6', title: 'استشارات هندسية', icon: 'briefcase-account', color: '#D4AF37' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [userData, setUserData] = useState<any>(null);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [requestAddress, setRequestAddress] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [requestDate, setRequestDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUserData = useCallback(async () => {
    if (user) {
      try {
        const userDoc = await firestore().collection('users').doc(user.uid).get();
        const data = userDoc.data();
        setUserData(data);
        if (data?.address) setRequestAddress(data.address);
        
        registerForPushNotificationsAsync().then(token => {
          if (token) {
            firestore().collection('users').doc(user.uid).update({ pushToken: token })
              .catch(err => console.log("Token Save Error", err));
          }
        });
      } catch (error) { console.log("Error fetching user data", error); }
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => { fetchUserData(); }, [fetchUserData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUserData().then(() => setRefreshing(false));
  }, [fetchUserData]);

  async function registerForPushNotificationsAsync() {
    let token;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 250, 250, 250], lightColor: '#FF231F7C',
      });
    }
    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') return;
      try {
        const tokenData = await Notifications.getExpoPushTokenAsync();
        token = tokenData.data;
      } catch (e) { console.log(e); }
    }
    return token;
  }

  const handleServiceClick = (service: any) => {
    setSelectedService(service);
    if (userData?.address) setRequestAddress(userData.address);
    setRequestNotes('');
    setRequestDate(new Date());
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) setRequestDate(selectedDate);
  };

  const submitBooking = async () => {
    if (!requestAddress) { Alert.alert("تنبيه", "يرجى كتابة العنوان بالتفصيل"); return; }

    if (selectedService.id === '4') { 
       const dayOfWeek = requestDate.getDay(); 
       const isUserVIP = userData?.isPremium === true || userData?.isPremium === "true";

       if (dayOfWeek !== 4 && !isUserVIP) {
           Alert.alert("عفواً ✋", "المعاينة المجانية متاحة لغير المشتركين أيام الخميس فقط.\n\nعميلنا المميز (VIP) يمكنه الحجز في أي وقت.",
               [{ text: "فهمت", style: "cancel" }]
           );
           return;
       }
    }

    setBookingLoading(true);
    try {
        await firestore().collection('requests').add({
            userId: user?.uid,
            userName: userData?.name || user?.displayName,
            userPhone: userData?.phone || user?.phoneNumber,
            serviceType: selectedService.title,
            address: requestAddress,
            details: requestNotes,
            preferredDate: requestDate.toISOString(),
            status: 'pending',
            createdAt: firestore.FieldValue.serverTimestamp()
        });
        setBookingLoading(false);
        setSelectedService(null);
        
        // ✅ تم تصحيح المسار هنا ليطابق اسم الملف عندك
        Alert.alert("تم الحجز بنجاح ✅", "يمكنك متابعة حالة طلبك من صفحة الطلبات.", [
            { text: "متابعة الطلب", onPress: () => router.push('/(tabs)/my-requests' as any) },
            { text: "حسناً", style: "cancel" }
        ]);

    } catch {
        setBookingLoading(false);
        Alert.alert("خطأ", "تأكد من الاتصال بالإنترنت وحاول مرة أخرى.");
    }
  };

  const renderServiceItem = ({ item }: { item: typeof SERVICES[0] }) => (
    <TouchableOpacity style={styles.serviceCard} activeOpacity={0.7} onPress={() => handleServiceClick(item)}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name={item.icon as any} size={32} color="#D4AF37" />
      </View>
      <Text style={styles.serviceTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <View style={styles.topBar}>
        <View style={styles.userSection}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.avatarBorder}>
            {userData?.profileImage ? (
                <Image source={{ uri: userData.profileImage }} style={styles.avatar} />
            ) : (
                <View style={[styles.avatar, {backgroundColor: '#333', justifyContent: 'center', alignItems: 'center'}]}>
                    <Text style={{color: '#D4AF37', fontSize: 24, fontWeight: 'bold', fontFamily: 'Craft'}}>M</Text>
                </View>
            )}
          </TouchableOpacity>
          <View style={styles.welcomeTextContainer}>
            <Text style={styles.greeting}>مرحباً بك،</Text>
            <Text style={styles.brandName}>{userData?.name || 'يا هندسة'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/notifications' as any)}>
          <Ionicons name="notifications-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/(tabs)/estimate' as any)} style={styles.aiHeroContainer}>
        <LinearGradient colors={['#D4AF37', '#B8860B', '#8A6D3B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.aiGradient}>
          <View style={styles.aiContent}>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={12} color="#D4AF37" />
              <Text style={styles.aiBadgeText}>ذكاء اصطناعي</Text>
            </View>
            <Text style={styles.aiTitle}>احسب تكلفة شقتك</Text>
            <Text style={styles.aiSubtitle}>تقدير فوري للخامات والمصنعيات بدقة عالية</Text>
            <View style={styles.aiButton}>
              <Text style={styles.aiButtonText}>ابدأ الآن</Text>
              <Ionicons name="chevron-forward" size={16} color="#000" />
            </View>
          </View>
          <MaterialCommunityIcons name="robot-confused-outline" size={100} color="rgba(0,0,0,0.1)" style={styles.aiBgIcon} />
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>خدماتنا</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <FlatList
          data={SERVICES}
          renderItem={renderServiceItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.columnWrapper}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D4AF37" />}
        />

        <Modal visible={!!selectedService} animationType="slide" transparent={true} onRequestClose={() => setSelectedService(null)}>
          <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>حجز {selectedService?.title}</Text>
                      <TouchableOpacity onPress={() => setSelectedService(null)}>
                          <Ionicons name="close-circle" size={30} color="#666" />
                      </TouchableOpacity>
                  </View>

                  {selectedService?.id === '4' && !userData?.isPremium && (
                      <View style={styles.warningBox}>
                          <Text style={styles.warningText}>💡 المعاينة المجانية متاحة أيام الخميس فقط.</Text>
                      </View>
                  )}

                  <ScrollView showsVerticalScrollIndicator={false}>
                      <Text style={styles.label}>تاريخ الزيارة</Text>
                      <TouchableOpacity style={styles.inputField} onPress={() => setShowDatePicker(true)}>
                          <Text style={styles.inputText}>
                               {requestDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </Text>
                          <Ionicons name="calendar" size={20} color="#D4AF37" />
                      </TouchableOpacity>
                      {showDatePicker && (
                          <DateTimePicker value={requestDate} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onDateChange} minimumDate={new Date()} />
                      )}

                      <Text style={styles.label}>العنوان</Text>
                      <TextInput style={styles.textInputStyle} placeholder="أدخل عنوانك بالتفصيل" placeholderTextColor="#999" value={requestAddress} onChangeText={setRequestAddress} />

                      <Text style={styles.label}>ملاحظات</Text>
                      <TextInput style={[styles.textInputStyle, {height: 100, textAlignVertical: 'top'}]} placeholder="أي تفاصيل إضافية..." placeholderTextColor="#999" multiline value={requestNotes} onChangeText={setRequestNotes} />

                      <TouchableOpacity style={styles.submitBtn} onPress={submitBooking} disabled={bookingLoading}>
                          {bookingLoading ? <ActivityIndicator color="#000" /> : <Text style={styles.submitBtnText}>تأكيد الطلب</Text>}
                      </TouchableOpacity>
                  </ScrollView>
              </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

// ✅ دي الستايلات الكاملة اللي هتشيل كل الخطوط الحمراء
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#000' },
  container: { flex: 1, backgroundColor: '#000' },
  listContent: { paddingBottom: 30 },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 10 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, marginTop: 10 },
  userSection: { flexDirection: 'row', alignItems: 'center' },
  avatarBorder: { padding: 2, borderRadius: 25, borderWidth: 1, borderColor: '#D4AF37' },
  avatar: { width: 45, height: 45, borderRadius: 22.5 },
  welcomeTextContainer: { marginLeft: 12 },
  greeting: { color: '#888', fontSize: 12, fontFamily: 'Craft' },
  brandName: { color: '#fff', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },
  iconBtn: { width: 45, height: 45, backgroundColor: '#1a1a1a', borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  aiHeroContainer: { borderRadius: 25, overflow: 'hidden', marginBottom: 25, elevation: 10, shadowColor: '#D4AF37', shadowOpacity: 0.3, shadowRadius: 10 },
  aiGradient: { padding: 25, flexDirection: 'row', position: 'relative' },
  aiContent: { flex: 1, zIndex: 1 },
  aiBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#000', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  aiBadgeText: { color: '#D4AF37', fontSize: 10, fontWeight: 'bold', marginLeft: 5, fontFamily: 'Craft' },
  aiTitle: { color: '#000', fontSize: 24, fontWeight: 'bold', marginBottom: 5, fontFamily: 'Craft' },
  aiSubtitle: { color: '#333', fontSize: 13, marginBottom: 15, lineHeight: 18, fontFamily: 'Craft' },
  aiButton: { backgroundColor: '#000', flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12 },
  aiButtonText: { color: '#D4AF37', fontWeight: 'bold', marginRight: 5, fontFamily: 'Craft' },
  aiBgIcon: { position: 'absolute', right: -10, bottom: -10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: 'Craft' },
  seeAll: { color: '#D4AF37', fontSize: 14, fontFamily: 'Craft' },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: 20 },
  serviceCard: { width: (width - 60) / 2, backgroundColor: '#1a1a1a', borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  iconContainer: { width: 60, height: 60, backgroundColor: 'rgba(212, 175, 55, 0.05)', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  serviceTitle: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center', fontFamily: 'Craft' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', backgroundColor: '#1a1a1a', borderRadius: 25, padding: 25, borderWidth: 1, borderColor: '#333' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { color: '#D4AF37', fontSize: 20, fontFamily: 'Craft', fontWeight: 'bold' },
  label: { color: '#ccc', fontFamily: 'Craft', marginBottom: 8, marginTop: 15 },
  inputField: { backgroundColor: '#333', borderRadius: 12, padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textInputStyle: { backgroundColor: '#333', borderRadius: 12, padding: 15, color: '#fff', fontFamily: 'Craft', textAlign: 'right' },
  inputText: { color: '#fff', fontFamily: 'Craft' },
  warningBox: { backgroundColor: 'rgba(212, 175, 55, 0.1)', padding: 10, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#D4AF37' },
  warningText: { color: '#D4AF37', fontSize: 12, fontFamily: 'Craft', textAlign: 'center' },
  submitBtn: { backgroundColor: '#D4AF37', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 30 },
  submitBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16, fontFamily: 'Craft' }
});