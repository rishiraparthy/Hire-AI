import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBXl6hLGltCZ7Z-ArLIGOtkxit6lBjMjKk",
  authDomain: "swipehire-ai.firebaseapp.com",
  projectId: "swipehire-ai",
  storageBucket: "swipehire-ai.appspot.com",   // ✅ check this
  messagingSenderId: "57557769601",
  appId: "1:57557769601:web:9c552ab3ad6d51dd2cdc80",
  measurementId: "G-S68N1TP0JS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
