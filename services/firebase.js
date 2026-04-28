// Import the functions you need from the SDKs you need
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCVoM1ivYtZZ_QfWmsqG0FflJtVCayKDKo",
  authDomain: "mini-folderly.firebaseapp.com",
  projectId: "mini-folderly",
  storageBucket: "mini-folderly.firebasestorage.app",
  messagingSenderId: "724790271029",
  appId: "1:724790271029:web:1a2a12e025e0aac73c257c",
  measurementId: "G-ESH35LD2DS",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log("🔥 Firebase app initialized");

// Initialize Firebase Authentication with AsyncStorage persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
console.log("🔐 Firebase auth initialized with AsyncStorage persistence");

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Functions
export const functions = getFunctions(app);
