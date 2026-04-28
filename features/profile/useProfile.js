import { doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../../services/firebase";
import { useAuth } from "../auth/useAuth";

export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const profileRef = doc(db, "users", user.uid, "profile", "data");
    const unsubscribe = onSnapshot(
      profileRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setProfile({ id: snapshot.id, ...snapshot.data() });
        } else {
          setProfile(null);
        }
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error("Error listening to profile:", nextError);
        setError(nextError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const createProfile = async (profileData) => {
    if (!user?.uid) throw new Error("User not authenticated");

    const profileRef = doc(db, "users", user.uid, "profile", "data");
    await setDoc(profileRef, {
      ...profileData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  };

  const updateProfile = async (_id, updates) => {
    if (!user?.uid) throw new Error("User not authenticated");

    const profileRef = doc(db, "users", user.uid, "profile", "data");
    await updateDoc(profileRef, {
      ...updates,
      updatedAt: new Date(),
    });
  };

  return {
    profile,
    loading,
    error,
    createProfile,
    updateProfile,
  };
};
