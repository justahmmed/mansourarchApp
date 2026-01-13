import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { updateProfile } from "firebase/auth"; // 👇 استدعاء دالة التحديث
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth } from "../firebaseConfig"; // 👇 استدعاء الأوث

export default function EditProfileScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const [name, setName] = useState(user?.displayName || "");
  const [loading, setLoading] = useState(false);

  // تحديث الاسم فعلياً في الفايربيس
  const handleSave = async () => {
    if (!name.trim()) {
        Alert.alert("تنبيه", "من فضلك اكتب الاسم");
        return;
    }

    setLoading(true);
    try {
        if (user) {
            await updateProfile(user, {
                displayName: name
            });
            setLoading(false);
            Alert.alert("نجاح", "تم تحديث الاسم بنجاح ✅", [
                { text: "OK", onPress: () => router.back() } // ارجع للخلف عشان تشوف الاسم الجديد
            ]);
        }
    } catch (error: any) {
        setLoading(false);
        Alert.alert("خطأ", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>تعديل البيانات</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>الاسم بالكامل</Text>
        <TextInput 
            value={name} 
            onChangeText={setName} 
            style={styles.input} 
            placeholder="اكتب اسمك هنا"
        />

        <Text style={styles.label}>البريد الإلكتروني (لا يمكن تعديله)</Text>
        <TextInput 
            value={user?.email || ""} 
            editable={false}
            style={[styles.input, {backgroundColor: '#eee', color: '#999'}]} 
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.saveText}>حفظ التغييرات</Text>
            )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 22, color: "#333", fontFamily: 'Craft' },
  backBtn: { padding: 5 },
  form: { marginTop: 20 },
  label: { fontSize: 14, color: "#666", marginBottom: 8, textAlign: "right", fontFamily: 'Craft' },
  input: { 
    backgroundColor: "#f9fafb", 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 20, 
    textAlign: "right", 
    borderWidth: 1, 
    borderColor: "#e5e7eb",
    fontFamily: 'Craft' 
  },
  saveBtn: { backgroundColor: "#d97706", padding: 15, borderRadius: 12, alignItems: "center" },
  saveText: { color: "#fff", fontSize: 16, fontFamily: 'Craft' },
});