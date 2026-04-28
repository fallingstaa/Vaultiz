import { Feather, Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import { useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Image,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../features/auth/useAuth";
import { useProfile } from "../../features/profile/useProfile";

const LOGO_CARDS = [
  { id: "student-id", label: "Student ID" },
  { id: "ssc", label: "SSC" },
  { id: "academic-victim", label: "Academic Victim" },
  { id: "academic-slayer", label: "Academic Slayer" },
];

const CARD_COLOR_OPTIONS = [
  "#b6d1a7",
  "#e5b0b4",
  "#bea9d9",
  "#e8cfab",
  "#9fcfc8",
  "#d9bda6",
  "#b9d3e8",
  "#c9d7aa",
  "#ffffff",
];

const renderBadgeLogo = (logoId, compact = false, cardSize = false) => {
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

const renderProfilePhoto = (uri, small = false) => {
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
      style={small ? styles.avatarPlaceholder : styles.photoPreviewPlaceholder}
    >
      <Ionicons name="person" size={small ? 34 : 42} color="#8aa9c4" />
    </View>
  );
};

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { profile, createProfile, updateProfile } = useProfile();

  const displayEmail = user?.email || "User";
  const displayName = displayEmail;
  const displayPhotoUri = profile?.profileImageUri || user?.photoURL || "";

  const currentCard = useMemo(
    () => ({
      name: profile?.name || displayEmail,
      birthday: profile?.birthday,
      school: profile?.school,
      yearLevel: profile?.yearLevel,
      cardColor: profile?.cardColor,
      logo: profile?.logo,
      profileImageUri: displayPhotoUri,
    }),
    [displayEmail, displayPhotoUri, profile],
  );

  const formatBirthday = (value) => {
    if (!value) return "--/--";

    if (typeof value?.toDate === "function") {
      return value.toDate().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });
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

    return String(value);
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: profile?.name || displayEmail,
    birthday: profile?.birthday || "",
    school: profile?.school || "",
    yearLevel: profile?.yearLevel || "",
    cardColor: profile?.cardColor || "#b8d6ab",
    logo: profile?.logo || "student-id",
    profileImageUri: displayPhotoUri,
  });

  const [googleCalendarEnabled, setGoogleCalendarEnabled] = useState(false);
  const [appleCalendarEnabled, setAppleCalendarEnabled] = useState(false);

  useEffect(() => {
    setEditForm({
      name: profile?.name || displayEmail,
      birthday: profile?.birthday || "",
      school: profile?.school || "",
      yearLevel: profile?.yearLevel || "",
      cardColor: profile?.cardColor || "#b8d6ab",
      logo: profile?.logo || "student-id",
      profileImageUri: displayPhotoUri,
    });
  }, [displayEmail, displayPhotoUri, profile]);

  const handleReportProblem = () => {
    const email = "developer@vaultizz.app";
    const subject = "Vaultizz Bug Report";
    const body = "Hi,\n\nI found an issue in the app:\n\n";
    const mailUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailUrl).catch(() => {
      Alert.alert(
        "Email not available",
        "Please send your feedback to developer@vaultizz.app",
      );
    });
  };

  const handleIntegrationToggle = (integration) => {
    Alert.alert(
      "Coming Soon",
      `${integration} integration will be available soon!`,
      [{ text: "OK", style: "default" }],
    );
  };

  const handleEditCard = () => {
    setEditForm({
      name: profile?.name || displayEmail,
      birthday: profile?.birthday || "",
      school: profile?.school || "",
      yearLevel: profile?.yearLevel || "",
      cardColor: profile?.cardColor || "#b8d6ab",
      logo: profile?.logo || "student-id",
      profileImageUri: displayPhotoUri,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveCard = async () => {
    const payload = {
      ...(profile || {}),
      name: editForm.name,
      birthday: editForm.birthday,
      school: editForm.school,
      yearLevel: editForm.yearLevel,
      cardColor: editForm.cardColor,
      logo: editForm.logo,
      profileImageUri: editForm.profileImageUri,
    };

    try {
      if (profile?.id) {
        await updateProfile(profile.id, payload);
      } else {
        await createProfile(payload);
      }
      setIsEditModalOpen(false);
    } catch (_error) {
      Alert.alert("Save failed", "Could not update your ID card.");
    }
  };

  const handleExportCard = () => {
    const safeText = (value) =>
      String(value || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

    const buildImageSrc = async () => {
      if (!currentCard.profileImageUri) return "";
      if (
        currentCard.profileImageUri.startsWith("http://") ||
        currentCard.profileImageUri.startsWith("https://")
      ) {
        return currentCard.profileImageUri;
      }

      try {
        const base64 = await FileSystem.readAsStringAsync(
          currentCard.profileImageUri,
          {
            encoding: FileSystem.EncodingType.Base64,
          },
        );
        return `data:image/jpeg;base64,${base64}`;
      } catch {
        return "";
      }
    };

    const exportCard = async () => {
      try {
        const imageSrc = await buildImageSrc();
        const html = `
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <style>
                body { margin: 0; padding: 24px; background: #f8f5f4; font-family: Arial, sans-serif; }
                .card { width: 460px; max-width: 100%; border-radius: 20px; overflow: hidden; background: ${safeText(currentCard.cardColor || "#b8d6ab")}; color: white; box-shadow: 0 12px 24px rgba(0,0,0,0.15); padding: 14px; box-sizing: border-box; }
                .top { display: flex; gap: 12px; align-items: stretch; }
                .photo { width: 100px; height: 100px; border-radius: 14px; background: rgba(255,255,255,0.18); overflow: hidden; display:flex; align-items:center; justify-content:center; flex-shrink: 0; }
                .photo img { width: 100%; height: 100%; object-fit: cover; }
                .meta { flex: 1; display:flex; flex-direction:column; justify-content:space-between; }
                .meta-top { display:flex; justify-content:space-between; gap: 10px; }
                .name { font-size: 16px; font-weight: 700; margin: 0; font-family: Georgia, serif; line-height: 1.2; }
                .badge { align-self:flex-start; padding: 4px 8px; border-radius: 8px; background: rgba(255,255,255,0.22); font-size: 10px; font-weight: 700; color: #1f1b1b; }
                .bottom { display:flex; justify-content:space-around; align-items:center; margin-top: 10px; }
                .info { flex:1; text-align:center; }
                .divider { width:1px; height:20px; background: rgba(255,255,255,0.3); }
                .label { font-size: 7px; letter-spacing: .08em; opacity: .75; margin-bottom: 2px; font-weight: 700; }
                .value { font-size: 11px; font-weight: 600; }
              </style>
            </head>
            <body>
              <div class="card">
                <div class="top">
                  <div class="photo">
                    ${imageSrc ? `<img src="${imageSrc}" alt="Profile photo" />` : `<div style="font-size:22px;font-weight:700;">${safeText(displayName.slice(0, 1))}</div>`}
                  </div>
                  <div class="meta">
                    <div class="meta-top">
                      <p class="name">${safeText(currentCard.name || displayEmail)}</p>
                      <div class="badge">${safeText(currentCard.logo || "student-id")}</div>
                    </div>
                    <div class="bottom">
                      <div class="info">
                        <div class="label">SCHOOL</div>
                        <div class="value">${safeText(currentCard.school || "University")}</div>
                      </div>
                      <div class="divider"></div>
                      <div class="info">
                        <div class="label">BORN</div>
                        <div class="value">${safeText(formatBirthday(currentCard.birthday))}</div>
                      </div>
                      <div class="divider"></div>
                      <div class="info">
                        <div class="label">YEAR</div>
                        <div class="value">${safeText(currentCard.yearLevel || "I")}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </body>
          </html>`;

        const fileName = `vaultizz-id-card-${Date.now()}.html`;
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

        if (Platform.OS === "web") {
          const blob = new Blob([html], { type: "text/html" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          Alert.alert("Exported", "ID card downloaded to your device.");
          return;
        }

        await FileSystem.writeAsStringAsync(fileUri, html, {
          encoding: FileSystem.EncodingType.UTF8,
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: "text/html",
            dialogTitle: "Export ID Card",
          });
        } else {
          Alert.alert("Exported", `Saved to ${fileUri}`);
        }
      } catch (_error) {
        Alert.alert("Export failed", "Could not export the ID card.");
        console.error("Export card error:", _error);
      }
    };

    exportCard();
  };

  const handleOpenUrl = (url) => {
    Linking.openURL(url).catch(() => {
      Alert.alert("Unable to open link", "Please try again later.");
    });
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            router.replace("/(auth)/login");
          } catch (_error) {
            Alert.alert("Error", "Failed to sign out. Please try again.");
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your account and all associated data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Confirm Deletion",
              'Type "DELETE" to confirm account deletion:',
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete My Account",
                  style: "destructive",
                  onPress: () => {
                    router.replace("/(auth)/login");
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentArea}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Settings</Text>

        <View style={styles.loginBanner}>
          <View style={styles.loginBannerIcon}>
            <Ionicons name="mail" size={20} color="#2f2422" />
          </View>
          <View style={styles.loginBannerTextBlock}>
            <Text style={styles.loginBannerLabel}>Logged in as</Text>
            <Text style={styles.loginBannerEmail} numberOfLines={1}>
              {displayEmail}
            </Text>
          </View>
        </View>

        {/* General Section */}
        <Text style={styles.sectionTitle}>General</Text>
        <View style={styles.sectionCard}>
          <Pressable
            style={styles.settingRow}
            onPress={() => router.push("/(auth)/welcome")}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="home" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Back to Welcome</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.settingRow} onPress={handleReportProblem}>
            <View style={styles.rowLeft}>
              <Feather name="message-circle" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Report a problem</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>
        </View>

        {/* Integrations Section */}
        <Text style={styles.sectionTitle}>Integrations</Text>
        <View style={styles.sectionCard}>
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={styles.googleIcon}>
                <Text style={styles.googleText}>G</Text>
              </View>
              <Text style={styles.rowLabel}>Google Calendar</Text>
            </View>
            <Switch
              value={googleCalendarEnabled}
              onValueChange={() => {
                setGoogleCalendarEnabled((prev) => !prev);
                handleIntegrationToggle("Google Calendar");
              }}
              trackColor={{ false: "#e0d8d2", true: "#b6d1a7" }}
              thumbColor={googleCalendarEnabled ? "#2f2422" : "#d5cec8"}
            />
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={styles.appleIcon}>
                <Ionicons name="logo-apple" size={18} color="#ffffff" />
              </View>
              <Text style={styles.rowLabel}>Apple Calendar</Text>
            </View>
            <Switch
              value={appleCalendarEnabled}
              onValueChange={() => {
                setAppleCalendarEnabled((prev) => !prev);
                handleIntegrationToggle("Apple Calendar");
              }}
              trackColor={{ false: "#e0d8d2", true: "#b6d1a7" }}
              thumbColor={appleCalendarEnabled ? "#2f2422" : "#d5cec8"}
            />
          </View>
        </View>

        {/* ID Card Section */}
        <Text style={styles.sectionTitle}>ID Card</Text>
        <View style={styles.sectionCard}>
          <Pressable style={styles.settingRow} onPress={handleEditCard}>
            <View style={styles.rowLeft}>
              <Feather name="edit-3" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Edit card</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.settingRow} onPress={handleExportCard}>
            <View style={styles.rowLeft}>
              <Feather name="download" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Export card</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>
        </View>

        {/* About Section */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.sectionCard}>
          <Pressable
            style={styles.settingRow}
            onPress={() => handleOpenUrl("https://vaultizz.app")}
          >
            <View style={styles.rowLeft}>
              <Feather name="globe" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Website</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            style={styles.settingRow}
            onPress={() => handleOpenUrl("https://www.tiktok.com/@vaultizz")}
          >
            <View style={styles.rowLeft}>
              <Feather name="music" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>TikTok</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            style={styles.settingRow}
            onPress={() => handleOpenUrl("https://www.facebook.com/vaultizz")}
          >
            <View style={styles.rowLeft}>
              <Feather name="facebook" size={20} color="#5f524c" />
              <Text style={styles.rowLabel}>Facebook</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b8a89f" />
          </Pressable>
        </View>

        {/* Danger Zone */}
        <Text style={[styles.sectionTitle, styles.dangerTitle]}>
          Danger Zone
        </Text>
        <View style={[styles.sectionCard, styles.dangerCard]}>
          <Pressable style={styles.settingRow} onPress={handleSignOut}>
            <View style={styles.rowLeft}>
              <Feather name="log-out" size={20} color="#d47878" />
              <Text style={[styles.rowLabel, styles.dangerText]}>Sign out</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#e8b8b8" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.settingRow} onPress={handleDeleteAccount}>
            <View style={styles.rowLeft}>
              <Feather name="trash-2" size={20} color="#d47878" />
              <Text style={[styles.rowLabel, styles.dangerText]}>
                Delete account
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#e8b8b8" />
          </Pressable>
        </View>
      </ScrollView>

      {/* Edit Card Modal */}
      <Modal
        visible={isEditModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit ID Card</Text>
              <Pressable onPress={() => setIsEditModalOpen(false)}>
                <Ionicons name="close" size={24} color="#2b2322" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Card Preview */}
              <View
                style={[
                  styles.previewCard,
                  { backgroundColor: editForm.cardColor },
                ]}
              >
                <View style={styles.photoSection}>
                  {renderProfilePhoto(
                    editForm.profileImageUri || displayPhotoUri,
                    false,
                  )}
                </View>

                <View style={styles.infoSection}>
                  <View style={styles.topRow}>
                    <View style={styles.nameCol}>
                      <Text style={styles.nameText} numberOfLines={1}>
                        {editForm.name || "Your Name"}
                      </Text>
                    </View>
                    <View style={styles.badgeCol}>
                      {renderBadgeLogo(
                        editForm.logo || "student-id",
                        false,
                        true,
                      )}
                    </View>
                  </View>

                  <View style={styles.bottomRow}>
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>SCHOOL</Text>
                      <Text style={styles.infoValue} numberOfLines={1}>
                        {editForm.school || "University"}
                      </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>BORN</Text>
                      <Text style={styles.infoValue}>
                        {editForm.birthday || "01/01"}
                      </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>YEAR</Text>
                      <Text style={styles.infoValue}>
                        {editForm.yearLevel || "I"}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Name</Text>
              <TextInput
                value={editForm.name}
                onChangeText={(value) =>
                  setEditForm((prev) => ({ ...prev, name: value }))
                }
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#9b9089"
              />

              <Text style={styles.label}>Birthday</Text>
              <TextInput
                value={editForm.birthday}
                onChangeText={(value) =>
                  setEditForm((prev) => ({ ...prev, birthday: value }))
                }
                style={styles.input}
                placeholder="MM/DD/YYYY"
                placeholderTextColor="#9b9089"
              />

              <Text style={styles.label}>School</Text>
              <TextInput
                value={editForm.school}
                onChangeText={(value) =>
                  setEditForm((prev) => ({ ...prev, school: value }))
                }
                style={styles.input}
                placeholder="Your school"
                placeholderTextColor="#9b9089"
              />

              <Text style={styles.label}>Year Level</Text>
              <TextInput
                value={editForm.yearLevel}
                onChangeText={(value) =>
                  setEditForm((prev) => ({ ...prev, yearLevel: value }))
                }
                style={styles.input}
                placeholder="e.g. Freshman"
                placeholderTextColor="#9b9089"
              />

              <Text style={styles.label}>Logo</Text>
              <View style={styles.logoGrid}>
                {LOGO_CARDS.map((card) => (
                  <Pressable
                    key={card.id}
                    style={[
                      styles.logoOption,
                      editForm.logo === card.id && styles.logoOptionActive,
                    ]}
                    onPress={() =>
                      setEditForm((prev) => ({ ...prev, logo: card.id }))
                    }
                  >
                    {renderBadgeLogo(card.id, true)}
                    <Text style={styles.logoLabel}>{card.label}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Card Color</Text>
              <View style={styles.colorGrid}>
                {CARD_COLOR_OPTIONS.map((color) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      editForm.cardColor === color && styles.colorOptionActive,
                    ]}
                    onPress={() =>
                      setEditForm((prev) => ({ ...prev, cardColor: color }))
                    }
                  />
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setIsEditModalOpen(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleSaveCard}>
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
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f5f4",
  },
  container: {
    flex: 1,
  },
  contentArea: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 130,
  },
  title: {
    fontSize: 34,
    color: "#2b2322",
    fontFamily: "Georgia",
    fontWeight: "700",
    marginBottom: 16,
  },
  loginBanner: {
    borderRadius: 20,
    backgroundColor: "#fffdfc",
    borderWidth: 1,
    borderColor: "#e3dbd5",
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  loginBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f1edeb",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBannerTextBlock: {
    flex: 1,
    gap: 2,
  },
  loginBannerLabel: {
    fontSize: 12,
    color: "#7a6e68",
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  loginBannerEmail: {
    fontSize: 17,
    color: "#2b2322",
    fontWeight: "700",
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    overflow: "hidden",
  },
  profileName: {
    fontSize: 22,
    color: "#2b2322",
    fontFamily: "Georgia",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 15,
    color: "#6a5f59",
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  dangerTitle: {
    color: "#c85252",
  },
  sectionCard: {
    borderRadius: 18,
    backgroundColor: "#fffdfc",
    borderWidth: 1,
    borderColor: "#e3dbd5",
    overflow: "hidden",
    marginBottom: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  dangerCard: {
    borderColor: "#f0dada",
    backgroundColor: "#fffaf9",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  rowLabel: {
    fontSize: 15,
    color: "#2f2623",
    fontWeight: "600",
  },
  dangerText: {
    color: "#d47878",
  },
  rowDivider: {
    height: 1,
    backgroundColor: "#e8dfd7",
    marginHorizontal: 14,
  },
  googleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3b7fe3",
    alignItems: "center",
    justifyContent: "center",
  },
  googleText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  appleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1d1d1d",
    alignItems: "center",
    justifyContent: "center",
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
    maxHeight: "90%",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 28,
    color: "#2b2322",
    fontWeight: "700",
    fontFamily: "Georgia",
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
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
    marginBottom: 14,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#d5cec8",
  },
  colorOptionActive: {
    borderColor: "#2f2422",
    borderWidth: 3,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#efe8e3",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#625750",
    fontWeight: "600",
    fontSize: 15,
  },
  saveButton: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#2f2422",
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  previewCard: {
    flexDirection: "row",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    height: 120,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  photoSection: {
    width: 100,
    height: 100,
    borderRadius: 14,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoSection: {
    flex: 1,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nameCol: {
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Georgia",
    color: "#ffffff",
  },
  badgeCol: {
    marginLeft: 8,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  infoCol: {
    alignItems: "center",
    flex: 1,
  },
  infoLabel: {
    fontSize: 7,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#ffffff",
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: 6,
  },
  photoPreviewImage: {
    width: "100%",
    height: "100%",
  },
  photoPreviewPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  logoBadgeCompact: {
    paddingHorizontal: 4,
    paddingVertical: 3,
  },
  logoBadgeSmall: {
    paddingHorizontal: 3,
    paddingVertical: 2,
  },
  logoBadgeText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#1f1b1b",
  },
  logoBadgeTextCompact: {
    fontSize: 6,
  },
  logoBadgeBlue: {
    backgroundColor: "#4066cc",
  },
  logoBadgePurple: {
    backgroundColor: "#9966cc",
  },
  logoBadgeOrange: {
    backgroundColor: "#ff9933",
  },
  logoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
    marginBottom: 14,
  },
  logoOption: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#dfd7d2",
    backgroundColor: "#f5f0ed",
    minWidth: "23%",
  },
  logoOptionActive: {
    borderColor: "#2f2422",
    backgroundColor: "#efe8e3",
    borderWidth: 3,
  },
  logoLabel: {
    marginTop: 6,
    fontSize: 10,
    fontWeight: "600",
    color: "#5f524c",
    textAlign: "center",
  },
});
