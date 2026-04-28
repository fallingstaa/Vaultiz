import { Feather } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export default function CourseDetailsModal({ course, isOpen, onClose }) {
  if (!course) return null;

  const scheduleText = (() => {
    if (!course.schedule) return "No schedule assigned";
    const days = Array.isArray(course.schedule.days)
      ? course.schedule.days.join(", ")
      : "";
    const times =
      course.schedule.startTime || course.schedule.endTime
        ? `${course.schedule.startTime || ""} - ${course.schedule.endTime || ""}`
        : "";
    return (
      `${days}${days && times ? " | " : ""}${times}` || "No schedule assigned"
    );
  })();

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.wrap}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Course Details</Text>
            <Pressable style={styles.close} onPress={onClose}>
              <Feather name="x" size={20} color="#2f2422" />
            </Pressable>
          </View>

          <Text style={styles.name}>{course.courseName}</Text>
          <Text style={styles.label}>Instructor</Text>
          <Text style={styles.value}>
            {course.instructor?.trim() || "Not set"}
          </Text>
          <Text style={styles.label}>Room</Text>
          <Text style={styles.value}>
            {course.roomLocation?.trim() || "Not set"}
          </Text>
          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>{scheduleText}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  wrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 430,
    borderRadius: 22,
    backgroundColor: "#fffdfc",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontFamily: "Georgia",
    fontWeight: "700",
    color: "#2b2322",
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2f2623",
    marginBottom: 8,
  },
  label: {
    marginTop: 8,
    fontSize: 12,
    color: "#7b6e67",
    fontWeight: "700",
  },
  value: {
    marginTop: 2,
    fontSize: 15,
    color: "#3a2f2b",
    fontWeight: "600",
  },
});
