import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import FoodEmojiBg from '@/components/tour/FoodEmojiBg';
import { tourConfig } from '@/lib/tourConfig';

// ============================================================
// ✏️ ערוך את תוכן הדף הזה — מידע על מיקום הסיור
// ============================================================
const introContent = {
  title: "נחלת בינימין + שוק הכרמל",
  subtitle: "תל אביב-יפו 🌴",
  emoji: "🗺️",
  paragraphs: [
    "<strong>מדרחוב נחלת בינימין</strong> הוא לב ליבה של תל אביב הישנה, רחוב הולכי רגל תוסס שמלא בדוכני אמנים, בתי קפה ומסעדות ייחודיות. בימי שלישי וחמישי מוקם כאן שוק האמנים האייקוני. 🎨",
    "הסיור שלנו מתחיל כאן ועובר דרך <strong>רחוב מל\"ן</strong> ומגיע עד ל<strong>שוק הכרמל</strong> — שוק הירקות והאוכל הגדול ביותר של תל אביב, מלא חיים, ריחות וטעמים מכל העולם. 🛒",
    "לאורך הדרך תעצרו ב-<strong>9 תחנות אוכל</strong> מגוונות: מטאקו ושווארמה דרך אוניגירי ואמפנדס, ועד לגלידת ג'לטו מפנקת לסיכום. 🌮🥙🍙🥟🍦",
    "הכלל הכי חשוב בסיור: <strong>אין חובה לסיים הכל!</strong> אתם מוזמנים לאכול בדיוק מה שמתחשק ובכמות שמתחשק. הכיף הוא בחוויה המשותפת! ❤️",
  ],
};

export default function Intro() {
  return (
    <div dir="rtl" className="min-h-screen relative overflow-hidden bg-gradient-to-br from-amber-100 via-yellow-100 to-orange-100">
      <FoodEmojiBg />

      <div className="relative z-10 min-h-screen flex flex-col items-center px-6 py-10 safe-top">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-2xl max-w-sm w-full border border-white/50"
        >
          <div className="text-center mb-4">
            <span className="text-5xl">{introContent.emoji}</span>
            <h1 className="text-2xl font-black mt-3 text-foreground">{introContent.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{introContent.subtitle}</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 mb-4 text-sm leading-relaxed text-foreground/90 border border-amber-200/50 space-y-3">
            {introContent.paragraphs.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
            ))}
          </div>

          <Link to="/transition/1">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full w-full py-6 text-lg font-bold shadow-lg"
            >
              יאללה מתחילים! 🚀
            </Button>
          </Link>
        </motion.div>

        <p className="text-xs text-foreground/40 mt-6 text-center">
          © כל הזכויות שמורות לשלי לוי
        </p>
      </div>
    </div>
  );
}
