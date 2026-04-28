import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../../services/firebase";
import { validateCourseData } from "../../utils/validators";
import { useAuth } from "../auth/useAuth";
import { courseService } from "./courseService";

export const useCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setCourses([]);
      setLoading(false);
      return;
    }

    const rowsRef = collection(db, "users", user.uid, "courses");
    const q = query(rowsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setCourses(snapshot.docs.map((row) => ({ id: row.id, ...row.data() })));
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error("Error listening to courses:", nextError);
        setError(nextError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const createCourse = async (courseData) => {
    if (!user?.uid) throw new Error("User not authenticated");
    validateCourseData(courseData); // Validate input
    return courseService.createCourse(user.uid, courseData);
  };

  const updateCourse = async (courseId, updates) => {
    if (!user?.uid) throw new Error("User not authenticated");
    validateCourseData(updates); // Validate input
    return courseService.updateCourse(user.uid, courseId, updates);
  };

  const deleteCourse = async (courseId) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return courseService.deleteCourse(user.uid, courseId);
  };

  return {
    courses,
    loading,
    error,
    createCourse,
    updateCourse,
    deleteCourse,
  };
};
