import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // 👈 شيلنا الزيادات
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDblpTBNANDJkVPCGXAN4gsDCPiYCZju_A",
  authDomain: "test-9ba27.firebaseapp.com",
  projectId: "test-9ba27",
  storageBucket: "test-9ba27.firebasestorage.app",
  messagingSenderId: "408684301237",
  appId: "1:408684301237:web:e3f06bc95fb710beda27fc",
  measurementId: "G-1T72SKX1S9"
};

// تهيئة التطبيق
const app = initializeApp(firebaseConfig);

// 👇 ده التغيير: استخدمنا getAuth العادية بدل المعقدة
const auth = getAuth(app);

const db = getFirestore(app);

export { app, auth, db };
