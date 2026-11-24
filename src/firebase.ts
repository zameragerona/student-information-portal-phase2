import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAdZqFeq3_fNYkLlReyYBkFtGfs2X-OMOk",
  authDomain: "sorsu-student-portal.firebaseapp.com",
  projectId: "sorsu-student-portal",
  storageBucket: "sorsu-student-portal.firebasestorage.app",
  messagingSenderId: "932762280470",
  appId: "1:932762280470:web:561e8008700bea7a918b37"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Initialize Cloud Firestore
const db = getFirestore(app);

export { app, auth, db };