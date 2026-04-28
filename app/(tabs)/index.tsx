import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Keyboard,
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
import { Swipeable } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../features/auth/useAuth.js";
import { useCourses } from "../../features/courses/useCourses.js";
import { useProfile } from "../../features/profile/useProfile.js";
import { useTasks } from "../../features/tasks/useTasks.js";

const LOGO_OPTIONS = [
  { id: "student-id", label: "Student ID" },
  { id: "ssc", label: "SSC" },
  { id: "academic-victim", label: "Academic Victim" },
  { id: "academic-slayer", label: "Academic Slayer" },
];

const CARD_COLOR_OPTIONS = [
  "#ffffff",
  "#b8d6ab",
  "#b8cfe8",
  "#f0c6d4",
  "#f5d2a2",
  "#c7d7b6",
  "#d6c4ea",
];

export default function HomeScreen() {
  const { user } = useAuth();
  const {
    profile: userProfile,
    loading: userProfileLoading,
    createProfile,
    updateProfile,
  } = useProfile() as any;
  const {
    todos,
    loading: todosLoading,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodoCompleted,
  } = useTasks() as any;
  const { courses } = useCourses() as any;

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState<any>(() => ({
    name:
      userProfile?.name || user?.displayName || user?.email || "Student Name",
    birthday: userProfile?.birthday || "",
    school: userProfile?.school || "",
    yearLevel: userProfile?.yearLevel || "",
    cardColor: userProfile?.cardColor || "#b8d6ab",
    logo: userProfile?.logo || "student-id",
    profileImageUri: userProfile?.profileImageUri || user?.photoURL || "",
  }));
  const [isTodoModalOpen, setIsTodoModalOpen] = useState(false);
  const [isTodoDetailModalOpen, setIsTodoDetailModalOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<any>(null);
  const [editingTodoId, setEditingTodoId] = useState("");
  const [todoForm, setTodoForm] = useState<any>({
    title: "",
    description: "",
  });
  const [todoError, setTodoError] = useState("");
  const [isDeadlineEnabled, setIsDeadlineEnabled] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [deadlineAt, setDeadlineAt] = useState(new Date());
  const [filterStatus, setFilterStatus] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [labelType, setLabelType] = useState<"course" | "custom" | "">("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [customLabelName, setCustomLabelName] = useState("");
  const [customLabelDesc, setCustomLabelDesc] = useState("");
  const profileLoading = userProfileLoading;

  const getFirstName = (fullName: any) => {
    if (!fullName || typeof fullName !== "string") return "Student";
    const part = fullName.trim().split(/\s+/)[0];
    return part || "Student";
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const formatBirthday = (value: any) => {
    if (!value) return "--/--";

    if (typeof value?.toDate === "function") {
      const d = value.toDate();
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    }

    if (value instanceof Date) {
      return value.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });
    }

    if (typeof value === "string") return value;
    return "--/--";
  };

  useEffect(() => {
    setProfileDraft({
      name:
        userProfile?.name || user?.displayName || user?.email || "Student Name",
      birthday: userProfile?.birthday || "",
      school: userProfile?.school || "",
      yearLevel: userProfile?.yearLevel || "",
      cardColor: userProfile?.cardColor || "#b8d6ab",
      logo: userProfile?.logo || "student-id",
      profileImageUri: userProfile?.profileImageUri || user?.photoURL || "",
    });
  }, [user?.displayName, user?.email, user?.photoURL, userProfile]);

  const openProfileModal = () => setIsProfileModalOpen(true);

  const openCreateTodoModal = () => {
    setEditingTodoId("");
    setTodoForm({ title: "", description: "" });
    setTodoError("");
    setIsDeadlineEnabled(false);
    setDeadlineAt(new Date());
    setShowDatePicker(false);
    setShowTimePicker(false);
    setLabelType("");
    setSelectedCourseId("");
    setCustomLabelName("");
    setCustomLabelDesc("");
    setIsTodoModalOpen(true);
  };

  const openEditTodoModal = (todo: any) => {
    setEditingTodoId(todo.id);
    setTodoForm({
      title: todo.title || "",
      description: todo.description || "",
    });
    setIsDeadlineEnabled(Boolean(todo.deadline));
    setDeadlineAt(todo.deadline ? new Date(todo.deadline) : new Date());
    setTodoError("");
    setShowDatePicker(false);
    setShowTimePicker(false);
    setLabelType(todo.labelType || "");
    setSelectedCourseId(todo.courseId || "");
    setCustomLabelName(todo.customLabel?.labelName || "");
    setCustomLabelDesc(todo.customLabel?.labelDescription || "");
    setIsTodoModalOpen(true);
  };

  const openTodoDetailModal = (todo: any) => {
    setSelectedTodo(todo);
    setIsTodoDetailModalOpen(true);
  };

  const openTodoActions = (todo: any) => {
    openTodoDetailModal(todo);
  };

  const saveTodoHandler = async () => {
    const title = todoForm.title.trim();

    if (!title) {
      setTodoError("Title is required.");
      return;
    }
    if (!labelType) {
      setTodoError("Please select a label: Course or Custom.");
      return;
    }
    if (labelType === "course" && !selectedCourseId) {
      setTodoError("Please select a course.");
      return;
    }
    if (labelType === "custom" && !customLabelName.trim()) {
      setTodoError("Custom label name is required.");
      return;
    }

    const deadline = isDeadlineEnabled ? deadlineAt.toISOString() : null;
    const payload: any = {
      title,
      description: todoForm.description,
      deadline,
      labelType,
      courseId: labelType === "course" ? selectedCourseId : null,
      customLabel:
        labelType === "custom"
          ? {
              labelName: customLabelName.trim(),
              labelDescription: customLabelDesc.trim(),
            }
          : null,
    };

    try {
      if (editingTodoId) {
        await updateTodo(editingTodoId, payload);
      } else {
        await createTodo(payload);
      }
      setIsTodoModalOpen(false);
    } catch (e: any) {
      setTodoError(e?.message || "Unable to save to-do.");
    }
  };

  const deleteTodoHandler = (todoId: any) => {
    deleteTodo(todoId);
  };

  const toggleTodoHandler = (todoId: any) => {
    toggleTodoCompleted(todoId);
  };

  const saveProfileHandler = async () => {
    try {
      if (userProfile) {
        await updateProfile(userProfile.id, profileDraft);
      } else {
        await createProfile(profileDraft);
      }
      setIsProfileModalOpen(false);
    } catch (e: any) {
      console.error("Error saving profile:", e);
    }
  };

  const pickProfilePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission needed",
        "Allow photo access to upload an image.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileDraft((prev: any) => ({
        ...prev,
        profileImageUri: result.assets[0].uri,
      }));
    }
  };

  const renderBadgeLogo = (logoId: any, compact = false, cardSize = false) => {
    switch (logoId) {
      case "student-id":
        return (
          <View
            style={[
              styles.logoBadge,
              compact && styles.logoBadgeCompact,
              cardSize && styles.logoBadgeSmall,
            ]}
          >
            <Feather
              name="credit-card"
              size={cardSize ? 14 : compact ? 16 : 22}
              color="#1f1b1b"
            />
            <Text
              style={[
                styles.logoBadgeText,
                compact && styles.logoBadgeTextCompact,
                cardSize && { fontSize: 6 },
              ]}
            >
              ID
            </Text>
          </View>
        );
      case "ssc":
        return (
          <View
            style={[
              styles.logoBadge,
              styles.logoBadgeBlue,
              compact && styles.logoBadgeCompact,
              cardSize && styles.logoBadgeSmall,
            ]}
          >
            <Ionicons
              name="document-text-outline"
              size={cardSize ? 14 : compact ? 16 : 22}
              color="#fbe44d"
            />
            <Text
              style={[
                styles.logoBadgeText,
                compact && styles.logoBadgeTextCompact,
                cardSize && { fontSize: 6 },
              ]}
            >
              SSC
            </Text>
          </View>
        );
      case "academic-victim":
        return (
          <View
            style={[
              styles.logoBadge,
              styles.logoBadgePurple,
              compact && styles.logoBadgeCompact,
              cardSize && styles.logoBadgeSmall,
            ]}
          >
            <Ionicons
              name="sad-outline"
              size={cardSize ? 14 : compact ? 16 : 22}
              color="#ffffff"
            />
            <Text
              style={[
                styles.logoBadgeText,
                compact && styles.logoBadgeTextCompact,
                cardSize && { fontSize: 6 },
              ]}
            >
              Victim
            </Text>
          </View>
        );
      case "academic-slayer":
        return (
          <View
            style={[
              styles.logoBadge,
              styles.logoBadgeOrange,
              compact && styles.logoBadgeCompact,
              cardSize && styles.logoBadgeSmall,
            ]}
          >
            <Ionicons
              name="flame-outline"
              size={cardSize ? 14 : compact ? 16 : 22}
              color="#fff4d9"
            />
            <Text
              style={[
                styles.logoBadgeText,
                compact && styles.logoBadgeTextCompact,
                cardSize && { fontSize: 6 },
              ]}
            >
              Slayer
            </Text>
          </View>
        );
      default:
        return (
          <View
            style={[
              styles.logoBadge,
              compact && styles.logoBadgeCompact,
              cardSize && styles.logoBadgeSmall,
            ]}
          >
            <Feather
              name="credit-card"
              size={cardSize ? 14 : compact ? 16 : 22}
              color="#1f1b1b"
            />
            <Text
              style={[
                styles.logoBadgeText,
                compact && styles.logoBadgeTextCompact,
                cardSize && { fontSize: 6 },
              ]}
            >
              ID
            </Text>
          </View>
        );
    }
  };

  const renderProfilePhoto = (uri: string, small = false) => {
    if (uri) {
      return (
        <Image
          source={{ uri }}
          style={small ? styles.avatarImage : styles.photoPreviewImage}
        />
      );
    }

    return (
      <View
        style={
          small ? styles.avatarPlaceholder : styles.photoPreviewPlaceholder
        }
      >
        <Ionicons name="person" size={small ? 34 : 42} color="#8aa9c4" />
      </View>
    );
  };

  const getTodoLabel = (todo: any) => {
    if (todo.labelType === "course") {
      const course = courses?.find((c: any) => c.id === todo.courseId);
      return course?.courseName || course?.name || "Unknown Course";
    }
    if (todo.labelType === "custom") {
      return todo.customLabel?.labelName || "Custom";
    }
    return todo.label || "No Label";
  };

  const getTodoMeta = (todo: any) => {
    const label = getTodoLabel(todo);
    if (todo.deadline) {
      const deadlineDate = new Date(todo.deadline);
      const overdue = deadlineDate < new Date() && !todo.completed;
      const dateStr = deadlineDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return `${label} | ${overdue ? "⚠ " : ""}${dateStr}`;
    }
    return label;
  };

  const getFilteredTodos = () => {
    if (filterStatus === "completed") {
      return todos.filter((todo: any) => todo.completed);
    }

    if (filterStatus === "pending") {
      return todos.filter((todo: any) => !todo.completed);
    }

    return todos;
  };

  const selectedDateText = deadlineAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const selectedTimeText = deadlineAt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  // Show loading state
  if (profileLoading || todosLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingText}>
            {getTimeGreeting()},{" "}
            {getFirstName(
              userProfile?.name || user?.displayName || user?.email,
            )}
          </Text>
          <Text style={styles.greetingSubtext}>Let’s make today count.</Text>
        </View>

        {/* Student Card */}
        {userProfile ? (
          <Pressable
            style={[
              styles.profileCard,
              { backgroundColor: userProfile.cardColor },
            ]}
            onPress={openProfileModal}
          >
            <View style={styles.photoSection}>
              {renderProfilePhoto(userProfile.profileImageUri || "", false)}
            </View>

            <View style={styles.infoSection}>
              <View style={styles.topRow}>
                <View style={styles.nameCol}>
                  <Text style={styles.nameText} numberOfLines={1}>
                    {userProfile.name ||
                      user?.displayName ||
                      user?.email ||
                      "Student Name"}
                  </Text>
                  <Text style={styles.cardMetaText} numberOfLines={1}>
                    {(userProfile.school || "School") +
                      " • " +
                      (userProfile.yearLevel || "Year")}
                  </Text>
                </View>
                <View style={styles.topActions}>
                  <Pressable style={styles.editPill} onPress={openProfileModal}>
                    <Feather name="edit-2" size={13} color="#2f2422" />
                    <Text style={styles.editPillText}>Edit</Text>
                  </Pressable>
                  <View style={styles.badgeCol}>
                    {renderBadgeLogo(
                      userProfile.logo || "student-id",
                      false,
                      true,
                    )}
                  </View>
                </View>
              </View>

              <View style={styles.bottomRow}>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>SCHOOL</Text>
                  <Text style={styles.infoValue} numberOfLines={1}>
                    {userProfile.school || "University"}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>BORN</Text>
                  <Text style={styles.infoValue}>
                    {formatBirthday(userProfile.birthday)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>YEAR</Text>
                  <Text style={styles.infoValue}>
                    {userProfile.yearLevel || "I"}
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.profileCard, { backgroundColor: "#f0f4f8" }]}
            onPress={openProfileModal}
          >
            <View style={styles.photoSection}>
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={42} color="#8aa9c4" />
              </View>
            </View>

            <View style={styles.infoSection}>
              <View style={styles.topRow}>
                <View style={styles.nameCol}>
                  <Text
                    style={[styles.nameText, { color: "#8aa9c4" }]}
                    numberOfLines={1}
                  >
                    Welcome Student!
                  </Text>
                  <Text
                    style={[styles.cardMetaText, { color: "#8aa9c4" }]}
                    numberOfLines={1}
                  >
                    Tap below to set up your card.
                  </Text>
                </View>
                <View style={styles.topActions}>
                  <Pressable
                    style={[styles.editPill, styles.createPill]}
                    onPress={openProfileModal}
                  >
                    <Feather name="plus" size={14} color="#2f2422" />
                    <Text style={styles.editPillText}>Create</Text>
                  </Pressable>
                  <View style={styles.badgeCol}>
                    {renderBadgeLogo("student-id", false, true)}
                  </View>
                </View>
              </View>

              <View style={styles.bottomRow}>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>SCHOOL</Text>
                  <Text
                    style={[styles.infoValue, { color: "#8aa9c4" }]}
                    numberOfLines={1}
                  >
                    Tap to Set Up
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>BORN</Text>
                  <Text style={[styles.infoValue, { color: "#8aa9c4" }]}>
                    --/--
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>YEAR</Text>
                  <Text style={[styles.infoValue, { color: "#8aa9c4" }]}>
                    I
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        )}

        <View style={styles.todoSection}>
          <View style={styles.todoHeader}>
            <View style={styles.todoLeft}>
              <Text style={styles.todoTitle}>To-Do</Text>
              <Pressable
                style={styles.filterButton}
                onPress={() => setIsFilterOpen(!isFilterOpen)}
              >
                <MaterialCommunityIcons
                  name="filter-variant"
                  size={16}
                  color="#7f7069"
                />
              </Pressable>
              {isFilterOpen && (
                <View style={styles.filterDropdown}>
                  {[
                    { label: "All", value: "all" },
                    { label: "Completed", value: "completed" },
                    { label: "Pending", value: "pending" },
                  ].map((option) => (
                    <Pressable
                      key={option.value}
                      style={[
                        styles.filterOption,
                        filterStatus === option.value &&
                          styles.filterOptionActive,
                      ]}
                      onPress={() => {
                        setFilterStatus(option.value);
                        setIsFilterOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          filterStatus === option.value &&
                            styles.filterOptionTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
            <Pressable style={styles.addButton} onPress={openCreateTodoModal}>
              <Feather name="plus" size={22} color="#ffffff" />
            </Pressable>
          </View>

          <View style={styles.todoListBlock}>
            {getFilteredTodos().map((todo: any) => (
              <Swipeable
                key={todo.id}
                overshootRight={false}
                renderRightActions={() => (
                  <Pressable
                    style={styles.swipeDeleteAction}
                    onPress={() => deleteTodoHandler(todo.id)}
                  >
                    <Feather name="trash-2" size={18} color="#ffffff" />
                    <Text style={styles.swipeDeleteText}>Delete</Text>
                  </Pressable>
                )}
              >
                <View
                  style={[
                    styles.taskCard,
                    todo.completed && styles.taskCardDone,
                    !todo.completed &&
                      todo.deadline &&
                      new Date(todo.deadline) < new Date() &&
                      styles.taskCardOverdue,
                  ]}
                >
                  <Pressable
                    onPress={() => toggleTodoHandler(todo.id)}
                    style={styles.checkbox}
                  >
                    {todo.completed ? (
                      <Ionicons name="checkmark" size={18} color="#2f2422" />
                    ) : null}
                  </Pressable>
                  <Pressable
                    style={styles.taskTextColumn}
                    onPress={() => openTodoDetailModal(todo)}
                  >
                    <Text
                      style={[
                        styles.taskTitle,
                        todo.completed && styles.taskTitleDone,
                      ]}
                    >
                      {todo.title}
                    </Text>
                    <Text style={styles.taskMeta}>{getTodoMeta(todo)}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openTodoActions(todo)}
                    style={styles.iconAction}
                  >
                    <MaterialCommunityIcons
                      name="dots-horizontal"
                      size={18}
                      color="#978980"
                    />
                  </Pressable>
                </View>
              </Swipeable>
            ))}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={isTodoDetailModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTodoDetailModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.todoDetailCard}>
            <Text style={styles.todoDetailTitle}>Task Details</Text>

            <Text style={styles.todoDetailLabel}>Title</Text>
            <Text style={styles.todoDetailValue}>
              {selectedTodo?.title || "-"}
            </Text>

            <Text style={styles.todoDetailLabel}>Description</Text>
            <Text style={styles.todoDetailValue}>
              {selectedTodo?.description?.trim() || "No description"}
            </Text>

            <Text style={styles.todoDetailLabel}>Label</Text>
            <Text style={styles.todoDetailValue}>
              {selectedTodo ? getTodoLabel(selectedTodo) : "-"}
            </Text>

            <Text style={styles.todoDetailLabel}>Deadline</Text>
            <Text style={styles.todoDetailValue}>
              {selectedTodo?.deadline
                ? new Date(selectedTodo.deadline).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "No deadline"}
            </Text>

            <Text style={styles.todoDetailLabel}>Status</Text>
            <Text style={styles.todoDetailValue}>
              {selectedTodo?.completed ? "Complete" : "Ongoing"}
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalSecondaryButton}
                onPress={() => setIsTodoDetailModalOpen(false)}
              >
                <Text style={styles.modalSecondaryText}>Close</Text>
              </Pressable>
              <Pressable
                style={styles.modalDangerButton}
                onPress={() => {
                  if (!selectedTodo) return;
                  Alert.alert(
                    "Delete To-Do",
                    `Delete \"${selectedTodo.title || "this task"}\"?`,
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => {
                          setIsTodoDetailModalOpen(false);
                          deleteTodoHandler(selectedTodo.id);
                        },
                      },
                    ],
                  );
                }}
              >
                <Text style={styles.modalDangerText}>Delete</Text>
              </Pressable>
              <Pressable
                style={styles.modalPrimaryButton}
                onPress={() => {
                  if (!selectedTodo) return;
                  setIsTodoDetailModalOpen(false);
                  openEditTodoModal(selectedTodo);
                }}
              >
                <Text style={styles.modalPrimaryText}>Edit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isTodoModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsTodoModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlayBottom}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 18 : 0}
        >
          <Pressable style={styles.modalBackdrop} onPress={Keyboard.dismiss} />
          <View style={styles.modalCard}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={
                Platform.OS === "ios" ? "interactive" : "on-drag"
              }
              contentContainerStyle={[
                styles.modalScrollContent,
                styles.todoModalScrollContent,
              ]}
            >
              <Text style={styles.modalTitle}>
                {editingTodoId ? "Update To-Do" : "Create To-Do"}
              </Text>

              <TextInput
                value={todoForm.title}
                onChangeText={(value) =>
                  setTodoForm((prev: any) => ({ ...prev, title: value }))
                }
                placeholder="Title (required)"
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
              />
              <Text style={styles.modalHint}>Description (optional)</Text>
              <TextInput
                value={todoForm.description}
                onChangeText={(value) =>
                  setTodoForm((prev: any) => ({ ...prev, description: value }))
                }
                placeholder="Add more details..."
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
                multiline
              />

              {/* Label Section */}
              <Text style={styles.modalHint}>Label (required)</Text>
              <View style={styles.labelTypeRow}>
                <Pressable
                  style={[
                    styles.labelTypeBtn,
                    labelType === "course" && styles.labelTypeBtnActive,
                  ]}
                  onPress={() => {
                    setLabelType("course");
                    setCustomLabelName("");
                    setCustomLabelDesc("");
                  }}
                >
                  <Text
                    style={[
                      styles.labelTypeBtnText,
                      labelType === "course" && styles.labelTypeBtnTextActive,
                    ]}
                  >
                    Course
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.labelTypeBtn,
                    labelType === "custom" && styles.labelTypeBtnActive,
                  ]}
                  onPress={() => {
                    setLabelType("custom");
                    setSelectedCourseId("");
                  }}
                >
                  <Text
                    style={[
                      styles.labelTypeBtnText,
                      labelType === "custom" && styles.labelTypeBtnTextActive,
                    ]}
                  >
                    Custom
                  </Text>
                </Pressable>
              </View>

              {labelType === "course" && (
                <View style={styles.courseListBox}>
                  {!courses?.length ? (
                    <Text style={styles.courseListEmpty}>
                      No courses yet. Add courses first.
                    </Text>
                  ) : (
                    <ScrollView
                      nestedScrollEnabled
                      showsVerticalScrollIndicator
                      style={{ maxHeight: 160 }}
                    >
                      {courses.map((course: any) => (
                        <Pressable
                          key={course.id}
                          style={[
                            styles.courseListItem,
                            selectedCourseId === course.id &&
                              styles.courseListItemActive,
                          ]}
                          onPress={() => setSelectedCourseId(course.id)}
                        >
                          <Text
                            style={[
                              styles.courseListItemText,
                              selectedCourseId === course.id &&
                                styles.courseListItemTextActive,
                            ]}
                          >
                            {course.courseName || course.name}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}

              {labelType === "custom" && (
                <View style={styles.customLabelBox}>
                  <TextInput
                    value={customLabelName}
                    onChangeText={setCustomLabelName}
                    placeholder="Label name (required)"
                    placeholderTextColor="#9b9089"
                    style={styles.modalInput}
                  />
                  <TextInput
                    value={customLabelDesc}
                    onChangeText={setCustomLabelDesc}
                    placeholder="Label description (optional)"
                    placeholderTextColor="#9b9089"
                    style={styles.modalInput}
                  />
                </View>
              )}

              <View style={styles.deadlineToggleRow}>
                <Text style={styles.modalHint}>Assign Deadline</Text>
                <Pressable
                  style={[
                    styles.toggleSwitch,
                    isDeadlineEnabled && styles.toggleSwitchActive,
                  ]}
                  onPress={() => {
                    const next = !isDeadlineEnabled;
                    setIsDeadlineEnabled(next);
                    if (next) {
                      setShowDatePicker(false);
                      setShowTimePicker(false);
                    }
                  }}
                >
                  <View
                    style={[
                      styles.toggleCircle,
                      isDeadlineEnabled && styles.toggleCircleActive,
                    ]}
                  />
                </Pressable>
              </View>

              {isDeadlineEnabled && (
                <View style={styles.deadlineSection}>
                  <Text style={styles.modalHint}>Date</Text>
                  <Pressable
                    style={styles.datePickerButton}
                    onPress={() => {
                      setShowDatePicker((prev) => !prev);
                      setShowTimePicker(false);
                    }}
                  >
                    <Feather name="calendar" size={16} color="#5c5049" />
                    <Text style={styles.dateDisplay}>{selectedDateText}</Text>
                  </Pressable>

                  <Text style={styles.modalHint}>Time</Text>
                  <Pressable
                    style={styles.datePickerButton}
                    onPress={() => {
                      setShowTimePicker((prev) => !prev);
                      setShowDatePicker(false);
                    }}
                  >
                    <Feather name="clock" size={16} color="#5c5049" />
                    <Text style={styles.dateDisplay}>{selectedTimeText}</Text>
                  </Pressable>

                  {showDatePicker && (
                    <DateTimePicker
                      value={deadlineAt}
                      mode="date"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={(event, selected) => {
                        if (Platform.OS === "android") {
                          setShowDatePicker(false);
                        }
                        if (selected) {
                          const next = new Date(deadlineAt);
                          next.setFullYear(
                            selected.getFullYear(),
                            selected.getMonth(),
                            selected.getDate(),
                          );
                          setDeadlineAt(next);
                        }
                      }}
                    />
                  )}

                  {showTimePicker && (
                    <DateTimePicker
                      value={deadlineAt}
                      mode="time"
                      is24Hour={false}
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={(event, selected) => {
                        if (Platform.OS === "android") {
                          setShowTimePicker(false);
                        }
                        if (selected) {
                          const next = new Date(deadlineAt);
                          next.setHours(
                            selected.getHours(),
                            selected.getMinutes(),
                            0,
                            0,
                          );
                          setDeadlineAt(next);
                        }
                      }}
                    />
                  )}

                  {Platform.OS === "ios" &&
                  (showDatePicker || showTimePicker) ? (
                    <Pressable
                      style={styles.pickerDoneButton}
                      onPress={() => {
                        setShowDatePicker(false);
                        setShowTimePicker(false);
                      }}
                    >
                      <Text style={styles.pickerDoneButtonText}>Done</Text>
                    </Pressable>
                  ) : null}
                </View>
              )}

              {todoError ? (
                <Text style={styles.modalError}>{todoError}</Text>
              ) : null}

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.modalSecondaryButton}
                  onPress={() => setIsTodoModalOpen(false)}
                >
                  <Text style={styles.modalSecondaryText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={styles.modalPrimaryButton}
                  onPress={saveTodoHandler}
                >
                  <Text style={styles.modalPrimaryText}>Save</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={isProfileModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsProfileModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable
                style={styles.closeButton}
                onPress={() => setIsProfileModalOpen(false)}
              >
                <Feather name="x" size={20} color="#3f3530" />
              </Pressable>
            </View>

            <View
              style={[
                styles.previewCard,
                { backgroundColor: profileDraft.cardColor },
              ]}
            >
              <View style={styles.previewTopRow}>
                <View style={styles.previewPhotoBox}>
                  {renderProfilePhoto(profileDraft.profileImageUri || "", true)}
                </View>
                <View style={styles.previewTextBlock}>
                  <Text numberOfLines={1} style={styles.previewName}>
                    {profileDraft.name || "Student Name"}
                  </Text>
                  <Text numberOfLines={1} style={styles.previewMeta}>
                    {profileDraft.school || "School"} |{" "}
                    {profileDraft.yearLevel || "Year Level"}
                  </Text>
                </View>
                {renderBadgeLogo(profileDraft.logo || "student-id", true)}
              </View>
              <Text style={styles.previewBottomText}>
                {profileDraft.birthday || "Birthday not set"}
              </Text>
              <View style={styles.previewColorRow}>
                {CARD_COLOR_OPTIONS.map((color: string) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.previewColorCircle,
                      { backgroundColor: color },
                      profileDraft.cardColor === color &&
                        styles.previewColorCircleActive,
                    ]}
                    onPress={() =>
                      setProfileDraft((prev: any) => ({
                        ...prev,
                        cardColor: color,
                      }))
                    }
                  />
                ))}
              </View>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalScrollContent}
            >
              <Text style={styles.modalHint}>Card Color</Text>
              <View style={styles.colorChoiceRow}>
                {CARD_COLOR_OPTIONS.map((color: string) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.colorChoice,
                      { backgroundColor: color },
                      profileDraft.cardColor === color &&
                        styles.colorChoiceActive,
                    ]}
                    onPress={() =>
                      setProfileDraft((prev: any) => ({
                        ...prev,
                        cardColor: color,
                      }))
                    }
                  />
                ))}
              </View>

              <Text style={styles.modalHint}>Profile Picture</Text>
              <View style={styles.photoUploadArea}>
                {renderProfilePhoto(profileDraft.profileImageUri || "", false)}
                <Pressable
                  style={styles.uploadButton}
                  onPress={pickProfilePhoto}
                >
                  <Text style={styles.uploadButtonText}>Upload Photo</Text>
                </Pressable>
                <Text style={styles.uploadCaption}>
                  Upload from your gallery or camera
                </Text>
              </View>

              <Text style={styles.modalHint}>Badge/Logo</Text>
              <View style={styles.logoGrid}>
                {LOGO_OPTIONS.filter((card) =>
                  LOGO_OPTIONS.some((opt) => opt.id === card.id),
                ).map((card) => {
                  const selected = profileDraft.logo === card.id;
                  return (
                    <Pressable
                      key={card.id}
                      onPress={() =>
                        setProfileDraft((prev: any) => ({
                          ...prev,
                          logo: card.id,
                        }))
                      }
                      style={[
                        styles.logoCard,
                        selected && styles.logoCardActive,
                      ]}
                    >
                      {renderBadgeLogo(card.id, false)}
                      <Text style={styles.logoCardText}>{card.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.formFieldLabel}>Name</Text>
              <TextInput
                value={profileDraft.name}
                onChangeText={(value) =>
                  setProfileDraft((prev: any) => ({ ...prev, name: value }))
                }
                placeholder="Name"
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
              />
              <Text style={styles.formFieldLabel}>Birthday</Text>
              <TextInput
                value={profileDraft.birthday}
                onChangeText={(value) =>
                  setProfileDraft((prev: any) => ({ ...prev, birthday: value }))
                }
                placeholder="Birthday (YYYY-MM-DD)"
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
              />
              <Text style={styles.formFieldLabel}>School</Text>
              <TextInput
                value={profileDraft.school}
                onChangeText={(value) =>
                  setProfileDraft((prev: any) => ({ ...prev, school: value }))
                }
                placeholder="School"
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
              />
              <Text style={styles.formFieldLabel}>Year Level</Text>
              <TextInput
                value={profileDraft.yearLevel}
                onChangeText={(value) =>
                  setProfileDraft((prev: any) => ({
                    ...prev,
                    yearLevel: value,
                  }))
                }
                placeholder="Year level"
                placeholderTextColor="#9b9089"
                style={styles.modalInput}
              />

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.modalPrimaryButton}
                  onPress={saveProfileHandler}
                >
                  <Text style={styles.modalPrimaryText}>Save Changes</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f5f4",
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 110,
  },
  greetingBlock: {
    marginBottom: 14,
  },
  greetingText: {
    fontSize: 26,
    lineHeight: 30,
    color: "#2a2322",
    fontFamily: "Georgia",
    fontWeight: "700",
  },
  greetingSubtext: {
    marginTop: 4,
    fontSize: 14,
    color: "#6f635d",
    fontWeight: "500",
  },
  homeHeaderCard: {
    borderRadius: 18,
    backgroundColor: "#fffdfc",
    borderWidth: 1,
    borderColor: "#e3dbd5",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
  },
  homeHeaderEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7a6e68",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  homeHeaderTitle: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: "700",
    color: "#2a2322",
  },
  homeHeaderCaption: {
    marginTop: 4,
    fontSize: 13,
    color: "#6f635d",
  },
  dateText: {
    fontSize: 16,
    color: "#6f635d",
    marginBottom: 8,
  },
  greeting: {
    fontSize: 36,
    lineHeight: 42,
    color: "#2a2322",
    fontFamily: "Georgia",
    fontWeight: "700",
    marginBottom: 20,
  },
  profileCard: {
    borderRadius: 20,
    marginBottom: 24,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    padding: 0,
    flexDirection: "row",
    overflow: "hidden",
    height: 160,
  },
  photoSection: {
    width: "35%",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  infoSection: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: "space-around",
    paddingRight: 14,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  nameCol: {
    flex: 1,
    marginRight: 6,
  },
  nameText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1f1b1b",
    letterSpacing: 0.2,
  },
  cardMetaText: {
    marginTop: 4,
    fontSize: 12,
    color: "#5c5049",
    fontWeight: "600",
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  editPill: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.10)",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  createPill: {
    backgroundColor: "rgba(255,255,255,0.65)",
  },
  editPillText: {
    color: "#2f2422",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.2,
  },
  loginText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6a5f59",
    opacity: 0.8,
    marginTop: 4,
  },
  badgeCol: {
    justifyContent: "center",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 7,
    fontWeight: "700",
    color: "#5c5049",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1f1b1b",
    lineHeight: 14,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginHorizontal: 2,
  },
  titleCol: {
    flex: 1,
  },
  titleText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#5c5049",
    letterSpacing: 0.8,
    lineHeight: 14,
  },
  nameRow: {
    marginVertical: 6,
  },
  nameLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#7a6e68",
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  nameValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f1b1b",
    lineHeight: 22,
  },
  cardPhotoSection: {
    width: "28%",
    justifyContent: "center",
    alignItems: "center",
  },
  photoFrame: {
    width: 110,
    height: 140,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.08)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(0,0,0,0.15)",
  },
  cardInfoSection: {
    flex: 1,
    justifyContent: "space-between",
    height: "100%",
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  studentIdLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#5c5049",
    letterSpacing: 1,
  },
  badgeContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  nameField: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1f1b1b",
    lineHeight: 24,
    marginBottom: 4,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 6,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#6f6360",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1f1b1b",
    lineHeight: 16,
  },
  detailDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(0,0,0,0.12)",
  },
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  yearLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#6f6360",
    letterSpacing: 0.5,
    width: 32,
  },
  yearValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1f1b1b",
  },
  cardLeftStack: {
    width: "42%",
    justifyContent: "center",
    alignItems: "center",
  },
  cardRightStack: {
    flex: 1,
    justifyContent: "flex-start",
    gap: 14,
  },
  cardTopSection: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 16,
    alignItems: "flex-start",
  },
  photoColumn: {
    width: "40%",
    justifyContent: "center",
    alignItems: "center",
  },
  largeAvatarBox: {
    width: 140,
    height: 140,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.1)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(0,0,0,0.15)",
  },
  headerColumn: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 12,
  },
  titleBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f1b1b",
    fontFamily: "Georgia",
    flex: 1,
  },
  separatorLine: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginVertical: 14,
    marginHorizontal: -20,
  },
  fieldsGridSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  fieldColumn: {
    width: "48%",
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#6f6360",
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f1b1b",
  },

  infoTopRow: {
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  titleAndBadgeCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  badgeSmall: {
    marginTop: 0,
  },
  fieldRow: {
    marginBottom: 10,
  },
  twoColRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 10,
  },
  halfField: {
    flex: 1,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarBox: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: "#f5f7f2",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#66715f",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ebe6e2",
  },
  profileTextBlock: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    fontFamily: "Georgia",
    fontSize: 26,
    lineHeight: 29,
    color: "#1f1b1b",
    fontWeight: "700",
  },
  profileMeta: {
    fontSize: 14,
    color: "#5c5049",
    lineHeight: 18,
  },
  idCard: {
    width: 82,
    height: 82,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 3,
    borderColor: "#1f1b1b",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  idLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#1f1b1b",
    letterSpacing: 0.3,
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#d5d2ce",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  logoBadgeCompact: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  logoBadgeSmall: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  logoBadgeBlue: {
    backgroundColor: "#2f8ce4",
    borderColor: "#2a79c3",
  },
  logoBadgePurple: {
    backgroundColor: "#b69ad8",
    borderColor: "#a589cc",
  },
  logoBadgeOrange: {
    backgroundColor: "#ff8e12",
    borderColor: "#eb7900",
  },
  logoBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1f1b1b",
  },
  logoBadgeTextCompact: {
    fontSize: 8,
  },
  todoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  todoSection: {
    borderRadius: 20,
    paddingVertical: 8,
  },
  todoListBlock: {
    paddingTop: 2,
  },
  todoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  todoTitle: {
    fontSize: 28,
    lineHeight: 34,
    color: "#2a2322",
    fontFamily: "Georgia",
    fontWeight: "700",
  },
  filterButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  filterDropdown: {
    position: "absolute",
    top: 42,
    left: 0,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dfdad6",
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    zIndex: 10,
  },
  filterOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 100,
  },
  filterOptionActive: {
    backgroundColor: "#f1edeb",
  },
  filterOptionText: {
    fontSize: 13,
    color: "#5c5049",
    fontWeight: "500",
  },
  filterOptionTextActive: {
    color: "#2f2422",
    fontWeight: "700",
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#2f2422",
    alignItems: "center",
    justifyContent: "center",
  },
  taskCard: {
    borderWidth: 1,
    borderColor: "#d9d4d0",
    backgroundColor: "#fffdfc",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    shadowColor: "#6a5f58",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  taskCardDone: {
    opacity: 0.7,
  },
  taskTextColumn: {
    flex: 1,
    gap: 4,
  },
  taskTitle: {
    fontSize: 18,
    lineHeight: 22,
    color: "#2a2423",
    fontWeight: "600",
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
  },
  taskMeta: {
    fontSize: 13,
    color: "#786d66",
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d7d2cd",
    backgroundColor: "#f8f6f5",
    alignItems: "center",
    justifyContent: "center",
  },
  iconAction: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  swipeDeleteAction: {
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: "#c45151",
    width: 92,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  swipeDeleteText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 20,
  },
  modalOverlayBottom: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
    padding: 14,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    borderRadius: 26,
    backgroundColor: "#fffdfc",
    paddingHorizontal: 18,
    paddingTop: 18,
    maxHeight: "88%",
  },
  todoDetailCard: {
    borderRadius: 20,
    backgroundColor: "#fffdfc",
    padding: 18,
  },
  todoDetailTitle: {
    fontFamily: "Georgia",
    fontSize: 24,
    color: "#2a2322",
    fontWeight: "700",
    marginBottom: 8,
  },
  todoDetailLabel: {
    marginTop: 10,
    fontSize: 12,
    color: "#7a6e68",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  todoDetailValue: {
    marginTop: 4,
    fontSize: 15,
    color: "#2f2624",
    lineHeight: 20,
  },
  modalScrollContent: {
    paddingBottom: 18,
  },
  todoModalScrollContent: {
    flexGrow: 1,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  previewCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e3dbd5",
    backgroundColor: "#f5f1ee",
    padding: 10,
    marginBottom: 10,
  },
  previewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  previewPhotoBox: {
    width: 52,
    height: 52,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#ece6e1",
  },
  previewTextBlock: {
    flex: 1,
    gap: 2,
  },
  previewName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2d2522",
  },
  previewMeta: {
    fontSize: 12,
    color: "#655a53",
  },
  previewBottomText: {
    marginTop: 8,
    fontSize: 12,
    color: "#5d524b",
  },
  previewColorRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  previewColorCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#d9d2cc",
  },
  previewColorCircleActive: {
    borderWidth: 2,
    borderColor: "#1f1b1b",
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#d9d4d0",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  toggleSwitchActive: {
    backgroundColor: "#2f2422",
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },
  toggleCircleActive: {
    alignSelf: "flex-end",
  },
  deadlineToggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  deadlineSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#ede7e2",
  },
  datePickerButton: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dfdad6",
    backgroundColor: "#f8f4f1",
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateDisplay: {
    fontSize: 14,
    color: "#2a2322",
    fontWeight: "600",
    marginVertical: 10,
  },
  pickerDoneButton: {
    marginTop: 8,
    borderRadius: 10,
    backgroundColor: "#2f2422",
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerDoneButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  modalTitle: {
    fontFamily: "Georgia",
    fontSize: 30,
    color: "#2a2322",
    fontWeight: "700",
    marginBottom: 10,
  },
  modalInput: {
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#dfdad6",
    backgroundColor: "#f1edeb",
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#2f2624",
    marginTop: 10,
  },
  formFieldLabel: {
    marginTop: 10,
    fontSize: 12,
    color: "#6a5f58",
    fontWeight: "600",
  },
  modalHint: {
    marginTop: 10,
    fontSize: 14,
    color: "#5c5049",
    fontWeight: "600",
  },
  modalError: {
    marginTop: 10,
    color: "#b34f4f",
    fontSize: 13,
    fontWeight: "600",
  },
  modalActions: {
    marginTop: 14,
    flexDirection: "row",
    gap: 10,
  },
  modalSecondaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryText: {
    color: "#5b504a",
    fontWeight: "600",
  },
  modalDangerButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#f4dada",
    alignItems: "center",
    justifyContent: "center",
  },
  modalDangerText: {
    color: "#9b3f3f",
    fontWeight: "700",
  },
  modalPrimaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#2f2422",
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  colorChoiceRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  colorChoice: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#d6d1cd",
  },
  colorChoiceActive: {
    borderWidth: 2,
    borderColor: "#2f2422",
  },
  photoUploadArea: {
    marginTop: 6,
    alignItems: "center",
    gap: 10,
  },
  photoPreviewImage: {
    width: 100,
    height: 130,
    borderRadius: 8,
  },
  photoPreviewPlaceholder: {
    width: 100,
    height: 130,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eee9e6",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#d8cfc9",
  },
  uploadButton: {
    minWidth: 160,
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2f2422",
  },
  uploadButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 18,
  },
  uploadCaption: {
    fontSize: 12,
    color: "#7f726a",
  },
  logoGrid: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  logoCard: {
    width: "48%",
    borderRadius: 16,
    backgroundColor: "#f0ebe7",
    paddingVertical: 12,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#e2d9d2",
  },
  logoCardActive: {
    borderColor: "#2f2422",
    borderWidth: 2,
    backgroundColor: "#ece8e5",
  },
  logoCardText: {
    color: "#2b2320",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ede7e2",
  },
  createProfileCard: {
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: "#d9d4d0",
    borderStyle: "dashed",
    backgroundColor: "#f8f4f1",
    height: 160,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  createProfileText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#8aa9c4",
    marginTop: 12,
  },
  labelTypeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  labelTypeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d9d4d0",
    backgroundColor: "#f1edeb",
    alignItems: "center",
    justifyContent: "center",
  },
  labelTypeBtnActive: {
    backgroundColor: "#2f2422",
    borderColor: "#2f2422",
  },
  labelTypeBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#5c5049",
  },
  labelTypeBtnTextActive: {
    color: "#ffffff",
  },
  courseListBox: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dfdad6",
    backgroundColor: "#f8f4f1",
    overflow: "hidden",
  },
  courseListEmpty: {
    padding: 14,
    fontSize: 13,
    color: "#9b9089",
    textAlign: "center",
  },
  courseListItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ede7e2",
  },
  courseListItemActive: {
    backgroundColor: "#2f2422",
  },
  courseListItemText: {
    fontSize: 14,
    color: "#2f2624",
    fontWeight: "500",
  },
  courseListItemTextActive: {
    color: "#ffffff",
    fontWeight: "700",
  },
  customLabelBox: {
    marginTop: 4,
  },
  taskCardOverdue: {
    borderColor: "#e07070",
    backgroundColor: "#fff5f5",
  },
});
