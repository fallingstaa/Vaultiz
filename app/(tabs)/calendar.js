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

import { useCourses } from "../../features/courses/useCourses";
import { useEvents } from "../../features/events/useEvents";
import { useTasks } from "../../features/tasks/useTasks";

const WEEK_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const EVENT_PURPLE = "#9a7ed6";

const COLOR_OPTIONS = [
  EVENT_PURPLE,
  "#e5b0b4",
  "#b9d3e8",
  "#b6d1a7",
  "#bea9d9",
  "#e8cfab",
  "#9fcfc8",
];

const EMPTY_FORM = {
  title: "",
  date: new Date(),
  startTime: "",
  endTime: "",
  location: "",
  color: EVENT_PURPLE,
};

function formatDateKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseAnyDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value?.toDate === "function") {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value === "string") {
    const iso = new Date(`${value}T00:00:00`);
    if (!Number.isNaN(iso.getTime())) return iso;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildMonthGrid(monthAnchor) {
  const start = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1);
  const end = new Date(
    monthAnchor.getFullYear(),
    monthAnchor.getMonth() + 1,
    0,
  );

  const startDay = start.getDay();
  const totalDays = end.getDate();
  const cells = [];

  for (let i = 0; i < startDay; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(
      new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), day),
    );
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export default function CalendarScreen() {
  const { events, loading, error, createEvent, updateEvent, deleteEvent } =
    useEvents();
  const { todos } = useTasks();
  useCourses();

  const today = useMemo(() => new Date(), []);
  const [monthCursor, setMonthCursor] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(today);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const mergedItems = useMemo(() => {
    const normalizedEvents = events
      .map((item) => {
        const date = parseAnyDate(item.date);
        if (!date) return null;
        return {
          id: `event-${item.id}`,
          sourceId: item.id,
          type: "event",
          title: item.title || "Untitled event",
          date,
          dateKey: formatDateKey(date),
          startTime: item.startTime || "",
          endTime: item.endTime || "",
          location: item.location || "",
          notes: item.notes || "",
          color: item.color || EVENT_PURPLE,
          raw: item,
        };
      })
      .filter(Boolean);

    const normalizedTodos = todos
      .map((todo) => {
        const date = parseAnyDate(todo.deadline);
        if (!date) return null;
        return {
          id: `todo-${todo.id}`,
          sourceId: todo.id,
          type: "todo",
          title: todo.title || "Untitled task",
          date,
          dateKey: formatDateKey(date),
          startTime: "",
          endTime: "",
          location: "",
          notes: todo.description || "",
          color: "#b6d1a7",
          raw: todo,
        };
      })
      .filter(Boolean);

    return [...normalizedEvents, ...normalizedTodos].sort(
      (a, b) => a.date.getTime() - b.date.getTime(),
    );
  }, [events, todos]);

  const markersByDate = useMemo(() => {
    const map = {};
    mergedItems.forEach((item) => {
      if (!map[item.dateKey]) {
        map[item.dateKey] = { hasEvent: false, hasTodo: false };
      }
      if (item.type === "event") map[item.dateKey].hasEvent = true;
      if (item.type === "todo") map[item.dateKey].hasTodo = true;
    });
    return map;
  }, [mergedItems]);

  const selectedDateKey = useMemo(
    () => formatDateKey(selectedDate),
    [selectedDate],
  );

  const monthGrid = useMemo(() => buildMonthGrid(monthCursor), [monthCursor]);

  const openCreate = () => {
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      date: selectedDate,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditEvent = (item) => {
    if (item.type !== "event") return;
    setEditingItem(item);
    setForm({
      title: item.raw.title || "",
      date: parseAnyDate(item.raw.date) || selectedDate,
      startTime: item.raw.startTime || "",
      endTime: item.raw.endTime || "",
      location: item.raw.location || "",
      color: item.raw.color || EVENT_PURPLE,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const saveEvent = async () => {
    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }

    const dateKey = formatDateKey(form.date);
    if (!dateKey) {
      setFormError("Date is required.");
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        date: dateKey,
        startTime: form.startTime,
        endTime: form.endTime,
        location: form.location,
        color: form.color || EVENT_PURPLE,
      };

      if (editingItem?.sourceId) {
        await updateEvent(editingItem.sourceId, payload);
      } else {
        await createEvent(payload);
      }

      setIsModalOpen(false);
      setEditingItem(null);
      setForm(EMPTY_FORM);
      setFormError("");
    } catch {
      setFormError("Failed to save event.");
    }
  };

  const removeEvent = (item) => {
    if (item.type !== "event") return;
    Alert.alert("Delete Event", `Delete \"${item.title}\"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteEvent(item.sourceId);
          } catch {
            Alert.alert("Error", "Failed to delete event.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Calendar</Text>
          <Pressable style={styles.addButton} onPress={openCreate}>
            <Feather name="plus" size={24} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <Text style={styles.monthLabel}>
              {monthCursor.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </Text>
            <View style={styles.monthControls}>
              <Pressable
                style={styles.monthControlBtn}
                onPress={() =>
                  setMonthCursor(
                    new Date(
                      monthCursor.getFullYear(),
                      monthCursor.getMonth() - 1,
                      1,
                    ),
                  )
                }
              >
                <Feather name="chevron-left" size={18} color="#6a5e58" />
              </Pressable>
              <Pressable
                style={styles.monthControlBtn}
                onPress={() =>
                  setMonthCursor(
                    new Date(
                      monthCursor.getFullYear(),
                      monthCursor.getMonth() + 1,
                      1,
                    ),
                  )
                }
              >
                <Feather name="chevron-right" size={18} color="#6a5e58" />
              </Pressable>
            </View>
          </View>

          <View style={styles.weekHeaderRow}>
            {WEEK_HEADERS.map((label) => (
              <Text key={label} style={styles.weekHeaderText}>
                {label}
              </Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {monthGrid.map((dayDate, idx) => {
              if (!dayDate) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }

              const key = formatDateKey(dayDate);
              const marker = markersByDate[key];
              const isToday = key === formatDateKey(today);
              const isSelected = key === selectedDateKey;

              return (
                <Pressable
                  key={key}
                  style={styles.dayCell}
                  onPress={() => setSelectedDate(dayDate)}
                >
                  <View
                    style={[
                      styles.dayNumberWrap,
                      (isSelected || isToday) && styles.dayNumberWrapActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        (isSelected || isToday) && styles.dayNumberActive,
                      ]}
                    >
                      {dayDate.getDate()}
                    </Text>
                  </View>
                  {marker ? (
                    <View
                      style={[
                        styles.dot,
                        marker.hasEvent ? styles.dotEvent : styles.dotTodo,
                      ]}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          <Text style={styles.sectionTitle}>All Event and Todo List</Text>

          {loading ? (
            <Text style={styles.emptyText}>Loading events...</Text>
          ) : null}
          {error ? (
            <Text style={styles.emptyText}>Failed to load events.</Text>
          ) : null}

          {mergedItems.map((item) => (
            <View
              key={`all-${item.id}`}
              style={[
                styles.allItemCard,
                item.type === "event" ? styles.eventCard : styles.todoCard,
              ]}
            >
              <View style={styles.allItemTop}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                {item.type === "event" ? (
                  <View style={styles.actionsInline}>
                    <Pressable
                      onPress={() => openEditEvent(item)}
                      style={styles.iconButton}
                    >
                      <Feather name="edit-2" size={15} color="#fff" />
                    </Pressable>
                    <Pressable
                      onPress={() => removeEvent(item)}
                      style={styles.iconButton}
                    >
                      <Feather name="trash-2" size={15} color="#fff" />
                    </Pressable>
                  </View>
                ) : null}
              </View>
              <View style={styles.itemMetaRow}>
                <Ionicons name="calendar-outline" size={14} color="#ffffff" />
                <Text style={styles.itemMetaText}>
                  {item.date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
              </View>
              <View style={styles.itemMetaRow}>
                <Ionicons name="time-outline" size={14} color="#ffffff" />
                <Text style={styles.itemMetaText}>
                  {item.startTime || "All day"}
                  {item.endTime ? `-${item.endTime}` : ""}
                </Text>
              </View>
              {item.location ? (
                <Text style={styles.itemMetaText}>{item.location}</Text>
              ) : null}
              {item.notes ? (
                <Text style={styles.itemMetaText}>{item.notes}</Text>
              ) : null}
            </View>
          ))}

          {!mergedItems.length && !loading && !error ? (
            <Text style={styles.emptyText}>
              No events or to-do with date yet.
            </Text>
          ) : null}
        </ScrollView>
      </View>

      <Modal
        visible={isModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 18 : 0}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalScrollContent}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>
                {editingItem ? "Edit Event" : "Add Event"}
              </Text>

              <Text style={styles.label}>Title *</Text>
              <TextInput
                value={form.title}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, title: value }))
                }
                style={styles.input}
                placeholder="Event title"
                placeholderTextColor="#978a84"
              />

              <Text style={styles.label}>Date *</Text>
              <Pressable
                style={styles.dateField}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={16} color="#7e726b" />
                <Text style={styles.dateFieldText}>
                  {form.date.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </Pressable>

              {showDatePicker ? (
                <DateTimePicker
                  value={form.date}
                  mode="date"
                  display="default"
                  onChange={(_event, selectedDateValue) => {
                    setShowDatePicker(false);
                    if (selectedDateValue) {
                      setForm((prev) => ({ ...prev, date: selectedDateValue }));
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
                    placeholder="11:00 PM"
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
                    placeholder="11:59 PM"
                    placeholderTextColor="#978a84"
                  />
                </View>
              </View>

              <Text style={styles.label}>Location</Text>
              <TextInput
                value={form.location}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, location: value }))
                }
                style={styles.input}
                placeholder="Location"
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
                <Pressable style={styles.saveButton} onPress={saveEvent}>
                  <Text style={styles.saveText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8f5f4" },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 10 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 46,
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
  calendarCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#e0d9d4",
    backgroundColor: "#fffdfc",
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 28,
    fontFamily: "Georgia",
    fontWeight: "700",
    color: "#2f2623",
  },
  monthControls: {
    flexDirection: "row",
    gap: 8,
  },
  monthControlBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f0eae7",
    alignItems: "center",
    justifyContent: "center",
  },
  weekHeaderRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekHeaderText: {
    flex: 1,
    textAlign: "center",
    color: "#8c8079",
    fontSize: 12,
    fontWeight: "500",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 5,
  },
  dayNumberWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumberWrapActive: {
    backgroundColor: "#2d2524",
  },
  dayNumber: {
    color: "#312824",
    fontSize: 16,
    fontWeight: "500",
  },
  dayNumberActive: {
    color: "#fff",
  },
  dot: {
    marginTop: 2,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotEvent: {
    backgroundColor: EVENT_PURPLE,
  },
  dotTodo: {
    backgroundColor: "#b6d1a7",
  },
  sectionTitle: {
    marginTop: 12,
    marginBottom: 10,
    fontSize: 28,
    fontFamily: "Georgia",
    fontWeight: "700",
    color: "#2f2422",
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 20,
    gap: 10,
  },
  itemCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  allItemCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  eventCard: {
    backgroundColor: EVENT_PURPLE,
  },
  todoCard: {
    backgroundColor: "#9cc18d",
  },
  allItemTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  actionsInline: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: {
    color: "#ffffff",
    fontFamily: "Georgia",
    fontSize: 24,
    fontWeight: "700",
  },
  itemMetaRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  itemMetaText: {
    color: "#f8f5fb",
    fontSize: 14,
  },
  itemTypeText: {
    marginTop: 6,
    color: "rgba(255,255,255,0.95)",
    fontWeight: "700",
    fontSize: 14,
  },
  emptyText: {
    marginTop: 10,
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
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
  },
  modalCard: {
    borderRadius: 24,
    backgroundColor: "#fffdfc",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    maxHeight: "82%",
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
