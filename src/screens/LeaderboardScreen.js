import React, { useEffect, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Animated,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  getLeaderboardRealTime,
  getLeaderboard,
} from "../services/firestoreService";
import styles from "../theme/styles";
import colors from "../theme/colors";

export default function LeaderboardScreen({ navigation, route }) {
  const [currentScore, setCurrentScore] = useState(null);
  const [scoreUpdated, setScoreUpdated] = useState(false);
  const [playAgain, setPlayAgain] = useState(false);

  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [realTimeUpdate, setRealTimeUpdate] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  // ✅ แก้ไข: ใช้ useFocusEffect แทน useEffect เพื่อโหลดทุกครั้งที่เข้าหน้า
  useFocusEffect(
    React.useCallback(() => {
      console.log("📱 Leaderboard screen focused");
      loadLastScore();
      
      return () => {
        console.log("🧹 Leaderboard screen unfocused");
      };
    }, [])
  );

  // ✅ แก้ไข: แยกฟังก์ชันโหลดคะแนนออกมา
  const loadLastScore = async () => {
    try {
      console.log("🔄 Checking AsyncStorage for last score...");
      const lastScoreData = await AsyncStorage.getItem('lastGameScore');
      console.log("📦 Data from AsyncStorage:", lastScoreData);
      
      if (lastScoreData) {
        const scoreData = JSON.parse(lastScoreData);
        console.log("📊 Parsed score data:", scoreData);
        
        // ✅ แสดงคะแนนแม้จะเป็น 0
        setCurrentScore(scoreData.currentScore);
        setScoreUpdated(scoreData.scoreUpdated || false);
        setPlayAgain(scoreData.playAgain || false);
        
        // ✅ ลบข้อมูลหลังจากโหลดแล้ว
        await AsyncStorage.removeItem('lastGameScore');
        console.log("🧹 Cleared lastGameScore from storage");
      } else {
        console.log("ℹ️ No last score found in AsyncStorage");
      }
    } catch (error) {
      console.log("❌ Error loading last score:", error);
    }
  };

  useEffect(() => {
    let unsubscribe;

    const setupRealTimeListener = () => {
      console.log("🔄 Setting up Firestore real-time listener...");
      unsubscribe = getLeaderboardRealTime((data) => {
        console.log(`📊 Firestore data received: ${data.length} players`);
        setScores(data);
        setLoading(false);
        setRefreshing(false);

        if (realTimeUpdate) {
          animateNewData();
        }
        setRealTimeUpdate(true);
      });
    };

    setupRealTimeListener();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      if (unsubscribe) {
        console.log("🧹 Unsubscribing from Firestore listener");
        unsubscribe();
      }
    };
  }, []);

  const animateNewData = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(50);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    console.log("🔄 Manually refreshing leaderboard...");
    const data = await getLeaderboard();
    setScores(data);
    setRefreshing(false);
  };

  const handlePlayAgain = () => {
    console.log("🎮 Play Again pressed");
    setCurrentScore(null);
    setScoreUpdated(false);
    setPlayAgain(false);

    navigation.navigate("Game");
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return "🥇";
      case 1:
        return "🥈";
      case 2:
        return "🥉";
      default:
        return `#${index + 1}`;
    }
  };

  const getRankColor = (index) => {
    switch (index) {
      case 0:
        return "#FFD700";
      case 1:
        return "#C0C0C0";
      case 2:
        return "#CD7F32";
      default:
        return colors.muted;
    }
  };

  const getRankStyle = (index) => {
    if (index < 3) {
      return {
        backgroundColor: index === 0 ? "#2A2A2A" : "#252525",
        borderLeftWidth: 4,
        borderLeftColor: getRankColor(index),
        transform: [{ scale: index < 3 ? 1.02 : 1 }],
      };
    }
    return {};
  };

  const formatLastPlayed = (timestamp) => {
    if (!timestamp) return "ไม่ทราบเวลา";

    try {
      const now = new Date();
      const lastPlayed = timestamp.toDate();
      const diffMs = now - lastPlayed;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "เมื่อสักครู่";
      if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
      if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
      if (diffDays < 7) return `${diffDays} วันที่แล้ว`;

      return lastPlayed.toLocaleDateString("th-TH");
    } catch (error) {
      return "ไม่ทราบเวลา";
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.text, { marginTop: 16 }]}>
          กำลังโหลดกระดานคะแนน...
        </Text>
        <Text
          style={[
            styles.text,
            { color: colors.muted, marginTop: 8, fontSize: 14 },
          ]}
        >
          แบบ Real-time
        </Text>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* ✅ ส่วนที่ขาดหาย: แสดงคะแนนล่าสุดและส่วนหัว
      */}
      {currentScore !== null && (
        <View
          style={[
            styles.card,
            {
              backgroundColor: scoreUpdated
                ? "rgba(76, 175, 80, 0.2)"
                : "rgba(255, 193, 7, 0.2)",
              borderLeftWidth: 4,
              borderLeftColor: scoreUpdated ? colors.primary : "#FFC107",
              marginBottom: 16,
            },
          ]}
        >
          <View style={{ alignItems: "center" }}>
            <Text
              style={[
                styles.text,
                {
                  fontWeight: "bold",
                  fontSize: 20,
                  color: scoreUpdated ? colors.primary : "#FFC107",
                  marginBottom: 8,
                },
              ]}
            >
              {scoreUpdated ? "🎉 คะแนนใหม่!" : "เกมล่าสุด"}
            </Text>
            <Text style={[styles.text, { fontSize: 24, fontWeight: "bold" }]}>
              คะแนน: {currentScore}
            </Text>
            <Text
              style={[
                styles.text,
                { color: colors.muted, marginTop: 4, fontSize: 14 },
              ]}
            >
              {scoreUpdated ? "อัปเดตคะแนนสูงสุดแล้ว!" : currentScore > 0 ? "พยายามใหม่อีกครั้ง!" : "กดลูกบอลเพื่อทำคะแนน!"}
            </Text>
          </View>
        </View>
      )}

      {/* Header */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <View style={{ alignItems: "center" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text style={[styles.title, { marginBottom: 0 }]}>
              🏆 กระดานคะแนน{" "}
            </Text>
            <View
              style={{
                backgroundColor: colors.primary,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 12,
                marginLeft: 8,
              }}
            >
              <Text
                style={{ color: colors.text, fontSize: 10, fontWeight: "bold" }}
              >
                LIVE
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.text,
              { color: colors.muted, textAlign: "center", fontSize: 14 },
            ]}
          >
            อัปเดตแบบเรียลไทม์ • {scores.length} ผู้เล่น
          </Text>
        </View>
      </View>

      {/* Leaderboard List */}
      <FlatList
        data={scores}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            title="ดึงลงเพื่อรีเฟรช"
          />
        }
        style={{ flex: 1 }}
        ListEmptyComponent={
          <View style={[styles.card, { alignItems: "center" }]}>
            <Text
              style={[styles.text, { color: colors.muted, marginBottom: 8 }]}
            >
              📊 ยังไม่มีข้อมูลคะแนน
            </Text>
            <Text
              style={[
                styles.text,
                { color: colors.muted, fontSize: 14, textAlign: "center" },
              ]}
            >
              เล่นเกมและทำคะแนนเพื่อขึ้นกระดานคะแนน!
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <Animated.View
            style={[
              styles.card,
              {
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 4,
                ...getRankStyle(index),
              },
            ]}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: index < 3 ? getRankColor(index) : "#333",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 12,
                borderWidth: index < 3 ? 2 : 0,
                borderColor: "#fff",
              }}
            >
              <Text
                style={{
                  color: index < 3 ? "#000" : colors.text,
                  fontWeight: "bold",
                  fontSize: index < 3 ? 16 : 14,
                }}
              >
                {getRankIcon(index)}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.text,
                  { fontWeight: index < 3 ? "bold" : "600", fontSize: 16 },
                ]}
              >
                {item.name}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                {item.updatedAt
                  ? formatLastPlayed(item.updatedAt)
                  : "ไม่ทราบเวลา"}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={[
                  styles.text,
                  { fontWeight: "bold", color: colors.primary, fontSize: 18 },
                ]}
              >
                {item.score}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>
                คะแนนสูงสุด
              </Text>
            </View>
          </Animated.View>
        )}
      />

      {/* Play Again Button */}
      {(playAgain || currentScore !== null) && (
        <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: colors.primary,
              marginTop: 16,
              paddingVertical: 16,
            },
          ]}
          onPress={handlePlayAgain}
        >
          <Text
            style={[styles.buttonText, { fontSize: 18, textAlign: "center" }]}
          >
            🎮 เล่นอีกครั้ง
          </Text>
        </TouchableOpacity>
      )}

      {/* Stats */}
      {scores.length > 0 && (
        <Animated.View
          style={[styles.card, { marginTop: 16, opacity: fadeAnim }]}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Text style={[styles.text, { fontSize: 16 }]}>
              📊 สถิติเรียลไทม์
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.primary,
                  marginRight: 6,
                }}
              />
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                อัปเดตล่าสุด: {new Date().toLocaleTimeString("th-TH")}
              </Text>
            </View>
          </View>

          <View
            style={{ flexDirection: "row", justifyContent: "space-around" }}
          >
            <View style={{ alignItems: "center" }}>
              <Text
                style={[
                  styles.text,
                  { fontSize: 20, fontWeight: "bold", color: colors.primary },
                ]}
              >
                {scores.length}
              </Text>
              <Text
                style={[styles.text, { fontSize: 12, color: colors.muted }]}
              >
                ผู้เล่นทั้งหมด
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text
                style={[
                  styles.text,
                  { fontSize: 20, fontWeight: "bold", color: colors.secondary },
                ]}
              >
                {scores[0]?.score || 0}
              </Text>
              <Text
                style={[styles.text, { fontSize: 12, color: colors.muted }]}
              >
                คะแนนสูงสุด
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text
                style={[
                  styles.text,
                  { fontSize: 20, fontWeight: "bold", color: "#2196F3" },
                ]}
              >
                {Math.round(
                  scores.reduce((acc, curr) => acc + curr.score, 0) /
                    scores.length
                ) || 0}
              </Text>
              <Text
                style={[styles.text, { fontSize: 12, color: colors.muted }]}
              >
                คะแนนเฉลี่ย
              </Text>
            </View>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}