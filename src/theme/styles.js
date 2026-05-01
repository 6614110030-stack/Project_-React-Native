// src/theme/styles.js
import { StyleSheet } from "react-native";
import colors from "./colors";

export default StyleSheet.create({
    // สไตล์ Container พื้นฐาน: เต็มหน้าจอ, พื้นหลังสีเข้ม
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 20,
    },
    
    // ⭐️ สไตล์ใหม่สำหรับจัดกึ่งกลางหน้าจอ (ใช้ใน Login/Register)
    centerContainer: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center', // จัดกึ่งกลางแนวตั้ง
        alignItems: 'center',     // จัดกึ่งกลางแนวนอน
    },
    
    // ⭐️ สไตล์ใหม่สำหรับพื้นที่เนื้อหา (จำกัดความกว้างให้ดูสวยงาม)
    contentArea: {
        width: '90%', // กำหนดความกว้าง
        maxWidth: 400, // จำกัดขนาดสูงสุดบนจอใหญ่ๆ
        padding: 20,
    },

    // สไตล์ Card สำหรับ Input/Component ที่มีพื้นหลัง
    card: {
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 16,
        marginVertical: 8,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    
    // สไตล์ Title หลักของหน้า
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: colors.primary,
        textAlign: "center",
        marginBottom: 16,
    },
    
    // สไตล์ Text ทั่วไป
    text: {
        color: colors.text,
        fontSize: 18,
    },
    
    // สไตล์ Button หลัก (สี primary)
    button: {
        backgroundColor: colors.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
    },
    
    // สไตล์ Text ภายใน Button
    buttonText: {
        color: colors.text,
        fontWeight: "bold",
    },
    
    // สไตล์เพิ่มเติมสำหรับ Leaderboard (สไตล์เดิมของคุณ)
    realTimeBadge: {
        backgroundColor: colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 8
    },
    realTimeBadgeText: {
        color: colors.text,
        fontSize: 10,
        fontWeight: 'bold'
    },
    lastUpdateText: {
        color: colors.muted,
        fontSize: 12,
        fontStyle: 'italic'
    }
});