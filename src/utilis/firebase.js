// src/Utility/firebase.js

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore"; // Firestore DB [web:84]

// Your web app's Firebase configuration
const firebaseConyyyfig = {
  apiKey: "AIzaSyBg8Cw563B3xGRx6KIEFbuAZyB4lcuohTI",
  authDomain: "evngadiforum.firebaseapp.com",
  projectId: "evngadiforum",
  storageBucket: "evngadiforum.firebasestorage.app",
  messagingSenderId: "518090477895",
  appId: "1:518090477895:web:5ae76aa1e73f1009d83c62",
  measurementId: "G-QYP7H3DG82",
};

// Initialize Firebase
const app = initializeApp(firebaseConyyyfig);

export const auth = getAuth(app);
export const storage = getStorage(app); // for file uploads (images, etc.)
export const db = getFirestore(app); // for orders and other data [web:84][web:91]
const analytics = getAnalytics(app);
