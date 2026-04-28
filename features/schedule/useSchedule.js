import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../../services/firebase";
import { useAuth } from "../auth/useAuth";
import { scheduleService } from "./scheduleService";

export const useSchedules = () => {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setSchedules([]);
      setLoading(false);
      return;
    }

    const rowsRef = collection(db, "users", user.uid, "schedules");
    const q = query(rowsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setSchedules(
          snapshot.docs.map((row) => ({ id: row.id, ...row.data() })),
        );
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error("Error listening to schedules:", nextError);
        setError(nextError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const createSchedule = async (scheduleData) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return scheduleService.createSchedule(user.uid, scheduleData);
  };

  const deleteSchedule = async (scheduleId) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return scheduleService.deleteSchedule(user.uid, scheduleId);
  };

  const updateSchedule = async (scheduleId, updates) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return scheduleService.updateSchedule(user.uid, scheduleId, updates);
  };

  return {
    schedules,
    loading,
    error,
    createSchedule,
    deleteSchedule,
    updateSchedule,
  };
};
