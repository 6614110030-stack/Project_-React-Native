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
  Alert
} from "react-native";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import styles from "../theme/styles";
import colors from "../theme/colors";

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    Keyboard.dismiss();
    setError("");

    if (!name || !email || !password) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง");
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setIsLoading(true);
    try {
      // 1. สร้างบัญชีผู้ใช้ใน Firebase Auth
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      
      await updateProfile(userCred.user, { displayName: name });

      // 2. ⭐️ บันทึกข้อมูลผู้ใช้ลง Firestore (แยก Try/Catch)
      try {
        await setDoc(doc(db, "users", userCred.user.uid), {
          displayName: name,
          email,
          highscore: 0,
          coins: 0,
        });
        console.log("Firestore initial data saved successfully.");
      } catch (firestoreError) {
        // หากบันทึก Firestore ล้มเหลว (เพราะ Security Rules) จะแจ้งใน Console แต่ยังคง Redirect
        console.error("FIREBASE PERMISSION ERROR: Failed to save user data to Firestore.", firestoreError.message);
        // แสดง Error ที่จอให้ผู้ใช้เห็นว่ามีปัญหาในการบันทึกข้อมูล
        setError("สมัครสมาชิกสำเร็จ แต่มีปัญหาในการบันทึกข้อมูลเริ่มต้น (โปรดตรวจสอบ Security Rules)");
      }
      
      // 3. ⭐️ Redirect ไปหน้า Login ทันที เพราะบัญชีถูกสร้างสำเร็จแล้ว
      console.log("Registration successful. Redirecting to Login.");
      navigation.replace("Login");
      
    } catch (e) {
      // จัดการ Error ที่มาจาก Firebase Auth
      let message = e.message;
      if (message.includes('auth/email-already-in-use')) {
        message = "อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว";
      } else if (message.includes('auth/invalid-email')) {
        message = "รูปแบบอีเมลไม่ถูกต้อง";
      } else if (message.includes('auth/weak-password')) {
        message = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
      } else {
        // แสดงข้อความ Error ทั่วไปในกรณีที่ไม่ทราบสาเหตุ
        message = `การลงทะเบียนล้มเหลว: ${message}`;
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
        style={styles.centerContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.contentArea}>
        <Text style={styles.title}>สร้างบัญชีใหม่ ✨</Text>

        <TextInput
          placeholder="Name"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          style={[styles.card, styles.text]}
        />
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
          placeholder="Password (อย่างน้อย 6 ตัวอักษร)"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={[styles.card, styles.text]}
        />

        {/* 🚨 แสดง Error ที่เกิดจากการลงทะเบียน หรือ Error ของ Firestore */}
        {error ? <Text style={{ color: colors.danger, textAlign: 'center', marginTop: 10 }}>{error}</Text> : null}

        <TouchableOpacity 
          style={[styles.button, isLoading && { opacity: 0.7 }]} 
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
              <ActivityIndicator color={colors.text} />
          ) : (
              <Text style={styles.buttonText}>Register</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.secondary }]}
          onPress={() => navigation.navigate("Login")}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
