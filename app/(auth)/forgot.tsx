import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ForgotScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");

  const handleSendOtp = () => {
    const egyptPhoneRegex = /^(010|011|012|015)\d{8}$/;
    if (!egyptPhoneRegex.test(phone)) {
      alert("من فضلك أدخل رقم موبايل مصري صحيح");
      return;
    }

    alert("تم إرسال كود التأكيد على رقمك");
    router.push({ pathname: "/reset-otp", params: { phone } });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>نسيت كلمة المرور؟</Text>
      <Text style={styles.subtitle}>أدخل رقم الموبايل لإرسال كود التفعيل</Text>

      <View style={styles.phoneContainer}>
        <Text style={styles.code}>+20</Text>
        <TextInput
          style={styles.phoneInput}
          placeholder="01XXXXXXXXX"
          keyboardType="number-pad"
          value={phone}
          onChangeText={setPhone}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSendOtp}>
        <Text style={styles.buttonText}>إرسال الكود</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
  subtitle: { textAlign: "center", color: "#777", marginBottom: 20 },
  phoneContainer: { flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 10 },
  code: { padding: 12 },
  phoneInput: { flex: 1 },
  button: { backgroundColor: "#d97706", padding: 14, borderRadius: 12, marginTop: 20 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
