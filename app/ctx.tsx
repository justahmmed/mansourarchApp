import React from 'react';

// تعريف شكل البيانات
const AuthContext = React.createContext({
  signIn: () => {},
  signOut: () => {},
  session: null as string | null,
  isLoading: true, // بنبدأ بترو عشان نمنع الاستعجال
});

export function useSession() {
  const value = React.useContext(AuthContext);
  if (process.env.NODE_ENV !== 'production') {
    if (!value) {
      throw new Error('useSession must be wrapped in a <SessionProvider />');
    }
  }
  return value;
}

export function SessionProvider(props: React.PropsWithChildren) {
  const [session, setSession] = React.useState<string | null>(null);
  // التعديل هنا: بدأنا بـ true عشان نقوله استنى شوية
  const [isLoading, setIsLoading] = React.useState(true); 

  React.useEffect(() => {
    // بنعمل محاكاة إننا بنشيك على الموبايل (هل فيه يوزر ولا لأ)
    // وهنديله وقت صغير (100 مللي ثانية) عشان الـ Layout يلحق يتبني
    setTimeout(() => {
      setIsLoading(false);
    }, 100); 
  }, []);

  return (
    <AuthContext.Provider
      value={{
        signIn: () => {
          setSession('user-token');
        },
        signOut: () => {
          setSession(null);
        },
        session,
        isLoading,
      }}
    >
      {props.children}
    </AuthContext.Provider>
  );
}