import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function OtpScreen() {
  const router = useRouter();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputs = useRef<(TextInput | null)[]>([]);

  const handleChange = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleConfirm = () => {
    if (code.some((c) => c === "")) {
      alert("من فضلك أدخل رمز التحقق كامل");
      return;
    }

    // هنا بعد التحقق هنوديه لتغيير الباسورد أو الخدمات
    router.replace("/services");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>تأكيد الرقم</Text>
      <Text style={styles.subtitle}>تم إرسال رمز التحقق إلى رقمك</Text>

      <View style={styles.otpRow}>
        {code.map((value, i) => (
          <TextInput
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            style={styles.otpInput}
            keyboardType="number-pad"
            maxLength={1}
            value={value}
            onChangeText={(text) => handleChange(text, i)}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleConfirm}>
        <Text style={styles.buttonText}>تأكيد</Text>
      </TouchableOpacity>

      <TouchableOpacity>
        <Text style={styles.resend}>لم تستلم الرمز؟ إعادة الإرسال</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    color: "#777",
    marginBottom: 40,
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  otpInput: {
    width: 45,
    height: 55,
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 20,
  },
  button: {
    backgroundColor: "#d97706",
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  resend: {
    textAlign: "center",
    color: "#f97316",
  },
});
