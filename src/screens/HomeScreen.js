import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { useFocusEffect } from "@react-navigation/native";
import { 
  getLeaderboard, 
  getUserStats 
} from "../services/firestoreService";
import styles from "../theme/styles";
import colors from "../theme/colors";
import { Ionicons } from "@expo/vector-icons"; // เพิ่ม Ionicons

export default function HomeScreen({ navigation }) {
  const [userStats, setUserStats] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // ใช้ replace เพื่อป้องกันไม่ให้ผู้ใช้กดปุ่ม Back กลับมาหน้า Main Tabs ได้อีก
      navigation.replace("Login"); 
    } catch (error) {
      console.log("Logout error:", error);
      Alert.alert("Logout Error", "ไม่สามารถออกจากระบบได้ กรุณาลองใหม่");
    }
  };

  // ⭐️ ใช้ useLayoutEffect เพื่อกำหนดปุ่มขวาบนใน Header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={handleLogout} 
          style={{ marginRight: 15 }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} 
        >
          <Ionicons 
            name="log-out-outline" 
            size={24} 
            color={colors.danger} // ใช้สีแดงสำหรับปุ่ม Logout
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // โหลดข้อมูลเมื่อเข้าหน้า
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
      return () => {};
    }, [])
  );

  const loadUserData = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;

      if (!currentUser) {
        console.log("No user logged in");
        setLoading(false);
        return;
      }

      // ดึงข้อมูล Leaderboard
      const leaderboard = await getLeaderboard();
      setLeaderboardData(leaderboard);

      // หาอันดับของผู้ใช้ปัจจุบัน
      const userIndex = leaderboard.findIndex(
        (item) => item.id === currentUser.uid
      );
      
      if (userIndex !== -1) {
        setUserRank(userIndex + 1);
        setUserStats(leaderboard[userIndex]);
      } else {
        // ถ้ายังไม่มีในกระดานคะแนน
        setUserStats({
          name: currentUser.displayName || currentUser.email,
          score: 0,
          gamesPlayed: 0
        });
        setUserRank(null);
      }

      setLoading(false);
    } catch (error) {
      console.log("Error loading user data:", error);
      setLoading(false);
    }
  };

  const navigateToTab = (tabName) => {
    navigation.navigate(tabName);
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.text, { marginTop: 16 }]}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {/* Header Section */}
        <View style={[styles.card, { marginBottom: 30, alignItems: 'center' }]}>
          <Text style={styles.title}>🎯 BALL TAP CHALLENGE</Text>
          <Text style={[styles.text, { textAlign: "center", marginTop: 10, color: colors.muted }]}>
            สวัสดี {userStats?.name || "ผู้เล่น"}!
          </Text>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.card}>
          <Text style={[styles.text, { fontSize: 20, marginBottom: 20, textAlign: 'center' }]}>
            เมนูหลัก
          </Text>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <TouchableOpacity 
              style={[
                styles.button, 
                { 
                  width: '48%', 
                  backgroundColor: colors.primary,
                  marginBottom: 12
                }
              ]}
              onPress={() => navigateToTab("Game")}
            >
              <Text style={[styles.buttonText, { fontSize: 16 }]}>🎮 เริ่มเกม</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.button, 
                { 
                  width: '48%', 
                  backgroundColor: colors.secondary,
                  marginBottom: 12
                }
              ]}
              onPress={() => navigateToTab("Leaderboard")}
            >
              <Text style={[styles.buttonText, { fontSize: 16 }]}>🏆 อันดับ</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* User Stats */}
        <View style={styles.card}>
          <Text style={[styles.text, { fontSize: 18, marginBottom: 15, textAlign: 'center' }]}>
            สถิติของคุณ
          </Text>
          <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
            <View style={{ alignItems: "center" }}>
              <Text style={[styles.text, { fontSize: 24, fontWeight: "bold", color: colors.secondary }]}>
                {userStats?.score || 0}
              </Text>
              <Text style={[styles.text, { color: colors.muted, fontSize: 12 }]}>
                คะแนนสูงสุด
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text style={[styles.text, { fontSize: 24, fontWeight: "bold", color: colors.primary }]}>
                {userRank || "-"}
              </Text>
              <Text style={[styles.text, { color: colors.muted, fontSize: 12 }]}>
                อันดับ
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text style={[styles.text, { fontSize: 24, fontWeight: "bold", color: '#2196F3' }]}>
                {leaderboardData.length}
              </Text>
              <Text style={[styles.text, { color: colors.muted, fontSize: 12 }]}>
                ผู้เล่นทั้งหมด
              </Text>
            </View>
          </View>
        </View>

        {/* Top 3 Players */}
        {leaderboardData.length > 0 && (
          <View style={styles.card}>
            <Text style={[styles.text, { fontSize: 18, marginBottom: 15 }]}>
              🏆 Top 3 ผู้เล่น
            </Text>
            {leaderboardData.slice(0, 3).map((player, index) => (
              <View 
                key={player.id}
                style={[
                  styles.card, 
                  { 
                    backgroundColor: index === 0 ? '#2A2A2A' : '#252525',
                    marginVertical: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 20, marginRight: 10 }}>
                    {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                  </Text>
                  <Text style={[styles.text, { fontSize: 14 }]}>
                    {player.name}
                  </Text>
                </View>
                <Text style={[styles.text, { fontWeight: 'bold', color: colors.primary }]}>
                  {player.score}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Call to Action */}
        {(!userStats || userStats.score === 0) && (
          <View style={[styles.card, { backgroundColor: 'rgba(76, 175, 80, 0.2)' }]}>
            <Text style={[styles.text, { textAlign: 'center', marginBottom: 10 }]}>
              💡 เริ่มต้นการผจญภัย!
            </Text>
            <Text style={[styles.text, { fontSize: 14, color: colors.muted, textAlign: 'center' }]}>
              เล่นเกมครั้งแรกของคุณและขึ้นกระดานคะแนน
            </Text>
          </View>
        )}

        {/* ❌ ปุ่ม Logout เดิมถูกลบออกแล้ว */}
      </ScrollView>
    </View>
  );
}
