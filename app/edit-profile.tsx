import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function EditProfileScreen() {
  const router = useRouter();
  const [name, setName] = useState("منصور أحمد");
  const [phone, setPhone] = useState("01012345678");

  const handleSave = () => {
    Alert.alert("تم", "تم تحديث البيانات بنجاح", [
        { text: "OK", onPress: () => router.back() }
    ]);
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
        />

        <Text style={styles.label}>رقم الهاتف</Text>
        <TextInput 
            value={phone} 
            onChangeText={setPhone} 
            style={styles.input} 
            keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>حفظ التغييرات</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 22, fontWeight: "bold", color: "#333" },
  backBtn: { padding: 5 },
  form: { marginTop: 20 },
  label: { fontSize: 14, color: "#666", marginBottom: 8, textAlign: "right" },
  input: { backgroundColor: "#f9fafb", padding: 15, borderRadius: 12, marginBottom: 20, textAlign: "right", borderWidth: 1, borderColor: "#e5e7eb" },
  saveBtn: { backgroundColor: "#d97706", padding: 15, borderRadius: 12, alignItems: "center" },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});