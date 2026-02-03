import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

// بنعرف الخدمات دي عشان نستخدمها في باقي التطبيق
const db = firestore();
const authInstance = auth();
const storageInstance = storage();

// بنصدرهم بنفس الأسماء عشان باقي ملفاتك متضربش
export { db, authInstance as auth, storageInstance as storage };