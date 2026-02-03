import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  SafeAreaView
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function ResetOtpScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
  
  // استخدام مصفوفة للـ OTP عشان نعمل 6 خانات شكلهم شيك
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // التركيز التلقائي على أول خانة
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // نقل التركيز للخانة التالية
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // الرجوع للخانة السابقة عند المسح
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      alert("برجاء إدخال الكود كاملاً (6 أرقام)");
      return;
    }

    // هنا المفروض تتأكد من الكود مع الفايربيس، بس هنمشيها توجيه دلوقتي زي كودك
    router.replace("/(auth)/new-password");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000', '#1a1a1a']} style={styles.background}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          {/* زر الرجوع */}
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={28} color="#D4AF37" />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="lock-reset" size={45} color="#D4AF37" />
            </View>
            <Text style={styles.title}>كود التحقق</Text>
            <Text style={styles.subtitle}>
              تم إرسال رمز التحقق إلى الرقم{'\n'}
              <Text style={styles.phoneHighlight}>{phone}</Text>
            </Text>
          </View>

          {/* OTP Inputs (6 خانات) */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputRefs.current[index] = ref; }}
                style={[styles.otpInput, digit !== '' && styles.otpInputActive]}
                maxLength={1}
                keyboardType="number-pad"
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                placeholder="-"
                placeholderTextColor="#333"
                selectionColor="#D4AF37"
              />
            ))}
          </View>

          {/* Verify Button */}
          <TouchableOpacity 
            style={styles.verifyButton}
            onPress={handleVerify}
            activeOpacity={0.8}
          >
            <Text style={styles.verifyButtonText}>تأكيد الرمز</Text>
          </TouchableOpacity>

          {/* Resend */}
          <TouchableOpacity style={styles.resendButton}>
            <Text style={styles.resendText}>لم يصلك الرمز؟ </Text>
            <Text style={styles.resendLink}>إعادة إرسال</Text>
          </TouchableOpacity>

        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { flex: 1 },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  
  backButton: { 
    position: 'absolute', 
    top: 20, 
    left: 20, 
    zIndex: 10,
    width: 45, 
    height: 45, 
    borderRadius: 22.5, 
    backgroundColor: '#1a1a1a', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#333' 
  },

  header: { alignItems: 'center', marginBottom: 40 },
  
  iconCircle: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: 'rgba(212, 175, 55, 0.1)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)'
  },
  
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 12, fontFamily: 'Craft' },
  subtitle: { fontSize: 15, color: '#888', textAlign: 'center', lineHeight: 22, fontFamily: 'Craft' },
  phoneHighlight: { color: '#D4AF37', fontWeight: 'bold', fontFamily: 'Craft' },

  otpContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 40,
    direction: 'ltr' // عشان الأرقام تترتب صح
  },
  
  otpInput: { 
    width: 48, 
    height: 60, 
    backgroundColor: '#1a1a1a', 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: '#333', 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: 'bold', 
    textAlign: 'center',
    fontFamily: 'Craft'
  },
  
  otpInputActive: { 
    borderColor: '#D4AF37', 
    backgroundColor: '#252525',
    shadowColor: "#D4AF37",
    shadowOpacity: 0.1,
    shadowRadius: 5
  },

  verifyButton: { 
    backgroundColor: '#D4AF37', 
    height: 60, 
    borderRadius: 18, 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#D4AF37', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8, 
    elevation: 5 
  },
  
  verifyButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold', fontFamily: 'Craft' },

  resendButton: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  resendText: { color: '#666', fontSize: 14, fontFamily: 'Craft' },
  resendLink: { color: '#D4AF37', fontSize: 14, fontWeight: 'bold', fontFamily: 'Craft', textDecorationLine: 'underline' },
});