# Ball Tap Challenge 🎮

ยินดีต้อนรับเข้าสู่ **Ball Tap Challenge** - เกมมือถือเพลิดเพลินที่สนุกและท้าทายสำหรับทุกคน!

## 📝 คำอธิบายโปรเจกต์

**Ball Tap Challenge** เป็นแอปพลิเคชัน React Native ที่สร้างขึ้นด้วย Expo ซึ่งเป็นเกมที่ผู้เล่นต้องแตะลูกบอลให้ได้คะแนนสูงสุด โปรเจกต์นี้มีฟีเจอร์การจัดการผู้ใช้ อันดับคะแนน และระบบคะแนนแบบเรียลไทม์

## ✨ ฟีเจอร์หลัก

- 🔐 **ระบบการลงทะเบียนและเข้าสู่ระบบ** - ผู้ใช้สามารถลงทะเบียนบัญชีใหม่และเข้าสู่ระบบได้อย่างปลอดภัย
- 🎮 **เกมแตะลูกบอล** - แบบเกมสนุก ๆ ที่ต้องแตะลูกบอลเพื่อนั้นคะแนน
- 📊 **ลีดเดอร์บอร์ด** - แสดงอันดับของผู้เล่นและคะแนนสูงสุด
- 🏠 **หน้าแรก** - หน้าที่แสดงข้อมูลผู้เล่นและเมนูหลัก
- 🔥 **Firebase Integration** - จัดเก็บข้อมูลผู้ใช้และคะแนนบน Firebase
- 📱 **Navigation นวัตกรรม** - ใช้ Bottom Tab Navigator for easy navigation

## 🛠️ เทคโนโลยีที่ใช้

- **React Native** - Framework หลักสำหรับพัฒนาแอป
- **Expo** - Platform สำหรับพัฒนา React Native ง่ายขึ้น
- **Firebase** - Backend as a Service สำหรับจัดเก็บและยืนยันตัวตน
- **React Navigation** - Library สำหรับการนำทางในแอป
- **Async Storage** - สำหรับเก็บข้อมูลในเครื่อง

## 📁 โครงสร้างโปรเจกต์

```
ball_tap_challenge/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js          # หน้าเข้าสู่ระบบ
│   │   ├── RegisterScreen.js       # หน้าลงทะเบียน
│   │   ├── HomeScreen.js           # หน้าแรก
│   │   ├── GameScreen.js           # หน้าเกมหลัก
│   │   └── LeaderboardScreen.js    # หน้าอันดับ
│   ├── services/
│   │   ├── authService.js          # บริการการลงทะเบียนและเข้าสู่ระบบ
│   │   └── firestoreService.js     # บริการจัดการ Firestore
│   ├── firebase/
│   │   └── firebase.js             # การตั้งค่า Firebase
│   └── theme/
│       ├── colors.js               # ปลายชนิดสีสำหรับแอป
│       └── styles.js               # สไตล์ทั่วไป
├── assets/                          # รูปภาพและไอคอน
├── App.js                          # ส่วนประกอบแอปหลัก
├── index.js                        # จุดเข้าแอป
├── app.json                        # การตั้งค่า Expo
└── package.json                    # โครงการพึ่งพา

```

## 🚀 การเริ่มต้น

### ติดตั้งอย่างไร

1. **Clone Repository**
   ```bash
   git clone https://github.com/6614110030-stack/Project_-React-Native.git
   cd ball_tap_challenge
   ```

2. **ติดตั้งโปรแกรม Dependencies**
   ```bash
   npm install
   ```

3. **ตั้งค่า Firebase**
   - สร้างโปรเจกต์ Firebase ใหม่บน Firebase Console
   - คัดลอก Firebase Configuration ไปยัง `src/firebase/firebase.js`

4. **เรียกใช้แอป**
   ```bash
   npm start
   ```

### คำสั่งการพัฒนา

- **เริ่มต้น Expo CLI:**
  ```bash
  npm start
  ```

- **รันบน Android:**
  ```bash
  npm run android
  ```

- **รันบน iOS:**
  ```bash
  npm run ios
  ```

- **รันบน Web:**
  ```bash
  npm run web
  ```

## 📱 หน้าจออธิบาย

### 🔐 Login Screen
- ผู้ใช้สามารถเข้าสู่ระบบด้วยอีเมล และรหัสผ่าน
- มีตัวเลือกไปยังหน้าสมัครสิทธิ์

### 📝 Register Screen
- ผู้ใช้ใหม่สามารถสร้างบัญชีได้
- ข้อมูลจะถูกบันทึกใน Firebase Authentication

### 🏠 Home Screen
- แสดงข้อมูลผู้ใช้ปัจจุบัน
- ปุ่มเริ่มเกมและตัวเลือกเพิ่มเติม

### 🎮 Game Screen
- หน้าเกมหลักที่ผู้เล่นแตะลูกบอล
- ริเริ่มการนับคะแนนและการแข่งขัน

### 📊 Leaderboard Screen
- แสดงอันดับผู้เล่นทั้งหมด
- จัดเรียงตามคะแนนสูงสุด

## 🔧 Configuration

### Firebase Setup
ตรวจสอบให้แน่ใจว่า Firebase Configuration อยู่ในไฟล์ `src/firebase/firebase.js`:

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

## 📋 Requirements

- Node.js v16 ขึ้นไป
- npm หรือ yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio หรือ Xcode (สำหรับการทดสอบบนอุปกรณ์จริง)

## 🤝 จุดมีส่วนร่วม

Contributions ยินดีต้อนรับ! กรุณา:
1. Fork repository นี้
2. สร้าง branch ใหม่ (`git checkout -b feature/AmazingFeature`)
3. Commit การเปลี่ยนแปลง (`git commit -m 'Add some AmazingFeature'`)
4. Push ไปยัง branch (`git push origin feature/AmazingFeature`)
5. เปิด Pull Request

## 📜 ลิขสิทธิ์

โปรเจกต์นี้ได้รับอนุญาตภายใต้ MIT License - ดูไฟล์ LICENSE สำหรับรายละเอียด

## 👨‍💻 ผู้มีส่วนสร้างสรรค์

- **สร้างโดย:** นักเรียน ID: 6614110030

## 📞 ติดต่อ

สำหรับคำถามหรือข้อมูลเพิ่มเติม สามารถติดต่อได้ผ่าน GitHub Issues

---

**สนุกกับการเล่น Ball Tap Challenge!** 🎉
