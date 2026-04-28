import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import { db } from "../../services/firebase";

export const eventService = {
  async createEvent(userId, eventData) {
    const rowsRef = collection(db, "users", userId, "events");
    const payload = {
      title: (eventData.title || "").trim(),
      color: eventData.color || "#e5b0b4",
      date: eventData.date || "",
      startTime: eventData.startTime || "",
      endTime: eventData.endTime || "",
      location: eventData.location || "",
      notes: eventData.notes || "",
      courseId: eventData.courseId || "",
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(rowsRef, payload);
    return docRef.id;
  },

  async updateEvent(userId, eventId, updates) {
    const rowRef = doc(db, "users", userId, "events", eventId);
    await updateDoc(rowRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteEvent(userId, eventId) {
    const rowRef = doc(db, "users", userId, "events", eventId);
    await deleteDoc(rowRef);
  },
};
