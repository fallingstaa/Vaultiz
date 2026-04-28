import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyScheduleSelector({
  selectedDays = [],
  onChange,
}) {
  const toggleDay = (day) => {
    const updatedDays = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];
    onChange?.(updatedDays);
  };

  return (
    <View style={styles.container}>
      {daysOfWeek.map((day) => (
        <TouchableOpacity
          key={day}
          style={[
            styles.dayButton,
            selectedDays.includes(day) && styles.selectedDayButton,
          ]}
          onPress={() => toggleDay(day)}
        >
          <Text
            style={[
              styles.dayText,
              selectedDays.includes(day) && styles.selectedDayText,
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  dayButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#cfd6cd",
    backgroundColor: "#eef3ed",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedDayButton: {
    backgroundColor: "#8fba7f",
    borderColor: "#7ca96b",
  },
  dayText: {
    color: "#455044",
    fontSize: 12,
    fontWeight: "700",
  },
  selectedDayText: {
    color: "#fff",
  },
});
