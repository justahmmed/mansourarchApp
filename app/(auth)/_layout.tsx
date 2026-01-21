import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* مش محتاجين نحدد أسماء الشاشات هنا طالما عايزين نخفي الهيدر للكل 
        ال Stack هيحمل أي ملف موجود في الفولدر أوتوماتيك
      */}
    </Stack>
  );
}