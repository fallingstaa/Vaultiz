import { Feather, Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import WeeklyScheduleSelector from "../../components/course/WeeklyScheduleSelector";
import { useCourses } from "../../features/courses/useCourses";
import { useSchedules } from "../../features/schedule/useSchedule";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const COLOR_OPTIONS = [
  "#b9d3e8",
  "#b6d1a7",
  "#e5b0b4",
  "#bea9d9",
  "#e8cfab",
  "#9fcfc8",
  "#d9bda6",
];

const EMPTY_FORM = {
  title: "",
  courseId: "",
  selectedDays: ["Mon"],
  assignedDate: new Date(),
  startTime: "",
  endTime: "",
  instructor: "",
  roomLocation: "",
  color: "#b9d3e8",
};

const DAY_INDEX = WEEK_DAYS.reduce((acc, day, idx) => {
  acc[day] = idx;
  return acc;
}, {});

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 24 * 60;
  const match = String(timeStr)
    .trim()
    .match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);

  if (!match) return 24 * 60;

  let hours = Number(match[1] || 0);
  const mins = Number(match[2] || 0);
  const ampm = (match[3] || "").toUpperCase();

  if (ampm === "PM" && hours !== 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;

  return hours * 60 + mins;
}

function normalizeSelectedDays(item) {
  if (Array.isArray(item.selectedDays) && item.selectedDays.length) {
    return item.selectedDays;
  }
  return [item.dayOfWeek || item.day || "Mon"];
}

function getNextOccurrenceFromDay(dayName, startTime) {
  const now = new Date();
  const jsDayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const nowDayName = jsDayMap[now.getDay()];
  const nowDayIndex = DAY_INDEX[nowDayName] ?? 0;
  const targetIndex = DAY_INDEX[dayName] ?? 0;
  const minutes = parseTimeToMinutes(startTime);
  const targetHour = Math.floor(minutes / 60) % 24;
  const targetMinute = minutes % 60;

  let daysAhead = targetIndex - nowDayIndex;
  if (daysAhead < 0) daysAhead += 7;

  const candidate = new Date(now);
  candidate.setDate(now.getDate() + daysAhead);
  candidate.setHours(targetHour, targetMinute, 0, 0);

  if (candidate < now) {
    candidate.setDate(candidate.getDate() + 7);
  }

  return candidate;
}

export default function ScheduleScreen() {
  const {
    schedules,
    loading,
    error,
    createSchedule,
    updateSchedule,
    deleteSchedule,
  } = useSchedules();
  const { courses } = useCourses();

  const [selectedDay, setSelectedDay] = useState(() => {
    const jsDayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return jsDayMap[new Date().getDay()] || "Mon";
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const courseMap = useMemo(() => {
    const map = {};
    courses.forEach((course) => {
      map[course.id] = course;
    });
    return map;
  }, [courses]);

  const courseBasedSchedules = useMemo(() => {
    const rows = [];
    courses.forEach((course) => {
      const selectedDays = Array.isArray(course.weeklySchedule)
        ? course.weeklySchedule
        : [];
      const days = selectedDays.length ? selectedDays : ["Mon"];

      days.forEach((day) => {
        rows.push({
          id: `course-${course.id}-${day}`,
          source: "course",
          sourceId: course.id,
          title: course.courseName || "Untitled Course",
          courseId: course.id,
          instructor: course.instructor || "",
          roomLocation: course.roomLocation || "",
          color: course.color || "#b6d1a7",
          dayOfWeek: day,
          startTime: course.startTime || "",
          endTime: course.endTime || "",
          assignedDate: course.startDate || "",
        });
      });
    });
    return rows;
  }, [courses]);

  const customSchedulesExpanded = useMemo(() => {
    const rows = [];

    schedules.forEach((item) => {
      const days = normalizeSelectedDays(item);
      days.forEach((day) => {
        rows.push({
          ...item,
          id: `${item.id}-${day}`,
          source: "custom",
          sourceId: item.id,
          dayOfWeek: day,
        });
      });
    });

    return rows;
  }, [schedules]);

  const mergedSchedules = useMemo(() => {
    return [...courseBasedSchedules, ...customSchedulesExpanded];
  }, [courseBasedSchedules, customSchedulesExpanded]);

  const selectedDayItems = useMemo(() => {
    return mergedSchedules
      .filter((item) => (item.dayOfWeek || "Mon") === selectedDay)
      .sort(
        (a, b) =>
          parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime),
      );
  }, [mergedSchedules, selectedDay]);

  const headerItem = useMemo(() => {
    if (!selectedDayItems.length) return null;

    const expandedWithDate = selectedDayItems.map((item) => ({
      ...item,
      nextAt: getNextOccurrenceFromDay(item.dayOfWeek || "Mon", item.startTime),
    }));

    expandedWithDate.sort((a, b) => a.nextAt.getTime() - b.nextAt.getTime());
    return expandedWithDate[0] || null;
  }, [selectedDayItems]);

  const openCreate = () => {
    const firstCourse = courses[0];
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      courseId: firstCourse?.id || "",
      title: firstCourse?.courseName || "",
      instructor: firstCourse?.instructor || "",
      roomLocation: firstCourse?.roomLocation || "",
      startTime: firstCourse?.startTime || "",
      endTime: firstCourse?.endTime || "",
      color: firstCourse?.color || "#b9d3e8",
      selectedDays:
        Array.isArray(firstCourse?.weeklySchedule) &&
        firstCourse.weeklySchedule.length
          ? firstCourse.weeklySchedule
          : ["Mon"],
      assignedDate: firstCourse?.startDate
        ? new Date(firstCourse.startDate)
        : new Date(),
    });
    setFormError("");
    setShowDatePicker(false);
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    if (item.source !== "custom") return;

    const assignedDate = item.assignedDate
      ? new Date(item.assignedDate)
      : new Date();
    setEditingItem(item);
    setForm({
      title: item.title || "",
      courseId: item.courseId || courses[0]?.id || "",
      selectedDays: normalizeSelectedDays(item),
      assignedDate,
      startTime: item.startTime || "",
      endTime: item.endTime || "",
      instructor: item.instructor || "",
      roomLocation: item.roomLocation || item.location || "",
      color: item.color || "#b9d3e8",
    });
    setFormError("");
    setShowDatePicker(false);
    setIsModalOpen(true);
  };

  const onPickCourse = (courseId) => {
    const course = courseMap[courseId];
    if (!course) return;

    setForm((prev) => ({
      ...prev,
      courseId,
      title: prev.title || course.courseName || "",
      instructor: course.instructor || "",
      roomLocation: course.roomLocation || "",
      startTime: course.startTime || "",
      endTime: course.endTime || "",
      color: course.color || prev.color,
      selectedDays:
        Array.isArray(course.weeklySchedule) && course.weeklySchedule.length
          ? course.weeklySchedule
          : prev.selectedDays,
      assignedDate: course.startDate
        ? new Date(course.startDate)
        : prev.assignedDate,
    }));
  };

  const saveSchedule = async () => {
    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }

    if (!form.selectedDays.length) {
      setFormError("Select at least one day.");
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        courseId: form.courseId || "",
        color: form.color,
        selectedDays: form.selectedDays,
        dayOfWeek: form.selectedDays[0],
        day: form.selectedDays[0],
        assignedDate: form.assignedDate?.toISOString?.() || "",
        startTime: form.startTime,
        endTime: form.endTime,
        instructor: form.instructor,
        roomLocation: form.roomLocation,
        location: form.roomLocation,
      };

      if (editingItem?.sourceId) {
        await updateSchedule(editingItem.sourceId, payload);
      } else {
        await createSchedule(payload);
      }

      setIsModalOpen(false);
      setEditingItem(null);
      setForm(EMPTY_FORM);
      setFormError("");
    } catch {
      setFormError("Failed to save schedule item.");
    }
  };

  const removeSchedule = (item) => {
    if (item.source !== "custom") return;

    Alert.alert("Delete Schedule", `Delete \"${item.title || "Untitled"}\"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteSchedule(item.sourceId);
          } catch {
            Alert.alert("Error", "Failed to delete schedule item.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Schedule</Text>
          <Pressable style={styles.addButton} onPress={openCreate}>
            <Feather name="plus" size={24} color="#fff" />
          </Pressable>
        </View>

        <View
          style={[
            styles.nextClassCard,
            { backgroundColor: headerItem?.color || "#b6d1a7" },
          ]}
        >
          <Text style={styles.nextLabel}>{selectedDay} Focus</Text>
          <Text style={styles.nextTitle}>
            {headerItem?.title || "No class yet"}
          </Text>
          <Text style={styles.nextSub}>
            {courseMap[headerItem?.courseId]?.courseName || "Class"}
          </Text>
          <View style={styles.nextTimeRow}>
            <Ionicons name="time-outline" size={16} color="#f3f8f0" />
            <Text style={styles.nextTimeText}>
              {headerItem
                ? `${headerItem.startTime || "--:--"}${
                    headerItem.endTime ? ` - ${headerItem.endTime}` : ""
                  }`
                : "--:--"}
            </Text>
          </View>
          {headerItem?.roomLocation ? (
            <Text style={styles.nextMetaText}>{headerItem.roomLocation}</Text>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayTabsRow}
        >
          {WEEK_DAYS.map((day) => (
            <Pressable
              key={day}
              style={[
                styles.dayTab,
                selectedDay === day && styles.dayTabActive,
              ]}
              onPress={() => setSelectedDay(day)}
            >
              <Text
                style={[
                  styles.dayTabText,
                  selectedDay === day && styles.dayTabTextActive,
                ]}
              >
                {day}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {loading ? (
          <Text style={styles.emptyText}>Loading schedule...</Text>
        ) : null}
        {error ? (
          <Text style={styles.emptyText}>Failed to load schedule.</Text>
        ) : null}

        {!loading && !error ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {selectedDayItems.map((item) => (
              <View key={item.id} style={styles.listCard}>
                <View
                  style={[
                    styles.leftStripe,
                    { backgroundColor: item.color || "#b9d3e8" },
                  ]}
                />
                <View style={styles.listBody}>
                  <View style={styles.listHeaderRow}>
                    <Text style={styles.cardTitle}>
                      {item.title || "Untitled"}
                    </Text>
                    <View
                      style={[
                        styles.courseDot,
                        { backgroundColor: item.color || "#b9d3e8" },
                      ]}
                    />
                  </View>
                  <Text style={styles.cardSub}>
                    {courseMap[item.courseId]?.courseName || ""}
                  </Text>
                  <View style={styles.timeRow}>
                    <Ionicons name="time-outline" size={15} color="#6c615b" />
                    <Text style={styles.timeText}>
                      {`${item.startTime || "--:--"} - ${item.endTime || "--:--"}`}
                    </Text>
                  </View>
                  {item.assignedDate ? (
                    <Text style={styles.dateText}>
                      {new Date(item.assignedDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </Text>
                  ) : null}
                </View>
                {item.source === "custom" ? (
                  <View style={styles.actionsInline}>
                    <Pressable
                      onPress={() => openEdit(item)}
                      style={styles.iconButton}
                    >
                      <Feather name="edit-2" size={15} color="#6d625d" />
                    </Pressable>
                    <Pressable
                      onPress={() => removeSchedule(item)}
                      style={styles.iconButton}
                    >
                      <Feather name="trash-2" size={15} color="#9a4f4f" />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}

            {selectedDayItems.length === 0 ? (
              <Text style={styles.emptyText}>No classes on {selectedDay}.</Text>
            ) : null}
          </ScrollView>
        ) : null}
      </View>

      <Modal
        visible={isModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <KeyboardAvoidingModal>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingItem ? "Edit Schedule" : "Add Schedule"}
            </Text>

            <Text style={styles.label}>Course</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pillsRow}
            >
              {courses.map((course) => (
                <Pressable
                  key={course.id}
                  style={[
                    styles.pill,
                    form.courseId === course.id && styles.pillActive,
                  ]}
                  onPress={() => onPickCourse(course.id)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      form.courseId === course.id && styles.pillTextActive,
                    ]}
                  >
                    {course.courseName}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.label}>Title *</Text>
            <TextInput
              value={form.title}
              onChangeText={(value) =>
                setForm((prev) => ({ ...prev, title: value }))
              }
              style={styles.input}
              placeholder="Schedule title"
              placeholderTextColor="#978a84"
            />

            <Text style={styles.label}>Days (select many)</Text>
            <WeeklyScheduleSelector
              selectedDays={form.selectedDays}
              onChange={(days) =>
                setForm((prev) => ({ ...prev, selectedDays: days }))
              }
            />

            <Text style={styles.label}>Assigned Date</Text>
            <Pressable
              style={styles.dateField}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={16} color="#7e726b" />
              <Text style={styles.dateFieldText}>
                {form.assignedDate.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </Pressable>

            {showDatePicker ? (
              <DateTimePicker
                value={form.assignedDate}
                mode="date"
                display="default"
                onChange={(_event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setForm((prev) => ({
                      ...prev,
                      assignedDate: selectedDate,
                    }));
                  }
                }}
              />
            ) : null}

            <View style={styles.inlineInputs}>
              <View style={styles.inlineBlock}>
                <Text style={styles.label}>Start</Text>
                <TextInput
                  value={form.startTime}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, startTime: value }))
                  }
                  style={styles.input}
                  placeholder="09:00 AM"
                  placeholderTextColor="#978a84"
                />
              </View>
              <View style={styles.inlineBlock}>
                <Text style={styles.label}>End</Text>
                <TextInput
                  value={form.endTime}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, endTime: value }))
                  }
                  style={styles.input}
                  placeholder="10:30 AM"
                  placeholderTextColor="#978a84"
                />
              </View>
            </View>

            <Text style={styles.label}>Location</Text>
            <TextInput
              value={form.roomLocation}
              onChangeText={(value) =>
                setForm((prev) => ({ ...prev, roomLocation: value }))
              }
              style={styles.input}
              placeholder="Room"
              placeholderTextColor="#978a84"
            />

            <Text style={styles.label}>Instructor</Text>
            <TextInput
              value={form.instructor}
              onChangeText={(value) =>
                setForm((prev) => ({ ...prev, instructor: value }))
              }
              style={styles.input}
              placeholder="Instructor"
              placeholderTextColor="#978a84"
            />

            <Text style={styles.label}>Color</Text>
            <View style={styles.colorRow}>
              {COLOR_OPTIONS.map((color) => (
                <Pressable
                  key={color}
                  style={[
                    styles.colorChoice,
                    { backgroundColor: color },
                    form.color === color && styles.colorChoiceActive,
                  ]}
                  onPress={() => setForm((prev) => ({ ...prev, color }))}
                />
              ))}
            </View>

            {formError ? (
              <Text style={styles.formError}>{formError}</Text>
            ) : null}

            <View style={styles.actionsRow}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setIsModalOpen(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={saveSchedule}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingModal>
      </Modal>
    </SafeAreaView>
  );
}

function KeyboardAvoidingModal({ children }) {
  return (
    <KeyboardAvoidingView
      style={styles.modalOverlay}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View>{children}</View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8f5f4" },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 10 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: {
    fontSize: 50,
    color: "#2b2322",
    fontFamily: "Georgia",
    fontWeight: "700",
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#2d2524",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 9,
  },
  nextClassCard: {
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 16,
  },
  nextLabel: {
    color: "#ecf4e6",
    fontSize: 18,
    marginBottom: 4,
  },
  nextTitle: {
    color: "#f4fbef",
    fontSize: 40,
    fontFamily: "Georgia",
    fontWeight: "700",
  },
  nextSub: {
    color: "#ebf3e8",
    fontSize: 28,
    marginTop: 2,
    marginBottom: 4,
  },
  nextTimeRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nextTimeText: {
    color: "#f3f8f0",
    fontSize: 22,
    fontWeight: "500",
  },
  nextMetaText: {
    marginTop: 6,
    color: "#f0f8eb",
    fontSize: 14,
  },
  dayTabsRow: {
    gap: 10,
    paddingBottom: 8,
    marginBottom: 8,
  },
  dayTab: {
    minWidth: 56,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#ddd5d0",
    backgroundColor: "#f6f3f2",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  dayTabActive: {
    backgroundColor: "#2d2524",
    borderColor: "#2d2524",
  },
  dayTabText: {
    color: "#655a54",
    fontSize: 16,
    fontWeight: "600",
  },
  dayTabTextActive: {
    color: "#fff",
  },
  listContent: { paddingBottom: 32, gap: 12 },
  listCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dfd8d3",
    backgroundColor: "#fffdfc",
    flexDirection: "row",
    paddingVertical: 12,
    paddingRight: 12,
    overflow: "hidden",
  },
  leftStripe: {
    width: 4,
    borderRadius: 2,
    marginRight: 10,
    marginLeft: 0,
  },
  listBody: {
    flex: 1,
  },
  listHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 30,
    fontWeight: "700",
    color: "#2f2422",
    fontFamily: "Georgia",
    flex: 1,
  },
  cardSub: { marginTop: 2, color: "#655a54", fontSize: 24 },
  timeRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: { color: "#655a54", fontSize: 22 },
  dateText: {
    marginTop: 5,
    color: "#8a7f79",
    fontSize: 16,
  },
  courseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  actionsInline: { justifyContent: "space-between", marginLeft: 8 },
  iconButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f1eae6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  emptyText: {
    marginTop: 24,
    textAlign: "center",
    color: "#756963",
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
    padding: 14,
  },
  modalCard: {
    borderRadius: 24,
    backgroundColor: "#fffdfc",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 30,
    color: "#2b2322",
    fontWeight: "700",
    fontFamily: "Georgia",
    marginBottom: 10,
  },
  label: {
    marginTop: 10,
    marginBottom: 6,
    fontSize: 13,
    color: "#6b5f58",
    fontWeight: "700",
  },
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dfd7d2",
    backgroundColor: "#f5f0ed",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#2f2623",
  },
  dateField: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dfd7d2",
    backgroundColor: "#f5f0ed",
    paddingHorizontal: 12,
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  dateFieldText: {
    color: "#2f2623",
    fontSize: 15,
    fontWeight: "500",
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10,
    columnGap: 10,
    marginTop: 2,
  },
  colorChoice: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d5cec8",
  },
  colorChoiceActive: { borderColor: "#2f2422", borderWidth: 2 },
  pillsRow: { flexDirection: "row", gap: 8 },
  pill: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d9d0ca",
    backgroundColor: "#f8f5f4",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: "#2f2422", borderColor: "#2f2422" },
  pillText: { color: "#5e534c", fontWeight: "600", fontSize: 13 },
  pillTextActive: { color: "#fff" },
  inlineInputs: { flexDirection: "row", gap: 10 },
  inlineBlock: { flex: 1 },
  formError: {
    marginTop: 10,
    color: "#b84c4c",
    fontSize: 13,
    fontWeight: "600",
  },
  actionsRow: { marginTop: 10, flexDirection: "row", gap: 10 },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: "#625750", fontWeight: "600", fontSize: 15 },
  saveButton: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#2f2422",
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { color: "#ffffff", fontWeight: "700", fontSize: 15 },
});
