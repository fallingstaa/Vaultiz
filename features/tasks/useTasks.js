import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    Timestamp,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { db } from "../../services/firebase";
import { useAuth } from "../auth/useAuth";

export const useTasks = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setTodos([]);
      setLoading(false);
      return;
    }

    // Set up real-time listener for todos
    const todosRef = collection(db, "users", user.uid, "todos");
    const q = query(todosRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const normalizeFirestoreDate = (value) => {
          if (!value) return null;

          // Firestore Timestamp
          if (typeof value?.toDate === "function") {
            return value.toDate();
          }

          // Already a Date
          if (value instanceof Date) {
            return value;
          }

          // ISO/string/number fallback
          const parsed = new Date(value);
          return Number.isNaN(parsed.getTime()) ? null : parsed;
        };

        const todosData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Normalize Firestore dates into JS Date for UI consistency.
          createdAt: normalizeFirestoreDate(doc.data().createdAt),
          deadline: normalizeFirestoreDate(doc.data().deadline),
        }));
        setTodos(todosData);
        setLoading(false);
        setError(null);
      },
      (error) => {
        console.error("Error listening to todos:", error);
        setError(error.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const createTodo = async (todoData) => {
    if (!user?.uid) throw new Error("User not authenticated");

    // Validate required fields
    if (!todoData.title?.trim()) {
      throw new Error("Title is required");
    }

    // Label is now optional - will default to "No Label" if not provided
    console.log("Creating todo with data:", todoData);

    try {
      setError(null);
      const todosRef = collection(db, "users", user.uid, "todos");

      const newTodo = {
        title: todoData.title.trim(),
        description: todoData.description?.trim() || "",
        deadline: todoData.deadline
          ? Timestamp.fromDate(new Date(todoData.deadline))
          : null,
        labelType: todoData.labelType || null,
        courseId: todoData.courseId || null,
        customLabel: todoData.customLabel || null,
        completed: false,
        createdAt: Timestamp.now(),
      };

      const docRef = await addDoc(todosRef, newTodo);
      return docRef.id;
    } catch (error) {
      console.error("Error creating todo:", error);
      setError(error.message);
      throw error;
    }
  };

  const updateTodo = async (todoId, updates) => {
    if (!user?.uid) throw new Error("User not authenticated");

    try {
      setError(null);
      const todoRef = doc(db, "users", user.uid, "todos", todoId);

      const updateData = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      // Convert deadline to Firestore Timestamp if provided
      if (updates.deadline) {
        updateData.deadline = Timestamp.fromDate(new Date(updates.deadline));
      }

      await updateDoc(todoRef, updateData);
    } catch (error) {
      console.error("Error updating todo:", error);
      setError(error.message);
      throw error;
    }
  };

  const deleteTodo = async (todoId) => {
    if (!user?.uid) throw new Error("User not authenticated");

    try {
      setError(null);
      const todoRef = doc(db, "users", user.uid, "todos", todoId);
      await deleteDoc(todoRef);
    } catch (error) {
      console.error("Error deleting todo:", error);
      setError(error.message);
      throw error;
    }
  };

  const toggleTodoCompleted = async (todoId) => {
    const todo = todos.find((t) => t.id === todoId);
    if (!todo) throw new Error("Todo not found");

    return updateTodo(todoId, { completed: !todo.completed });
  };

  // Computed values for filtering
  const filteredTodos = useMemo(() => {
    return {
      all: todos,
      completed: todos.filter((todo) => todo.completed),
      pending: todos.filter((todo) => !todo.completed),
    };
  }, [todos]);

  return {
    todos,
    filteredTodos,
    loading,
    error,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodoCompleted,
  };
};
