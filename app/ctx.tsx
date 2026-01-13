import { onAuthStateChanged, User } from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../firebaseConfig";

// تعريف شكل البيانات
interface AuthContextType {
  user: User | null;
  loading: boolean;
}

// إنشاء السياق (Context)
const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

// المزود (Provider) اللي بيغذي التطبيق كله
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // مراقب حالة المستخدم (داخل ولا خارج)
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// خطاف (Hook) عشان نستخدمه في أي صفحة
export const useAuth = () => useContext(AuthContext);