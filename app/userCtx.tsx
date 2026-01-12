import React, { createContext, useContext, useState } from 'react';

// إنشاء المخزن
const UserContext = createContext<any>(null);

// دالة عشان نستخدم المخزن بسهولة في أي صفحة
export function useUser() {
  return useContext(UserContext);
}

// المزود (اللي بيغطي التطبيق بالبيانات)
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState({
    name: "منصور أحمد", // الاسم الافتراضي
    image: null as string | null, // الصورة الافتراضية (مفيش)
  });

  const updateImage = (uri: string) => {
    setUserData((prev) => ({ ...prev, image: uri }));
  };

  return (
    <UserContext.Provider value={{ userData, updateImage }}>
      {children}
    </UserContext.Provider>
  );
}