import { Feather, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Linking,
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

import { useAuth } from "../../features/auth/useAuth";
import { db } from "../../services/firebase";

const EMPTY_LINK = { title: "", url: "" };
const EMPTY_STUDY_SET = {
  title: "",
  flashcards: [
    { term: "", definition: "" },
    { term: "", definition: "" },
  ],
};

export default function CourseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState("study");

  const [studySets, setStudySets] = useState([]);
  const [links, setLinks] = useState([]);

  const [studySetForm, setStudySetForm] = useState(EMPTY_STUDY_SET);
  const [editingStudySetId, setEditingStudySetId] = useState("");
  const [studySetModalOpen, setStudySetModalOpen] = useState(false);

  const [linkForm, setLinkForm] = useState(EMPTY_LINK);
  const [editingLinkId, setEditingLinkId] = useState("");
  const [linkModalOpen, setLinkModalOpen] = useState(false);

  const [studySetDetailItem, setStudySetDetailItem] = useState(null);
  const [linkDetailItem, setLinkDetailItem] = useState(null);

  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!user?.uid || !id) return;

    const courseRef = doc(db, "users", user.uid, "courses", String(id));
    const unsubCourse = onSnapshot(courseRef, (snapshot) => {
      if (!snapshot.exists()) {
        setCourse(null);
        return;
      }
      setCourse({ id: snapshot.id, ...snapshot.data() });
    });

    const studySetsRef = collection(
      db,
      "users",
      user.uid,
      "courses",
      String(id),
      "studySets",
    );
    const unsubStudySets = onSnapshot(
      query(studySetsRef, orderBy("createdAt", "desc")),
      (snapshot) => {
        setStudySets(
          snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
        );
      },
    );

    const linksRef = collection(
      db,
      "users",
      user.uid,
      "courses",
      String(id),
      "links",
    );
    const unsubLinks = onSnapshot(
      query(linksRef, orderBy("createdAt", "desc")),
      (snapshot) => {
        setLinks(
          snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
        );
      },
    );

    return () => {
      unsubCourse();
      unsubStudySets();
      unsubLinks();
    };
  }, [id, user?.uid]);

  const scheduleText = useMemo(() => {
    if (!course) return "";

    const days = Array.isArray(course.weeklySchedule)
      ? course.weeklySchedule.join(", ")
      : "";
    const dateText = course.startDate
      ? new Date(course.startDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "";
    const timeText =
      course.startTime || course.endTime
        ? `${course.startTime || ""}${
            course.startTime && course.endTime ? " - " : ""
          }${course.endTime || ""}`
        : "";

    const segments = [days, timeText, dateText].filter(Boolean);
    return segments.length ? segments.join(" | ") : "No schedule";
  }, [course]);

  const studySetCollection = useMemo(() => {
    if (!user?.uid || !id) return null;
    return collection(
      db,
      "users",
      user.uid,
      "courses",
      String(id),
      "studySets",
    );
  }, [id, user?.uid]);

  const linkCollection = useMemo(() => {
    if (!user?.uid || !id) return null;
    return collection(db, "users", user.uid, "courses", String(id), "links");
  }, [id, user?.uid]);

  const openStudySetModal = (item) => {
    setFormError("");
    if (item) {
      setEditingStudySetId(item.id);
      setStudySetForm({
        title: item.title || "",
        flashcards:
          Array.isArray(item.flashcards) && item.flashcards.length
            ? item.flashcards
            : EMPTY_STUDY_SET.flashcards,
      });
    } else {
      setEditingStudySetId("");
      setStudySetForm(EMPTY_STUDY_SET);
    }
    setStudySetModalOpen(true);
  };

  const saveStudySet = async () => {
    if (!studySetCollection) return;
    if (!studySetForm.title.trim()) {
      setFormError("Study set title is required.");
      return;
    }

    const flashcards = (studySetForm.flashcards || [])
      .map((item) => ({
        term: (item.term || "").trim(),
        definition: (item.definition || "").trim(),
      }))
      .filter((item) => item.term || item.definition);

    if (!flashcards.length) {
      setFormError("Add at least one flashcard.");
      return;
    }

    const payload = {
      title: studySetForm.title.trim(),
      flashcards,
      updatedAt: serverTimestamp(),
    };

    try {
      setFormError("");
      if (editingStudySetId) {
        await updateDoc(doc(studySetCollection, editingStudySetId), payload);
      } else {
        await addDoc(studySetCollection, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setStudySetModalOpen(false);
      setStudySetForm(EMPTY_STUDY_SET);
      setEditingStudySetId("");
    } catch {
      setFormError("Could not save study set.");
    }
  };

  const deleteStudySet = (item) => {
    if (!studySetCollection) return;
    Alert.alert("Delete Study Set", `Delete \"${item.title}\"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(studySetCollection, item.id));
        },
      },
    ]);
  };

  const addFlashcardInput = () => {
    setStudySetForm((prev) => ({
      ...prev,
      flashcards: [...prev.flashcards, { term: "", definition: "" }],
    }));
  };

  const editFlashcard = (index, key, value) => {
    setStudySetForm((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    }));
  };

  const openLinkModal = (item) => {
    setFormError("");
    if (item) {
      setEditingLinkId(item.id);
      setLinkForm({ title: item.title || "", url: item.url || "" });
    } else {
      setEditingLinkId("");
      setLinkForm(EMPTY_LINK);
    }
    setLinkModalOpen(true);
  };

  const saveLink = async () => {
    if (!linkCollection) return;
    const title = linkForm.title.trim();
    const url = linkForm.url.trim();

    if (!title || !url) {
      setFormError("Link title and URL are required.");
      return;
    }

    let parsed = url;
    if (!/^https?:\/\//i.test(parsed)) {
      parsed = `https://${parsed}`;
    }

    try {
      new URL(parsed);
    } catch {
      setFormError("Enter a valid URL.");
      return;
    }

    const payload = {
      title,
      url: parsed,
      updatedAt: serverTimestamp(),
    };

    try {
      setFormError("");
      if (editingLinkId) {
        await updateDoc(doc(linkCollection, editingLinkId), payload);
      } else {
        await addDoc(linkCollection, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setLinkModalOpen(false);
      setLinkForm(EMPTY_LINK);
      setEditingLinkId("");
    } catch {
      setFormError("Could not save link.");
    }
  };

  const deleteLink = (item) => {
    if (!linkCollection) return;
    Alert.alert("Delete Link", `Delete \"${item.title}\"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(linkCollection, item.id));
        },
      },
    ]);
  };

  const openUrl = async (url) => {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert("Invalid URL", "Cannot open this link.");
      return;
    }
    await Linking.openURL(url);
  };

  if (!course) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Loading course...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.screenContent}>
        <View style={styles.topRow}>
          <Pressable
            style={styles.backBtn}
            onPress={() => router.replace("/(tabs)/courses")}
          >
            <Feather name="arrow-left" size={20} color="#4b413d" />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <View style={styles.menuCircle}>
            <Feather name="more-vertical" size={18} color="#4d433f" />
          </View>
        </View>

        <View
          style={[
            styles.headerCard,
            { backgroundColor: course.color || "#b6d1a7" },
          ]}
        >
          <Text style={styles.headerTitle}>{course.courseName}</Text>
          <Text style={styles.headerSub}>
            {course.instructor || "Instructor"}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color="#f6fbf5" />
            <Text style={styles.metaText}>
              {course.roomLocation || "No room"}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={14} color="#f6fbf5" />
            <Text style={styles.metaText}>{scheduleText}</Text>
          </View>
        </View>

        <View style={styles.segmentWrap}>
          {[
            { key: "study", label: "Study Sets" },
            { key: "links", label: "Links" },
          ].map((tab) => (
            <Pressable
              key={tab.key}
              style={[
                styles.segmentBtn,
                activeTab === tab.key && styles.segmentBtnActive,
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === tab.key && styles.segmentTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === "study" ? (
          <View style={styles.sectionBlock}>
            {studySets.map((item) => (
              <View key={item.id} style={styles.rowCard}>
                <Pressable
                  style={styles.rowTextWrap}
                  onPress={() => setStudySetDetailItem(item)}
                >
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSub}>
                    {(item.flashcards || []).length} flashcards
                  </Text>
                </Pressable>
                <View style={styles.rowActions}>
                  <Pressable
                    onPress={() => openStudySetModal(item)}
                    style={styles.actionIcon}
                  >
                    <Feather name="edit-2" size={15} color="#6d625d" />
                  </Pressable>
                  <Pressable
                    onPress={() => deleteStudySet(item)}
                    style={styles.actionIcon}
                  >
                    <Feather name="trash-2" size={15} color="#9a4f4f" />
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable
              style={styles.addRowButton}
              onPress={() => openStudySetModal(null)}
            >
              <Text style={styles.addRowText}>+ Add Study Set</Text>
            </Pressable>
          </View>
        ) : null}

        {activeTab === "links" ? (
          <View style={styles.sectionBlock}>
            {links.map((item) => (
              <View key={item.id} style={styles.rowCard}>
                <Pressable
                  style={styles.rowTextWrap}
                  onPress={() => setLinkDetailItem(item)}
                >
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {item.url}
                  </Text>
                </Pressable>
                <View style={styles.rowActions}>
                  <Pressable
                    onPress={() => openLinkModal(item)}
                    style={styles.actionIcon}
                  >
                    <Feather name="edit-2" size={15} color="#6d625d" />
                  </Pressable>
                  <Pressable
                    onPress={() => deleteLink(item)}
                    style={styles.actionIcon}
                  >
                    <Feather name="trash-2" size={15} color="#9a4f4f" />
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable
              style={styles.addRowButton}
              onPress={() => openLinkModal(null)}
            >
              <Text style={styles.addRowText}>+ Add Link</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={!!studySetDetailItem}
        transparent
        animationType="slide"
        onRequestClose={() => setStudySetDetailItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              styles.modalCardTall,
              styles.detailModalCard,
            ]}
          >
            <View
              style={[
                styles.detailHeader,
                { backgroundColor: course.color || "#b6d1a7" },
              ]}
            >
              <Text style={styles.detailHeaderTitle}>
                {studySetDetailItem?.title}
              </Text>
              <Text style={styles.detailHeaderSub}>
                {(studySetDetailItem?.flashcards || []).length} flashcards
              </Text>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.detailScroll}
            >
              {(studySetDetailItem?.flashcards || []).map((card, index) => (
                <View
                  key={`${index}-${card.term || "flash"}`}
                  style={styles.detailFlashcard}
                >
                  <Text style={styles.detailFlashTerm}>
                    {card.term || "(No term)"}
                  </Text>
                  <View style={styles.detailFlashDivider} />
                  <Text style={styles.detailFlashDef}>
                    {card.definition || "(No definition)"}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <View style={styles.detailActionsRow}>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => setStudySetDetailItem(null)}
              >
                <Text style={styles.secondaryBtnText}>Close</Text>
              </Pressable>
              <Pressable
                style={styles.primaryBtn}
                onPress={() => {
                  const item = studySetDetailItem;
                  setStudySetDetailItem(null);
                  if (item) openStudySetModal(item);
                }}
              >
                <Text style={styles.primaryBtnText}>Edit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!linkDetailItem}
        transparent
        animationType="slide"
        onRequestClose={() => setLinkDetailItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, styles.detailModalCard]}>
            <View
              style={[
                styles.detailHeader,
                { backgroundColor: course.color || "#b6d1a7" },
              ]}
            >
              <Text style={styles.detailHeaderTitle}>
                {linkDetailItem?.title}
              </Text>
              <View style={[styles.metaRow, { marginTop: 6 }]}>
                <Ionicons name="link-outline" size={14} color="#f6fbf5" />
                <Text style={styles.detailHeaderSub} numberOfLines={2}>
                  {linkDetailItem?.url}
                </Text>
              </View>
            </View>
            <View style={styles.detailBody}>
              <Pressable
                style={styles.openLinkBtn}
                onPress={() => {
                  const url = linkDetailItem?.url;
                  setLinkDetailItem(null);
                  if (url) openUrl(url);
                }}
              >
                <Feather name="external-link" size={16} color="#fff" />
                <Text style={styles.openLinkBtnText}>Open Link</Text>
              </Pressable>
            </View>
            <View style={styles.detailActionsRow}>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => setLinkDetailItem(null)}
              >
                <Text style={styles.secondaryBtnText}>Close</Text>
              </Pressable>
              <Pressable
                style={styles.primaryBtn}
                onPress={() => {
                  const item = linkDetailItem;
                  setLinkDetailItem(null);
                  if (item) openLinkModal(item);
                }}
              >
                <Text style={styles.primaryBtnText}>Edit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={studySetModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setStudySetModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[styles.modalCard, styles.modalCardTall]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingStudySetId ? "Edit Study Set" : "Add Study Set"}
              </Text>
              <TextInput
                style={styles.modalInput}
                value={studySetForm.title}
                onChangeText={(value) =>
                  setStudySetForm((prev) => ({ ...prev, title: value }))
                }
                placeholder="e.g., Chapter 5 Vocabulary"
                placeholderTextColor="#9b9089"
              />

              {(studySetForm.flashcards || []).map((card, index) => (
                <View
                  key={`${index}-${card.term || "term"}`}
                  style={styles.flashcardBlock}
                >
                  <TextInput
                    style={styles.modalInput}
                    value={card.term}
                    onChangeText={(value) =>
                      editFlashcard(index, "term", value)
                    }
                    placeholder="Term"
                    placeholderTextColor="#9b9089"
                  />
                  <TextInput
                    style={[styles.modalInput, styles.modalInputBig]}
                    value={card.definition}
                    onChangeText={(value) =>
                      editFlashcard(index, "definition", value)
                    }
                    placeholder="Definition"
                    placeholderTextColor="#9b9089"
                    multiline
                  />
                </View>
              ))}

              <Pressable
                style={styles.addRowButton}
                onPress={addFlashcardInput}
              >
                <Text style={styles.addRowText}>+ Add Flashcard</Text>
              </Pressable>

              {formError ? (
                <Text style={styles.formError}>{formError}</Text>
              ) : null}
              <View style={styles.modalActionsRow}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => {
                    setStudySetModalOpen(false);
                    setFormError("");
                  }}
                >
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.primaryBtn} onPress={saveStudySet}>
                  <Text style={styles.primaryBtnText}>
                    {editingStudySetId
                      ? "Update Study Set"
                      : "Create Study Set"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={linkModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setLinkModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingLinkId ? "Edit Link" : "Add Link"}
            </Text>
            <TextInput
              style={styles.modalInput}
              value={linkForm.title}
              onChangeText={(value) =>
                setLinkForm((prev) => ({ ...prev, title: value }))
              }
              placeholder="e.g., Zoom Class Link"
              placeholderTextColor="#9b9089"
            />
            <TextInput
              style={styles.modalInput}
              value={linkForm.url}
              onChangeText={(value) =>
                setLinkForm((prev) => ({ ...prev, url: value }))
              }
              placeholder="https://example.com"
              placeholderTextColor="#9b9089"
              autoCapitalize="none"
            />
            {formError ? (
              <Text style={styles.formError}>{formError}</Text>
            ) : null}
            <View style={styles.modalActionsRow}>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => {
                  setLinkModalOpen(false);
                  setFormError("");
                }}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.primaryBtn} onPress={saveLink}>
                <Text style={styles.primaryBtnText}>
                  {editingLinkId ? "Update Link" : "Add Link"}
                </Text>
              </Pressable>
            </View>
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
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#6f635d",
    fontSize: 15,
    fontWeight: "600",
  },
  screenContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  topRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backText: {
    color: "#4b413d",
    fontSize: 24,
    fontWeight: "600",
  },
  menuCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCard: {
    marginTop: 16,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  headerTitle: {
    fontSize: 34,
    color: "#eef4ea",
    fontWeight: "700",
    fontFamily: "Georgia",
  },
  headerSub: {
    marginTop: 3,
    fontSize: 21,
    color: "#e5f0de",
    fontWeight: "500",
  },
  metaRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: "#f6fbf5",
    fontSize: 18,
    fontWeight: "500",
    flex: 1,
  },
  segmentWrap: {
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#ded7d2",
    backgroundColor: "#f2efed",
    padding: 5,
    flexDirection: "row",
  },
  segmentBtn: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: "#2d2524",
  },
  segmentText: {
    fontSize: 18,
    color: "#5f544f",
    fontWeight: "600",
  },
  segmentTextActive: {
    color: "#fff",
  },
  sectionBlock: {
    marginTop: 16,
    gap: 10,
  },
  rowCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dfd8d3",
    backgroundColor: "#fffdfc",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 22,
    color: "#2f2623",
    fontWeight: "600",
  },
  rowSub: {
    marginTop: 3,
    fontSize: 17,
    color: "#7f736d",
  },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  addRowButton: {
    marginTop: 2,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ddd6d1",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fbf8f7",
  },
  addRowText: {
    color: "#665b56",
    fontSize: 20,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#fffdfc",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },
  modalCardTall: {
    maxHeight: "85%",
  },
  modalTitle: {
    fontSize: 24,
    color: "#2b2322",
    fontFamily: "Georgia",
    fontWeight: "700",
    marginBottom: 10,
  },
  modalInput: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ddd5d0",
    backgroundColor: "#f5f0ed",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#2f2623",
    marginBottom: 10,
  },
  modalInputBig: {
    minHeight: 80,
    height: undefined,
    textAlignVertical: "top",
    paddingVertical: 10,
  },
  flashcardBlock: {
    marginBottom: 8,
    borderRadius: 16,
    backgroundColor: "#efe8e3",
    padding: 8,
  },
  formError: {
    marginBottom: 10,
    color: "#b84c4c",
    fontSize: 14,
    fontWeight: "600",
  },
  modalActionsRow: {
    marginTop: 4,
    flexDirection: "row",
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    color: "#625750",
    fontSize: 18,
    fontWeight: "700",
  },
  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#2f2422",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  detailModalCard: {
    paddingHorizontal: 0,
    paddingTop: 0,
    overflow: "hidden",
  },
  detailHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  detailHeaderTitle: {
    fontSize: 26,
    fontWeight: "700",
    fontFamily: "Georgia",
    color: "#eef4ea",
  },
  detailHeaderSub: {
    marginTop: 4,
    fontSize: 14,
    color: "#e5f0de",
    fontWeight: "500",
    flex: 1,
  },
  detailBody: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  detailScroll: {
    maxHeight: 280,
    paddingHorizontal: 16,
  },
  detailFlashcard: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dfd8d3",
    backgroundColor: "#fffdfc",
    padding: 12,
  },
  detailFlashTerm: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2f2623",
  },
  detailFlashDivider: {
    height: 1,
    backgroundColor: "#e8e0dc",
    marginVertical: 8,
  },
  detailFlashDef: {
    fontSize: 14,
    color: "#6b5f5a",
    lineHeight: 20,
  },
  detailActionsRow: {
    marginTop: 4,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  openLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#2d2524",
    borderRadius: 14,
    height: 46,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  openLinkBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
