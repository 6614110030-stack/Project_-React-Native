import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Alert,
  BackHandler,
  ImageBackground,
} from "react-native";
import * as FirestoreService from "../services/firestoreService";
import { auth } from "../firebase/firebase";
import AsyncStorage from '@react-native-async-storage/async-storage';

// สมมติว่าไฟล์นี้อยู่ในระดับเดียวกับ components อื่นๆ
const GrassFieldImage = require("../../assets/grass-field.jpg"); 

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const BALL_SIZE = 80;
const MARGIN = 0;
const SAFE_AREA_TOP = 10;
const SAFE_AREA_BOTTOM = 120;
const BOUNDARY_BUFFER = 10;

export default function GameScreen({ navigation, route }) {
  const isGuest = route.params?.isGuest || false;

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);

  const gameTimerRef = useRef(null);

  const PLAYABLE_WIDTH = SCREEN_WIDTH - MARGIN * 2;
  const PLAYABLE_HEIGHT = SCREEN_HEIGHT - SAFE_AREA_TOP - SAFE_AREA_BOTTOM - 210;

  const CENTER_MIN_X = MARGIN + BALL_SIZE / 2 + BOUNDARY_BUFFER;
  const CENTER_MIN_Y = SAFE_AREA_TOP + BALL_SIZE / 2 + BOUNDARY_BUFFER;
  const CENTER_MAX_X = MARGIN + PLAYABLE_WIDTH - BALL_SIZE / 2 - BOUNDARY_BUFFER;
  const CENTER_MAX_Y = SAFE_AREA_TOP + PLAYABLE_HEIGHT - BALL_SIZE / 2 - BOUNDARY_BUFFER;

  const MIN_X = CENTER_MIN_X - BALL_SIZE / 2;
  const MIN_Y = CENTER_MIN_Y - BALL_SIZE / 2;
  const MAX_X = CENTER_MAX_X - BALL_SIZE / 2;
  const MAX_Y = CENTER_MAX_Y - BALL_SIZE / 2;

  const [ballPosition] = useState({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
  });

  const handleBackPress = () => {
    if (running) {
      Alert.alert(
        "Exit Game",
        "Are you sure you want to exit? Your progress will be lost.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Exit",
            style: "destructive",
            // ใช้ navigation.navigate โดยไม่มี setTimeout แล้ว
            onPress: () => navigation.navigate('Main', { 
              screen: 'Leaderboard',
              params: { playAgain: true }
            }),
          },
        ]
      );
      return true;
    }
    return false;
  };

  // 1. useEffect หลัก: ตั้งค่าเริ่มต้นและจัดการ Back Handler
  useEffect(() => {
    startGame();

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress
    );

    return () => {
      backHandler.remove();
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
      }
    };
  }, []);

  // 2. useEffect สำคัญ: จัดการเมื่อเวลาหมด (timeLeft === 0)
  // ใช้วิธีนี้เพื่อให้แน่ใจว่าได้ค่า State 'score' ล่าสุด
  useEffect(() => {
    // 🛑 ตรวจสอบให้แน่ใจว่าเกมกำลังรันและเวลาเหลือ 0
    if (timeLeft === 0 && running) {
        // ต้องเรียก clearInterval ในนี้ด้วยเพื่อหยุด timer ทันทีที่เวลาเป็น 0
        if (gameTimerRef.current) {
            clearInterval(gameTimerRef.current);
        }
        setRunning(false); 
        console.log("⏰ Time's up! Calling onGameOver with final score.");
        // ส่ง score สุดท้ายเข้าไปในฟังก์ชัน
        onGameOver(score); 
    }
  }, [timeLeft, running]);


  const startGame = () => {
    console.log("🔄 Starting new game...");
    setScore(0);
    setCombo(1);
    setTimeLeft(60);
    setRunning(true);

    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
    }

    gameTimerRef.current = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          // 🛑 ลบการเรียก onGameOver() ออกจากตรงนี้ แล้วให้ useEffect จัดการแทน
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    moveBallToCenter();
  };

  const moveBallToCenter = () => {
    const centerX = (CENTER_MIN_X + CENTER_MAX_X) / 2 - BALL_SIZE / 2;
    const centerY = (CENTER_MIN_Y + CENTER_MAX_Y) / 2 - BALL_SIZE / 2;

    Animated.parallel([
      Animated.timing(ballPosition.x, {
        toValue: centerX,
        duration: 0,
        useNativeDriver: true,
      }),
      Animated.timing(ballPosition.y, {
        toValue: centerY,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const moveBallRandom = () => {
    if (!running) {
      console.log("❌ Cannot move ball - game not running");
      return;
    }

    const newX = Math.random() * (MAX_X - MIN_X) + MIN_X;
    const newY = Math.random() * (MAX_Y - MIN_Y) + MIN_Y;

    console.log(`🎯 Moving ball to: X=${newX.toFixed(1)}, Y=${newY.toFixed(1)}`);

    Animated.parallel([
      Animated.spring(ballPosition.x, {
        toValue: newX,
        tension: 40,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(ballPosition.y, {
        toValue: newY,
        tension: 40,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onTapBall = () => {
    if (!running) {
      console.log("❌ Ball tapped but game not running");
      return;
    }

    // ใช้วิธี functional update เพื่อให้แน่ใจว่าใช้ค่า prevScore ล่าสุด
    setScore((prevScore) => {
        const newScore = prevScore + 1 * combo;
        console.log(`🎯 Ball tapped! Score: ${prevScore} + ${combo} = ${newScore}`);
        return newScore;
    });

    setCombo((prevCombo) => prevCombo + 1);

    moveBallRandom();

    setTimeout(() => {
      setCombo((prevCombo) => {
        const newCombo = Math.max(1, prevCombo - 1);
        console.log(`🔄 Combo decreased to: ${newCombo}`);
        return newCombo;
      });
    }, 1200);
  };

  // ⭐️ ฟังก์ชันที่แก้ไขให้รับค่าคะแนนสุดท้าย (finalScore)
  const onGameOver = async (finalScore) => {
    const scoreToSave = finalScore;
    
    try {
      let scoreUpdated = false;
      
      console.log("🎮 Game Over - Final Score:", scoreToSave, "Is Guest:", isGuest);
      
      // ✅ บันทึกเมื่อคะแนน > 0 โดยใช้ scoreToSave
      if (scoreToSave > 0 && !isGuest && FirestoreService?.updateHighScore) {
        console.log("🔄 Attempting to save score to Firestore...");
        scoreUpdated = await FirestoreService.updateHighScore(scoreToSave);
        console.log("✅ Score saved successfully:", scoreUpdated);
      } else {
        console.log("ℹ️ Not saving score - Reason:", 
          scoreToSave <= 0 ? "Score is 0" : 
          isGuest ? "Guest mode" : 
          "FirestoreService not available");
      }

      const scoreData = {
        currentScore: scoreToSave, 
        scoreUpdated: scoreUpdated,
        playAgain: true
      };
      
      // ✅ ใช้ await เพื่อรอการบันทึกเข้า AsyncStorage
      console.log("💾 Saving to AsyncStorage:", scoreData);
      await AsyncStorage.setItem('lastGameScore', JSON.stringify(scoreData));

      // ✅ นำทางทันที
      console.log("🔄 Navigating to Leaderboard");
      navigation.navigate('Main', { 
        screen: 'Leaderboard',
        params: { 
          refresh: true,
          timestamp: Date.now() 
        }
      });
      
    } catch (error) {
      console.error("❌ Game over error:", error);
      
      // จัดการกรณีมีข้อผิดพลาด
      const scoreData = {
        currentScore: scoreToSave,
        scoreUpdated: false,
        playAgain: true
      };
      await AsyncStorage.setItem('lastGameScore', JSON.stringify(scoreData));
      
      navigation.navigate('Main', { 
        screen: 'Leaderboard',
        params: { 
          refresh: true,
          timestamp: Date.now()
        }
      });
    }
  };
  // ⭐️ สิ้นสุดการแก้ไขฟังก์ชัน

  const getComboColor = () => {
    if (combo >= 5) return "#FF4081";
    if (combo >= 3) return "#FF9800";
    return "#4CAF50";
  };

  const debugBorderStyle = {
    position: "absolute",
    top: CENTER_MIN_Y,
    left: CENTER_MIN_X,
    width: CENTER_MAX_X - CENTER_MIN_X,
    height: CENTER_MAX_Y - CENTER_MIN_Y,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
    borderStyle: "dashed",
    pointerEvents: "none",
    zIndex: 5,
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={GrassFieldImage}
        style={styles.backgroundImage}
        resizeMode="cover"
        pointerEvents="box-none"
      >
        <View style={styles.overlay} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.timerText}>{timeLeft}s</Text>
          <Text style={styles.title}>Tap Ball Challenge</Text>
        </View>

        {/* Score Display */}
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>Score: {score}</Text>
          <Text style={[styles.comboText, { color: getComboColor() }]}>
            Combo: x{combo}
          </Text>
        </View>

        {/* Game Area */}
        <View style={styles.gameArea}>
          {/* <View style={debugBorderStyle} /> */}

          {/* ลูกบอล */}
          <Animated.View
            style={[
              styles.ball,
              {
                transform: [
                  { translateX: ballPosition.x },
                  { translateY: ballPosition.y },
                ],
                zIndex: 10,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.ballTouchable}
              onPress={onTapBall}
              activeOpacity={0.6}
            >
              <View style={styles.ballInner}>
                <Text style={styles.ballText}>⚽</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Combo Indicator */}
          {combo > 1 && (
            <View style={styles.comboIndicator}>
              <Text
                style={[styles.comboIndicatorText, { color: getComboColor() }]}
              >
                COMBO x{combo}!
              </Text>
            </View>
          )}
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Main', { 
              screen: 'Leaderboard',
              params: { playAgain: true }
            })}
          >
            <Text style={styles.buttonText}>← Exit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.restartButton]}
            onPress={startGame}
          >
            <Text style={styles.buttonText}>🔄 Restart</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
    backgroundColor: "rgba(30, 30, 30, 0.8)",
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 15,
  },
  timerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF9800",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  scoreContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "rgba(42, 42, 42, 0.8)",
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 15,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  comboText: {
    fontSize: 20,
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  gameArea: {
    flex: 1,
    position: "relative",
  },
  ball: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  ballTouchable: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    justifyContent: "center",
    alignItems: "center",
  },
  ballInner: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: "#4CAF50",
  },
  ballText: {
    fontSize: 36,
  },
  comboIndicator: {
    position: "absolute",
    top: SAFE_AREA_TOP + 20,
    left: "50%",
    transform: [{ translateX: -70 }],
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    zIndex: 10,
  },
  comboIndicatorText: {
    fontSize: 20,
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "rgba(30, 30, 30, 0.8)",
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 15,
  },
  button: {
    backgroundColor: "rgba(51, 51, 51, 0.9)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#666",
  },
  restartButton: {
    backgroundColor: "rgba(76, 175, 80, 0.9)",
    borderColor: "#4CAF50",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});