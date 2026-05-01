import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  doc,
  getDoc,
  updateDoc,
  setDoc,
  getDocs,
  serverTimestamp
} from "firebase/firestore";
import { db, auth } from "../firebase/firebase";

// 🟢 บันทึกคะแนนลงใน collection "scores"
export const updateHighScore = async (score) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.log("❌ No user logged in - cannot save score");
      return false;
    }

    console.log("🔄 Updating score for user:", user.uid, "Score:", score);

    const scoresRef = collection(db, "scores");
    const userScoreRef = doc(scoresRef, user.uid);
    const userScoreDoc = await getDoc(userScoreRef);
    
    const userData = {
      name: user.displayName || "ผู้เล่นไม่ระบุชื่อ",
      score: score,
      updatedAt: serverTimestamp(), // ใช้ serverTimestamp แทน new Date()
      userId: user.uid,
      email: user.email || null,
    };

    if (userScoreDoc.exists()) {
      const currentData = userScoreDoc.data();
      const currentHighScore = currentData.score || 0;
      
      // อัปเดตเฉพาะถ้าคะแนนใหม่สูงกว่าคะแนนเดิม
      if (score > currentHighScore) {
        await updateDoc(userScoreRef, userData);
        console.log("✅ New high score updated:", score);
        return true;
      } else {
        console.log("ℹ️ Score not higher than current high score", score, "vs", currentHighScore);
        return false;
      }
    } else {
      // สร้าง document ใหม่ถ้ายังไม่มี
      await setDoc(userScoreRef, userData);
      console.log("✅ New score document created:", score);
      return true;
    }
  } catch (error) {
    console.error("❌ Error updating score:", error);
    return false;
  }
};

// 🟢 Leaderboard แบบ realtime จาก collection "scores"
export const getLeaderboardRealTime = (callback) => {
  try {
    const scoresRef = collection(db, "scores");
    const q = query(scoresRef, orderBy("score", "desc"), limit(50));

    console.log("🔄 Setting up real-time leaderboard listener...");

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const leaderboardData = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          leaderboardData.push({
            id: doc.id,
            name: data.name || "ผู้เล่นไม่ระบุชื่อ",
            score: data.score || 0,
            updatedAt: data.updatedAt,
            email: data.email,
            userId: data.userId,
          });
        });
        console.log(`📊 Leaderboard data received: ${leaderboardData.length} players`);
        callback(leaderboardData);
      },
      (error) => {
        console.error("❌ Real-time leaderboard error:", error);
      }
    );

    return unsubscribe;
  } catch (error) {
    console.error("❌ Error setting up real-time leaderboard:", error);
    return () => {};
  }
};

// 🟢 Leaderboard แบบ snapshot (ดึงครั้งเดียว)
export const getLeaderboard = async () => {
  try {
    const scoresRef = collection(db, "scores");
    const q = query(scoresRef, orderBy("score", "desc"), limit(50));
    const querySnapshot = await getDocs(q);
    
    const leaderboardData = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      leaderboardData.push({
        id: doc.id,
        name: data.name || "ผู้เล่นไม่ระบุชื่อ",
        score: data.score || 0,
        updatedAt: data.updatedAt,
        email: data.email,
        userId: data.userId,
      });
    });

    console.log(`📊 Leaderboard snapshot: ${leaderboardData.length} players`);
    return leaderboardData;
  } catch (error) {
    console.error("❌ Error getting leaderboard:", error);
    return [];
  }
};