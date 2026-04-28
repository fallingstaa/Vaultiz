import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../services/firebase";

export const scheduleService = {
  async createSchedule(userId, scheduleData) {
    const rowsRef = collection(db, "users", userId, "schedules");
    const selectedDays = Array.isArray(scheduleData.selectedDays)
      ? scheduleData.selectedDays.filter(Boolean)
      : [];
    const normalizedDays = selectedDays.length
      ? selectedDays
      : [scheduleData.dayOfWeek || scheduleData.day || "Mon"];
    const payload = {
      title: scheduleData.title || "",
      color: scheduleData.color || "#b9d3e8",
      courseId: scheduleData.courseId || "",
      instructor: scheduleData.instructor || "",
      roomLocation: scheduleData.roomLocation || "",
      dayOfWeek: normalizedDays[0],
      day: normalizedDays[0],
      selectedDays: normalizedDays,
      assignedDate: scheduleData.assignedDate || "",
      startTime: scheduleData.startTime || "09:00 AM",
      endTime: scheduleData.endTime || "10:00 AM",
      location: scheduleData.location || scheduleData.roomLocation || "",
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(rowsRef, payload);
    return docRef.id;
  },

  async updateSchedule(userId, scheduleId, updates) {
    const rowRef = doc(db, "users", userId, "schedules", scheduleId);
    await updateDoc(rowRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteSchedule(userId, scheduleId) {
    const rowRef = doc(db, "users", userId, "schedules", scheduleId);
    await deleteDoc(rowRef);
  },
};
