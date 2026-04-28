export const validateCourseData = (data) => {
  if (!data.courseName || data.courseName.trim() === "") {
    throw new Error("Course name is required.");
  }
  if (!data.color || data.color.trim() === "") {
    throw new Error("Course color is required.");
  }
  if (data.url && !isValidUrl(data.url)) {
    throw new Error("Invalid URL.");
  }
};

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
