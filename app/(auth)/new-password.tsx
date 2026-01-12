import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function NewPasswordScreen() {
  const router = useRouter();
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");

  const handleSave = () => {
    if (pass1.length < 6) {
      alert("كلمة المرور ضعيفة");
      return;
    }

    if (pass1 !== pass2) {
      alert("كلمتا المرور غير متطابقتين");
      return;
    }

    alert("تم تغيير كلمة المرور بنجاح");
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>تعيين كلمة مرور جديدة</Text>

      <TextInput
        style={styles.input}
        placeholder="كلمة المرور الجديدة"
        secureTextEntry
        value={pass1}
        onChangeText={setPass1}
      />
      <TextInput
        style={styles.input}
        placeholder="تأكيد كلمة المرور"
        secureTextEntry
        value={pass2}
        onChangeText={setPass2}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>حفظ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  input: { backgroundColor: "#777777ff", padding: 14, borderRadius: 10, marginBottom: 12 },
  button: { backgroundColor: "#d97706", padding: 14, borderRadius: 12 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
