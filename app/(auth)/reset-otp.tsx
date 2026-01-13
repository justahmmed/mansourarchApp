import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ResetOtpScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
  const [otp, setOtp] = useState("");

  const handleVerify = () => {
    if (otp.length !== 6) {
      alert("أدخل كود مكون من 6 أرقام");
      return;
    }

    router.replace("/new-password");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>كود التحقق</Text>
      <Text style={styles.subtitle}>تم إرسال كود إلى {phone}</Text>

      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={setOtp}
      />

      <TouchableOpacity style={styles.button} onPress={handleVerify}>
        <Text style={styles.buttonText}>تأكيد</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
  subtitle: { textAlign: "center", color: "#777", marginBottom: 20 },
  input: { backgroundColor: "#f1f5f9", padding: 14, borderRadius: 10, textAlign: "center" },
  button: { backgroundColor: "#d97706", padding: 14, borderRadius: 12, marginTop: 20 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
