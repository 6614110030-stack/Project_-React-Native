import React, { useState } from "react";
import { 
  View, 
  TextInput, 
  TouchableOpacity, 
  Text, 
  ActivityIndicator, 
  Keyboard,
  KeyboardAvoidingView, 
  Platform,
  Alert, // ⭐️ ต้อง Import Alert
} from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebase";
import styles from "../theme/styles";
import colors from "../theme/colors";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    Keyboard.dismiss();
    setError("");

    if (!email || !password) {
      setError("กรุณากรอกอีเมลและรหัสผ่านให้ครบ");
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      
      // ⭐️ เพิ่ม Alert เมื่อ Login สำเร็จ
      Alert.alert(
        "เข้าสู่ระบบสำเร็จ!",
        "ยินดีต้อนรับเข้าสู่ระบบ",
        [
          // เมื่อผู้ใช้กด OK จึงจะทำการ Redirect
          { text: "OK", onPress: () => navigation.replace("Main") } 
        ]
      );

    } catch (e) {
      // จัดการ Error กรณี Login ผิดพลาด (แสดงผลด้านล่างปุ่ม)
      let message = e.message;
      if (message.includes('auth/invalid-email')) {
        message = "รูปแบบอีเมลไม่ถูกต้อง";
      } else if (message.includes('auth/user-not-found')) {
        message = "ไม่พบผู้ใช้นี้ในระบบ";
      } else if (message.includes('auth/wrong-password')) {
        message = "รหัสผ่านไม่ถูกต้อง";
      } else if (message.includes('auth/too-many-requests')) {
        message = "พยายามเข้าสู่ระบบถี่เกินไป กรุณารอสักครู่";
      } else {
        message = "เกิดข้อผิดพลาดในการเข้าสู่ระบบ";
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
        style={styles.centerContainer} // ใช้งานสไตล์จัดกึ่งกลาง
        behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.contentArea}>
        <Text style={styles.title}>เข้าสู่ระบบ 🔑</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          style={[styles.card, styles.text]}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={[styles.card, styles.text]}
        />

        {/* 🚨 แสดง Error ที่เกิดจากการ Login ผิดพลาด */}
        {error ? <Text style={{ color: colors.danger, textAlign: 'center', marginTop: 10 }}>{error}</Text> : null}

        <TouchableOpacity 
          style={[styles.button, isLoading && { opacity: 0.7 }]} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
              <ActivityIndicator color={colors.text} />
          ) : (
              <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.secondary }]}
          onPress={() => navigation.navigate("Register")}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Go to Register</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
