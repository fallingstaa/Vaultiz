import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../../services/firebase";
import { useAuth } from "../auth/useAuth";
import { eventService } from "./eventService";

export const useEvents = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setEvents([]);
      setLoading(false);
      return;
    }

    const rowsRef = collection(db, "users", user.uid, "events");
    const q = query(rowsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setEvents(snapshot.docs.map((row) => ({ id: row.id, ...row.data() })));
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error("Error listening to events:", nextError);
        setError(nextError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const createEvent = async (eventData) => {
    if (!user?.uid) throw new Error("User not authenticated");
    if (!eventData.title?.trim()) throw new Error("Title is required");
    return eventService.createEvent(user.uid, eventData);
  };

  const updateEvent = async (eventId, updates) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return eventService.updateEvent(user.uid, eventId, updates);
  };

  const deleteEvent = async (eventId) => {
    if (!user?.uid) throw new Error("User not authenticated");
    return eventService.deleteEvent(user.uid, eventId);
  };

  return {
    events,
    loading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
  };
};
