# 📱 Mini Folderly

Mini Folderly is a **React Native (Expo) mobile application** designed to help students manage their academic life in one unified system.  
It integrates tasks, courses, schedules, and calendar events using Firebase for real-time data synchronization.

---

## 🚀 Features

### 🏠 Home Dashboard
- Student profile card (customizable)
- Quick access to tasks

### ✅ Task Management (To-Do)
- Full CRUD system (Create, Read, Update, Delete)
- Task labeling (Course or Custom Label)
- Optional deadlines

### 📁 Course System
- Create and manage courses
- Organize study materials per course
- Link tasks, study sets, and resources

### 📚 Study Tools
- Flashcard-based study sets
- Term and definition system per course

### 📅 Calendar System
- Monthly calendar view
- Event creation with date & time
- Visual indicators for tasks and events

### 🗓️ Schedule System
- Weekly planner (Mon–Sun)
- Time-based scheduling
- Combines course and manual schedules

### ⚙️ Settings
- Profile card customization
- Account management
- App preferences

---

## 🛠️ Tech Stack

- React Native (Expo)
- Firebase (Authentication + Firestore)
- Figma (UI/UX Design)
- Custom Hooks Architecture
- Feature-based modular structure

---

2. Install dependencies
npm install
3. Start the project
npx expo start
📱 APK Installation (Testing Version)
Download the APK file
Install on Android device
Enable “Install unknown apps” if required
Open the application and login
🧠 Architecture Overview

The app follows a modular feature-based architecture:

UI Layer → Custom Hooks → Service Layer → Firebase
Firebase → Hooks → UI (Real-time updates)

This ensures:

Clean separation of logic
Scalability
Maintainable code structure
👨‍💻 Author

Developed as a Semester 7 Software Engineering Project

📌 Notes
Built with Firebase real-time database
Fully functional APK tested on Android devices
Designed for student productivity and academic organization

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/mini-folderly.git
cd mini-folderly
