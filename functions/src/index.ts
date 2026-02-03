import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

const genAI = new GoogleGenerativeAI("AIzaSyDODHpCg5sPpwGfcE7meqSkAoFzEJXzD4M");

exports.analyzeFloorPlan = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'لازم تسجل دخول الأول');
  }

  const userId = request.auth.uid;
  
  // مفتاح الشهر الحالي (للمحاولات المجانية)
  const date = new Date();
  const currentMonthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

  const userRef = db.collection('users').doc(userId);
  
  // نستخدم transaction عشان نضمن إن الخصم يحصل بدقة ومفيش تداخل
  return await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists) { throw new HttpsError('not-found', 'المستخدم غير موجود'); }

      const userData = userDoc.data() || {};
      const monthlyUsage = userData.monthlyUsage || {};
      const currentUsage = monthlyUsage[currentMonthKey] || 0;
      
      // الرصيد المدفوع (الباقات)
      const balance = userData.balance || 0; 

      const FREE_LIMIT = 3;
      let usedPaidCredit = false;

      // 1. هل لسه عنده محاولات مجانية للشهر ده؟
      if (currentUsage < FREE_LIMIT) {
          // تمام، استخدم المجاني
          transaction.set(userRef, {
              monthlyUsage: { [currentMonthKey]: currentUsage + 1 }
          }, { merge: true });
      } 
      // 2. خلص المجاني؟ طب نشوف الرصيد المدفوع
      else if (balance > 0) {
          // تمام، اخصم من الرصيد
          transaction.update(userRef, {
              balance: balance - 1
          });
          usedPaidCredit = true;
      } 
      // 3. ولا ده ولا ده؟ وقف العملية
      else {
          throw new HttpsError('resource-exhausted', 'نفذت محاولاتك المجانية ورصيدك الحالي 0. اشحن رصيدك للمتابعة.');
      }

      // --- من هنا كود الذكاء الاصطناعي (زي ما هو) ---
      let { imageBase64 } = request.data;
      if (!imageBase64) throw new HttpsError('invalid-argument', 'الصورة مطلوبة');

      if (imageBase64.includes("base64,")) {
          imageBase64 = imageBase64.split("base64,")[1];
      }

      try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
          Act as an expert architect. Analyze this image.
          1. Is this an architectural floor plan? Return boolean "isPlan".
          2. If true, estimate the Net Area in square meters.
          3. Return JSON ONLY: {"isPlan": boolean, "area": number}.
        `;

        const result = await model.generateContent([
          prompt,
          { inlineData: { data: imageBase64, mimeType: "image/jpeg" } }
        ]);

        const responseText = result.response.text();
        const cleanJson = responseText.replace(/```json|```/g, "").trim();
        const aiData = JSON.parse(cleanJson);

        if (!aiData.isPlan) {
           // لو الصورة غلط، لازم نرجع الرصيد اللي خصمناه!
           if (usedPaidCredit) {
               transaction.update(userRef, { balance: balance }); // ترجيع الرصيد
           } else {
               // ترجيع المحاولة المجانية
               transaction.set(userRef, {
                   monthlyUsage: { [currentMonthKey]: currentUsage }
               }, { merge: true });
           }
           return { success: false, message: "الصورة غير واضحة لمخطط هندسي (لم يتم خصم رصيد)" };
        }

        // الحسابات
        let area = aiData.area || 100;
        let pricePerMeter = area <= 100 ? 6000 : (area <= 180 ? 5500 : 5000);
        const totalCost = area * pricePerMeter;

        // حساب المتبقي للعرض في التطبيق
        const remainingFree = Math.max(0, FREE_LIMIT - (currentUsage + 1));
        const remainingPaid = usedPaidCredit ? balance - 1 : balance;
        
        return {
          success: true,
          data: {
            remainingTries: remainingFree > 0 ? `متبقي ${remainingFree} مجاني` : `متبقي ${remainingPaid} في رصيدك`,
            area: area,
            pricePerMeter: pricePerMeter,
            totalCost: totalCost,
            details: {
                plumbing: totalCost * 0.12,
                plaster: totalCost * 0.15,
                flooring: totalCost * 0.20,
                paints: totalCost * 0.18,
                doors: totalCost * 0.15,
                others: totalCost * 0.20
            }
          }
        };

      } catch (error) {
         console.error(error);
         // في حالة خطأ السيرفر، نرجع الرصيد برضه (Automatic Rollback by Transaction Failure usually, but explicit check good)
         throw new HttpsError('internal', 'حدث خطأ أثناء التحليل');
      }
  });
});