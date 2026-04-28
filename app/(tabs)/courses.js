import { Feather, Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CourseCard from "../../components/course/CourseCard";
import WeeklyScheduleSelector from "../../components/course/WeeklyScheduleSelector";
import { useCourses } from "../../features/courses/useCourses";

const COLORS = [
  "#b6d1a7",
  "#e5b0b4",
  "#bea9d9",
  "#e8cfab",
  "#9fcfc8",
  "#d9bda6",
  "#b9d3e8",
  "#c9d7aa",
];

const EMPTY_FORM = {
  courseName: "",
  color: COLORS[0],
  instructor: "",
  roomLocation: "",
  startTime: "",
  endTime: "",
};

export default function CoursesScreen() {
  const router = useRouter();
  const { courses, loading, error, createCourse, updateCourse, deleteCourse } =
    useCourses();
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const filteredCourses = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return courses;
    return courses.filter((course) =>
      String(course.courseName || "")
        .toLowerCase()
        .includes(keyword),
    );
  }, [courses, query]);

  const openCreateCourse = () => {
    setEditingCourse(null);
    setForm(EMPTY_FORM);
    setWeeklySchedule([]);
    setStartDate(new Date());
    setShowDatePicker(false);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditCourse = (course) => {
    setEditingCourse(course);
    setForm({
      courseName: course.courseName || "",
      color: course.color || COLORS[0],
      instructor: course.instructor || "",
      roomLocation: course.roomLocation || "",
      startTime: course.startTime || "",
      endTime: course.endTime || "",
    });
    setWeeklySchedule(
      Array.isArray(course.weeklySchedule) ? course.weeklySchedule : [],
    );
    setStartDate(course.startDate ? new Date(course.startDate) : new Date());
    setShowDatePicker(false);
    setFormError("");
    setIsModalOpen(true);
  };

  const saveCourse = async () => {
    if (!form.courseName.trim()) {
      setFormError("Course name is required.");
      return;
    }

    try {
      const payload = {
        courseName: form.courseName,
        color: form.color,
        instructor: form.instructor,
        roomLocation: form.roomLocation,
        startTime: (form.startTime || "").trim(),
        endTime: (form.endTime || "").trim(),
        weeklySchedule,
        startDate: startDate.toISOString(),
      };

      if (editingCourse?.id) {
        await updateCourse(editingCourse.id, payload);
      } else {
        await createCourse(payload);
      }

      setIsModalOpen(false);
      setForm(EMPTY_FORM);
      setEditingCourse(null);
      setFormError("");
    } catch (_error) {
      setFormError("Failed to save course.");
    }
  };

  const removeCourse = (courseId, courseName) => {
    Alert.alert("Delete Course", `Delete \"${courseName}\"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteCourse(courseId);
          } catch {
            Alert.alert("Error", "Failed to delete course.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Courses</Text>

        <View style={styles.searchShell}>
          <Ionicons name="search-outline" size={20} color="#7d726c" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search courses..."
            placeholderTextColor="#9a8f89"
            style={styles.searchInput}
          />
        </View>

        {loading ? (
          <Text style={styles.emptyText}>Loading courses...</Text>
        ) : null}
        {error ? (
          <Text style={styles.emptyText}>Failed to load courses.</Text>
        ) : null}

        {!loading && !error ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContent}
          >
            <View style={styles.courseGrid}>
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onDelete={removeCourse}
                  onEdit={openEditCourse}
                  onViewDetails={(item) =>
                    router.push({
                      pathname: "/course/[id]",
                      params: { id: item.id },
                    })
                  }
                  onPress={(item) =>
                    router.push({
                      pathname: "/course/[id]",
                      params: { id: item.id },
                    })
                  }
                />
              ))}
            </View>

            {filteredCourses.length === 0 ? (
              <Text style={styles.emptyText}>No matching courses found.</Text>
            ) : null}
          </ScrollView>
        ) : null}

        <Pressable style={styles.fab} onPress={openCreateCourse}>
          <Feather name="plus" size={32} color="#ffffff" />
        </Pressable>
      </View>

      <Modal
        visible={isModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingCourse ? "Edit Course" : "Add Course"}
            </Text>

            <Text style={styles.label}>Course Name *</Text>
            <TextInput
              value={form.courseName}
              onChangeText={(value) =>
                setForm((prev) => ({ ...prev, courseName: value }))
              }
              style={styles.input}
              placeholder="Course name"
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

            <Text style={styles.label}>Room</Text>
            <TextInput
              value={form.roomLocation}
              onChangeText={(value) =>
                setForm((prev) => ({ ...prev, roomLocation: value }))
              }
              style={styles.input}
              placeholder="Room"
              placeholderTextColor="#978a84"
            />

            <Text style={styles.label}>Weekly Schedule</Text>
            <WeeklyScheduleSelector
              selectedDays={weeklySchedule}
              onChange={setWeeklySchedule}
            />

            <View style={styles.timeRow}>
              <View style={styles.timeFieldWrap}>
                <Text style={styles.label}>Start Time</Text>
                <TextInput
                  value={form.startTime}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, startTime: value }))
                  }
                  style={styles.input}
                  placeholder="e.g. 9:00 AM"
                  placeholderTextColor="#978a84"
                />
              </View>
              <View style={styles.timeFieldWrap}>
                <Text style={styles.label}>End Time</Text>
                <TextInput
                  value={form.endTime}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, endTime: value }))
                  }
                  style={styles.input}
                  placeholder="e.g. 10:30 AM"
                  placeholderTextColor="#978a84"
                />
              </View>
            </View>

            <Text style={styles.label}>Start Date</Text>
            <Pressable
              style={styles.dateField}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={16} color="#7e726b" />
              <Text style={styles.dateFieldText}>
                {startDate.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </Pressable>

            {showDatePicker ? (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="default"
                onChange={(_event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setStartDate(selectedDate);
                  }
                }}
              />
            ) : null}

            <Text style={styles.label}>Folder Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map((color) => (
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
              <Pressable style={styles.saveButton} onPress={saveCourse}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8f5f4" },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 10 },
  title: {
    fontSize: 34,
    color: "#2b2322",
    fontFamily: "Georgia",
    fontWeight: "700",
    marginBottom: 16,
  },
  searchShell: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dbd4cf",
    backgroundColor: "#fffdfc",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 18,
  },
  searchInput: { flex: 1, fontSize: 18, color: "#352d29" },
  gridContent: { paddingBottom: 140 },
  courseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
  emptyText: {
    marginTop: 24,
    textAlign: "center",
    color: "#756963",
    fontSize: 15,
  },
  fab: {
    position: "absolute",
    left: "50%",
    marginLeft: -30,
    bottom: 105,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d2524",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 9,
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
  timeRow: {
    flexDirection: "row",
    gap: 10,
  },
  timeFieldWrap: {
    flex: 1,
  },
  dateField: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dfd7d2",
    backgroundColor: "#f5f0ed",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateFieldText: {
    fontSize: 14,
    color: "#2f2623",
    fontWeight: "600",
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
