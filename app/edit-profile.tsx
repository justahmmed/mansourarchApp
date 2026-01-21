import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebaseConfig'; // تأكد من المسار

export default function EditProfileScreen() {
  const router = useRouter();
  const user = auth.currentUser;
  
  const [name, setName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name) { Alert.alert("خطأ", "الاسم لا يمكن أن يكون فارغاً"); return; }
    setLoading(true);
    try {
      if (user) {
        // 1. تحديث في Auth
        await updateProfile(user, { displayName: name });
        // 2. تحديث في Firestore
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { name: name });
        
        Alert.alert("تم", "تم تحديث البيانات بنجاح", [{ text: "تم", onPress: () => router.back() }]);
      }
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء التحديث");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-forward" size={24} color="#333" /></TouchableOpacity>
        <Text style={styles.title}>تعديل البيانات</Text>
        <View style={{width: 24}}/>
      </View>
      <View style={{padding: 20}}>
        <Text style={styles.label}>الاسم بالكامل</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} textAlign="right" />
        <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>حفظ التغييرات</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 40 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingHorizontal: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 15 },
  title: { fontSize: 18, fontFamily: 'Craft' },
  label: { fontFamily: 'Craft', textAlign: 'right', marginBottom: 10, marginTop: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, fontFamily: 'Craft', fontSize: 16 },
  btn: { backgroundColor: '#d97706', padding: 15, borderRadius: 10, marginTop: 30, alignItems: 'center' },
  btnText: { color: '#fff', fontFamily: 'Craft', fontSize: 16 }
});