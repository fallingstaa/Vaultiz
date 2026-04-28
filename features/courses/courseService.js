import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../services/firebase";

export const courseService = {
  async createCourse(userId, courseData) {
    const coursesRef = collection(db, "users", userId, "courses");
    const payload = {
      courseName: (courseData.courseName || "").trim(),
      color: courseData.color || "#b6d1a7",
      instructor: (courseData.instructor || "").trim(),
      roomLocation: (courseData.roomLocation || "").trim(),
      startTime: (courseData.startTime || "").trim(),
      endTime: (courseData.endTime || "").trim(),
      weeklySchedule: Array.isArray(courseData.weeklySchedule)
        ? courseData.weeklySchedule
        : [],
      startDate: courseData.startDate || null,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(coursesRef, payload);
    return docRef.id;
  },

  async updateCourse(userId, courseId, updates) {
    const courseRef = doc(db, "users", userId, "courses", courseId);
    const nextUpdates = {
      ...updates,
      courseName: (updates.courseName || "").trim(),
      instructor: (updates.instructor || "").trim(),
      roomLocation: (updates.roomLocation || "").trim(),
      updatedAt: serverTimestamp(),
    };

    if (Object.prototype.hasOwnProperty.call(updates, "weeklySchedule")) {
      nextUpdates.weeklySchedule = Array.isArray(updates.weeklySchedule)
        ? updates.weeklySchedule
        : [];
    }

    if (Object.prototype.hasOwnProperty.call(updates, "startDate")) {
      nextUpdates.startDate = updates.startDate || null;
    }

    if (Object.prototype.hasOwnProperty.call(updates, "startTime")) {
      nextUpdates.startTime = (updates.startTime || "").trim();
    }

    if (Object.prototype.hasOwnProperty.call(updates, "endTime")) {
      nextUpdates.endTime = (updates.endTime || "").trim();
    }

    await updateDoc(courseRef, nextUpdates);
  },

  async deleteCourse(userId, courseId) {
    const batch = writeBatch(db);

    const courseRef = doc(db, "users", userId, "courses", courseId);
    batch.delete(courseRef);

    const subCollections = ["todos", "studySets", "links"];
    for (const name of subCollections) {
      const rowsRef = collection(
        db,
        "users",
        userId,
        "courses",
        courseId,
        name,
      );
      const rows = await getDocs(rowsRef);
      rows.forEach((row) => batch.delete(row.ref));
    }

    await batch.commit();
  },
};
