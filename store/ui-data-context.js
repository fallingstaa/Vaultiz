import { createContext, useContext, useMemo, useState } from "react";

const UiDataContext = createContext(undefined);

export function UiDataProvider({ children }) {
  const [profile, setProfile] = useState({
    logo: "student-id",
    profileImageUri: "",
    name: "Student Name",
    birthday: "",
    school: "",
    yearLevel: "",
    cardColor: "#b8d6ab",
  });

  const [todos, setTodos] = useState([]);

  const saveProfile = (nextProfile) => {
    setProfile((prev) => ({
      ...prev,
      ...nextProfile,
      name: nextProfile.name?.trim() || "Student Name",
      birthday: nextProfile.birthday?.trim() || "",
      school: nextProfile.school?.trim() || "",
      yearLevel: nextProfile.yearLevel?.trim() || "",
      profileImageUri: nextProfile.profileImageUri?.trim() || "",
      logo: nextProfile.logo || "student-id",
      cardColor: nextProfile.cardColor || "#b8d6ab",
    }));
  };

  const validateTodo = (input) => {
    if (!input?.title?.trim()) return "Title is required.";
    return null;
  };

  const addTodo = (input) => {
    const error = validateTodo(input);
    if (error) return { ok: false, error };

    const todo = {
      id: `t_${Date.now()}`,
      title: input.title.trim(),
      description: input.description?.trim() || "",
      deadline: input.deadline || "",
      courseId: input.courseId || "",
      customLabel: input.customLabel || null,
      completed: false,
    };

    setTodos((prev) => [todo, ...prev]);
    return { ok: true };
  };

  const updateTodo = (id, input) => {
    const error = validateTodo(input);
    if (error) return { ok: false, error };

    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              title: input.title.trim(),
              description: input.description?.trim() || "",
              deadline: input.deadline || "",
              courseId: input.courseId || "",
              customLabel: input.customLabel || null,
            }
          : todo,
      ),
    );

    return { ok: true };
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const toggleTodoCompleted = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  const value = useMemo(
    () => ({
      profile,
      todos,
      saveProfile,
      addTodo,
      updateTodo,
      deleteTodo,
      toggleTodoCompleted,
      courseColorOptions: [
        "#b6d1a7",
        "#e5b0b4",
        "#bea9d9",
        "#e8cfab",
        "#9fcfc8",
        "#d9bda6",
        "#b9d3e8",
        "#c9d7aa",
      ],
    }),
    [profile, todos],
  );

  return (
    <UiDataContext.Provider value={value}>{children}</UiDataContext.Provider>
  );
}

export function useUiData() {
  const context = useContext(UiDataContext);
  if (!context) {
    throw new Error("useUiData must be used inside UiDataProvider.");
  }
  return context;
}
