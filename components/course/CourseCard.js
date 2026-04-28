import { Feather } from "@expo/vector-icons";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

export default function CourseCard({
  course,
  onDelete,
  onEdit,
  onViewDetails,
  onPress,
}) {
  const openMenu = () => {
    Alert.alert(course.courseName, "Choose an action", [
      { text: "View Details", onPress: () => onViewDetails?.(course) },
      { text: "Edit", onPress: () => onEdit?.(course) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete?.(course.id, course.courseName),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <Pressable
      style={[styles.card, { backgroundColor: course.color || "#b6d1a7" }]}
      onPress={() => onPress?.(course)}
    >
      <View style={styles.tab} />
      <Pressable style={styles.menuButton} onPress={openMenu}>
        <Feather name="more-vertical" size={18} color="rgba(0,0,0,0.6)" />
      </Pressable>
      <View style={styles.titleWrap}>
        <Text numberOfLines={2} style={styles.title}>
          {course.courseName}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    aspectRatio: 1,
    borderRadius: 24,
    padding: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  tab: {
    position: "absolute",
    top: 10,
    left: 20,
    width: 40,
    height: 6,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  menuButton: {
    position: "absolute",
    top: 12,
    right: 10,
    padding: 6,
  },
  titleWrap: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
});
