import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";

// 👇 استدعاءات الفايربيس الضرورية
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
// @ts-ignore
import { auth } from '../firebaseConfig'; // مسار الكونفيج (نقطتين عشان جوه app)

export default function ChangePasswordScreen() {
  const router = useRouter();

  // 1. متغيرات لتخزين البيانات
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    // 2. التحقق من صحة البيانات
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("تنبيه", "من فضلك املأ جميع الحقول");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("خطأ", "كلمة المرور الجديدة غير متطابقة");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("تنبيه", "كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setLoading(true);

    try {
      const user = auth.currentUser;
      
      if (user && user.email) {
        // 3. إعادة المصادقة (لازم نتأكد إن الباسورد القديم صح)
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);

        // 4. تحديث كلمة المرور
        await updatePassword(user, newPassword);

        setLoading(false);
        Alert.alert("نجاح ✅", "تم تغيير كلمة المرور بنجاح", [
            { text: "تم", onPress: () => router.back() }
        ]);
      } else {
        setLoading(false);
        Alert.alert("خطأ", "لم يتم العثور على بيانات المستخدم");
      }

    } catch (error: any) {
      setLoading(false);
      console.log(error);
      
      // رسائل خطأ مخصصة
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        Alert.alert("خطأ", "كلمة المرور الحالية غير صحيحة");
      } else if (error.code === 'auth/weak-password') {
        Alert.alert("تنبيه", "كلمة المرور ضعيفة جداً");
      } else if (error.code === 'auth/requires-recent-login') {
         Alert.alert("تنبيه", "يرجى تسجيل الخروج والدخول مرة أخرى للمتابعة");
      } else {
        Alert.alert("خطأ", "حدث خطأ أثناء التحديث: " + error.message);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* الهيدر */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>تغيير كلمة المرور</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>كلمة المرور الحالية</Text>
        <TextInput 
            placeholder="••••••" 
            style={styles.input} 
            secureTextEntry 
            textAlign="right" 
            placeholderTextColor="#aaa"
            value={currentPassword}
            onChangeText={setCurrentPassword}
        />

        <Text style={styles.label}>كلمة المرور الجديدة</Text>
        <TextInput 
            placeholder="••••••" 
            style={styles.input} 
            secureTextEntry 
            textAlign="right" 
            placeholderTextColor="#aaa"
            value={newPassword}
            onChangeText={setNewPassword}
        />

        <Text style={styles.label}>تأكيد كلمة المرور</Text>
        <TextInput 
            placeholder="••••••" 
            style={styles.input} 
            secureTextEntry 
            textAlign="right" 
            placeholderTextColor="#aaa"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
        />

        <TouchableOpacity style={styles.btn} onPress={handleUpdate} disabled={loading}>
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.btnText}>تحديث كلمة المرور</Text>
            )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { 
    flexDirection: 'row-reverse', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  backBtn: {
    padding: 5,
  },
  title: { fontSize: 20, fontWeight: "bold", color: '#333' },
  form: { padding: 20, marginTop: 10 },
  label: { fontSize: 14, color: '#666', marginBottom: 8, textAlign: 'right', fontWeight: '600' },
  input: { 
    backgroundColor: "#F9F9F9", 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#eee',
    fontSize: 16,
    color: '#333'
  },
  btn: { 
    backgroundColor: "#d97706", 
    padding: 18, 
    borderRadius: 12, 
    alignItems: "center", 
    marginTop: 10,
    shadowColor: "#d97706",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
});