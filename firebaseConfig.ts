import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// ضفتلك الـ storage بالمرة عشان صور الأفاتار اللي عملناها في البروفايل
import { getStorage } from "firebase/storage"; 

// ⚠️ هام: لازم تضيف export هنا عشان باقي الصفحات تقدر تشوف الإعدادات
export const firebaseConfig = {
  apiKey: "API_KEY", // تأكد إنك حاطط الأرقام الحقيقية هنا
  authDomain: "PROJECT_ID.firebaseapp.com",
  projectId: "PROJECT_ID",
  storageBucket: "PROJECT_ID.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID",
};

// الكود ده ممتاز (Singleton) بيمنع تكرار تهيئة التطبيق
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// بنخرج كل حاجة عشان نستخدمها في باقي التطبيق
export { app, auth, db, storage };