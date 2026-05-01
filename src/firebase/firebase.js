// src/firebase/firebase.js
import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage'; // ✅ แก้ไขการ import

// ✅ config ตรงนี้ต้องเอามาจาก Firebase console ของคุณเอง
const firebaseConfig = {
  apiKey: "AIzaSyCVyGsg8rTDPVj0Dyzg--7EFxMlM-Cu22U",
  authDomain: "ball-tap-challenge.firebaseapp.com",
  projectId: "ball-tap-challenge",
  storageBucket: "ball-tap-challenge.firebasestorage.app",
  messagingSenderId: "332127487005",
  appId: "1:332127487005:web:9be98fa97ddbaed2b272f4",
  measurementId: "G-9HCFLZG6TR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage) // ✅ ใช้ AsyncStorage โดยตรง
});

// Initialize Firestore
export const db = getFirestore(app);

export default app;
