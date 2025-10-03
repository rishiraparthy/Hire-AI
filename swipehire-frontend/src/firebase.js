import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "token",
  authDomain: "swipehire-ai.firebaseapp.com",
  projectId: "swipehire-ai",
  storageBucket: "swipehire-ai.appspot.com",   // ✅ check this
  messagingSenderId: "id",
  appId: "id",
  measurementId: "G-S68N1TP0JS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
