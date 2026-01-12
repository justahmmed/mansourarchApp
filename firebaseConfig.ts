import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// إعداداتك زي ما هي
const firebaseConfig = {
  apiKey: "AIzaSyDblpTBNANDJkVPCGXAN4gsDCPiYCZju_A",
  authDomain: "test-9ba27.firebaseapp.com",
  projectId: "test-9ba27",
  storageBucket: "test-9ba27.firebasestorage.app",
  messagingSenderId: "408684301237",
  appId: "1:408684301237:web:e3f06bc95fb710beda27fc",
  measurementId: "G-1T72SKX1S9"
};

// تهيئة بسيطة جداً ومضمونة
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
