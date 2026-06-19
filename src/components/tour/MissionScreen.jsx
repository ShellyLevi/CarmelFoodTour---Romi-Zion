import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import PhotoCapture from '@/components/tour/PhotoCapture';
import PhotoGrid from '@/components/tour/PhotoGrid';
import FoodEmojiBg from '@/components/tour/FoodEmojiBg';
import { missionConfig } from '@/lib/tourConfig';
import { useTour } from '@/lib/tourContext';

function SpeakerIndicator({ label }) {
  const heights = [40, 75, 55, 90, 60, 80, 45];
  return (
    <motion.div
      className="flex items-center gap-2 bg-white/25 backdrop-blur-sm rounded-full px-4 py-2"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5 }}
    >
      <div className="flex items-end gap-0.5" style={{ height: '18px' }}>
        {heights.map((h, i) => (
          <motion.div
            key={i}
            className="w-1 bg-white rounded-full"
            style={{ originY: 1 }}
            animate={{ scaleY: [0.3, h / 90, 0.3] }}
            transition={{
              duration: 0.6,
              delay: i * 0.07,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
      <span className="text-white text-sm font-black drop-shadow">{label}</span>
    </motion.div>
  );
}

function isYouTubeUrl(url) {
  return url && (url.includes('youtube.com') || url.includes('youtu.be'));
}

function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  if (match) return `https://www.youtube.com/embed/${match[1]}?autoplay=1&playsinline=1`;
  return url;
}

function MemoriesSlideshow({ images, musicPath, onDone }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.6;
      audioRef.current.play().catch(() => {});
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(i => (i + 1) % images.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <motion.div
      key="memories"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center w-full max-w-sm text-center"
    >
      {musicPath && <audio ref={audioRef} src={musicPath} loop preload="auto" />}

      <motion.p
        className="text-xl font-black text-white drop-shadow-lg mb-2"
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        💕 רגעים יפים 💕
      </motion.p>
      <div className="mb-4">
        <SpeakerIndicator label="הדליקו רמקול לשיר!" />
      </div>

      <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 mb-4" style={{ aspectRatio: '1/1' }}>
        <AnimatePresence>
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt="זיכרון יפה"
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        </AnimatePresence>
      </div>

      <div className="flex gap-1.5 mb-4 flex-wrap justify-center max-w-xs">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-2 rounded-full transition-all ${i === currentIndex ? 'bg-white w-5' : 'bg-white/40 w-2'}`}
          />
        ))}
      </div>

      <p className="text-sm text-white/70 drop-shadow mb-5 font-medium">
        {currentIndex + 1} / {images.length}
      </p>

      <Button
        size="lg"
        onClick={onDone}
        className="bg-white/90 hover:bg-white text-foreground rounded-full w-full py-5 text-base font-bold shadow-lg"
      >
        המשיכו לתחנה הבאה ❤️
      </Button>
    </motion.div>
  );
}

export default function MissionScreen({ mission, stationId, isLast, onComplete }) {
  const [subPhase, setSubPhase] = useState(mission.isFirstMission ? 'envelope' : 'task');
  const [showPhotoWarning, setShowPhotoWarning] = useState(false);
  const audioRef = useRef(null);
  const missionKey = `mission_${stationId}`;
  const { getPhotos, removePhoto } = useTour();
  const missionPhotos = getPhotos(missionKey);

  const handleEnvelopeClick = () => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().catch(() => {});
    }
    setSubPhase('intro');
  };

  const handleIntroConfirm = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setSubPhase('task');
  };

  const handleComplete = () => {
    if (mission.requiresPhoto && missionPhotos.length === 0) {
      setShowPhotoWarning(true);
      return;
    }
    if (mission.hasSalsaVideo) {
      setSubPhase('salsa');
      return;
    }
    if (mission.isLastMission) {
      setSubPhase('shely');
      return;
    }
    onComplete();
  };

  return (
    <div dir="rtl" className="min-h-screen relative overflow-hidden bg-gradient-to-br from-violet-300 via-purple-200 to-pink-200">
      <FoodEmojiBg />

      {mission.isFirstMission && missionConfig.musicPath && (
        <audio ref={audioRef} src={missionConfig.musicPath} loop preload="auto" />
      )}

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8 safe-top">
        <AnimatePresence mode="wait">

          {/* ─── שלב 1: מעטפה ─── */}
          {subPhase === 'envelope' && (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-center max-w-xs w-full"
            >
              <motion.p
                className="text-xl font-black text-white drop-shadow-lg mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                רגע לפני שממשיכים... 👀
              </motion.p>

              <motion.button
                onClick={handleEnvelopeClick}
                whileTap={{ scale: 0.93 }}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full cursor-pointer bg-transparent border-none p-0 block"
                aria-label="פתחו את המעטפה"
              >
                <div className="relative w-full rounded-lg overflow-hidden shadow-2xl border-4 border-black">
                  <div className="bg-yellow-400 w-full" style={{ height: '60px', position: 'relative' }}>
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: '175px solid transparent',
                        borderRight: '175px solid transparent',
                        borderTop: '60px solid #facc15',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.3))',
                      }}
                    />
                  </div>
                  <div className="bg-yellow-400 px-4 pb-4 pt-2">
                    <div className="bg-black text-yellow-400 font-black text-center py-2 px-3 mb-3 tracking-widest text-base rounded">
                      המירוץ למיליון
                    </div>
                    <div className="bg-yellow-300 border-4 border-black rounded-lg py-3 px-4 mb-3 shadow-inner">
                      <p className="font-black text-black text-xl tracking-wide">PRESS HERE</p>
                    </div>
                    <div className="bg-yellow-500 text-black font-bold text-center py-1 text-sm rounded tracking-wider">
                      ✉ הודעה מיוחדת ✉
                    </div>
                  </div>
                </div>
              </motion.button>

              <div className="flex flex-col items-center gap-3 mt-6">
                <SpeakerIndicator label="הדליקו רמקול לפני שלוחצים!" />
                <motion.p
                  className="text-sm text-white/70 drop-shadow"
                  animate={{ opacity: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  לחצו על המעטפה לפתיחה 👆
                </motion.p>
              </div>
            </motion.div>
          )}

          {/* ─── שלב 2: אינטרו המירוץ למיליון ─── */}
          {subPhase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white/90 backdrop-blur-md rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-white/50"
            >
              <div className="text-center mb-4">
                <span className="text-4xl">🏆</span>
                <h2 className="text-2xl font-black mt-2 mb-1 text-foreground leading-snug">
                  חחחח חשבתם שרק תאכלו כאן??
                </h2>
                <p className="text-xl font-black text-primary mt-1">
                  ברוכים הבאים למירוץ למיליון! 🏆
                </p>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 mb-4 border border-amber-200/50 text-center">
                <p className="font-bold text-foreground leading-relaxed">
                  עליכם לעמוד במשימות לפני שתוכלו להמשיך לתחנה הבאה.
                </p>
                <p className="text-primary font-black text-xl mt-3">
                  מוכנים?? 🔥
                </p>
              </div>

              <Button
                size="lg"
                onClick={handleIntroConfirm}
                className="bg-yellow-400 hover:bg-yellow-500 text-black border-4 border-black rounded-xl w-full py-5 text-lg font-black shadow-lg active:scale-95 transition-transform"
              >
                מוכנים! יאלה! 🎉
              </Button>
            </motion.div>
          )}

          {/* ─── שלב 3: משימה ─── */}
          {subPhase === 'task' && (
            <motion.div
              key="task"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white/90 backdrop-blur-md rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-white/50 text-center"
            >
              <motion.div
                className="text-5xl mb-2"
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                🎯
              </motion.div>

              <h2 className="text-2xl font-black text-foreground mb-3">
                {mission.title}
              </h2>

              <div className="bg-gradient-to-br from-violet-50 to-pink-50 rounded-2xl p-4 mb-4 border border-violet-200/50 text-right">
                <p className="text-base leading-relaxed whitespace-pre-line text-foreground">
                  {mission.description}
                </p>
              </div>

              {mission.requiresPhoto && (
                <div className="mb-4">
                  <p className="text-sm font-bold text-muted-foreground mb-2">
                    {mission.photoPrompt}
                  </p>
                  <PhotoCapture
                    stationId={missionKey}
                    onPhotoAdded={() => setShowPhotoWarning(false)}
                    photoCount={missionPhotos.length}
                  />
                  {missionPhotos.length > 0 && (
                    <div className="mt-3">
                      <PhotoGrid
                        photos={missionPhotos}
                        onDelete={(i) => removePhoto(missionKey, i)}
                      />
                    </div>
                  )}
                </div>
              )}

              {showPhotoWarning && (
                <motion.p
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="text-destructive font-bold text-sm mb-3"
                >
                  ⚠️ חובה להעלות תמונה לפני שממשיכים! 📷
                </motion.p>
              )}

              {mission.hasMemoriesVideo && (
                <Button
                  size="lg"
                  onClick={() => setSubPhase('memories')}
                  className="bg-pink-400 hover:bg-pink-500 text-white rounded-full w-full py-5 text-base font-bold shadow-lg mb-3 gap-2"
                >
                  ▶ לרגעים יפים 💕
                </Button>
              )}

              {!mission.hasMemoriesVideo && (
                <Button
                  size="lg"
                  onClick={handleComplete}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full w-full py-5 text-base font-bold shadow-lg"
                >
                  {mission.isLastMission
                    ? 'יאלה קח אותנו לסיום המסלול 🎊'
                    : isLast
                    ? 'יאללה לסיום! 🎊'
                    : 'יאללה לתחנה הבאה! ➡️'}
                </Button>
              )}
            </motion.div>
          )}

          {/* ─── שלב 4: סלסה — לאחר משימה 1 ─── */}
          {subPhase === 'salsa' && (
            <motion.div
              key="salsa"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white/90 backdrop-blur-md rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-white/50 text-center"
            >
              <div className="text-4xl mb-3">🤖💭</div>
              <h2 className="text-xl font-black text-foreground mb-2 leading-snug">
                בעצם..
              </h2>
              <p className="text-lg font-bold text-primary mb-4">
                בואו נזכר יחד עם ה-AI איך הכרתם...
              </p>

              <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-violet-200 mb-5">
                {isYouTubeUrl(missionConfig.salsaVideoUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(missionConfig.salsaVideoUrl)}
                    className="w-full"
                    style={{ aspectRatio: '16/9' }}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    title="סרטון סלסה"
                  />
                ) : (
                  <video
                    src={missionConfig.salsaVideoUrl}
                    className="w-full"
                    controls
                    playsInline
                    style={{ aspectRatio: '16/9' }}
                  />
                )}
              </div>

              <Button
                size="lg"
                onClick={onComplete}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full w-full py-5 text-base font-bold shadow-lg"
              >
                הבנו! 😄 יאלה לתחנה הבאה! ➡️
              </Button>
            </motion.div>
          )}

          {/* ─── שלב 5: זיכרונות — משימה 5 ─── */}
          {subPhase === 'memories' && (
            <MemoriesSlideshow
              images={missionConfig.memoriesImages}
              musicPath={missionConfig.memoriesMusicPath}
              onDone={onComplete}
            />
          )}

          {/* ─── שלב 6: שלי — משימה 6 (האחרונה) ─── */}
          {subPhase === 'shely' && (
            <motion.div
              key="shely"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center w-full max-w-sm text-center"
            >
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/50 w-full"
              >
                <div className="text-3xl mb-3">😂😂😂</div>
                <motion.div
                  className="rounded-2xl overflow-hidden shadow-xl border-4 border-white mb-4"
                  style={{ maxHeight: '55vh' }}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring', bounce: 0.4 }}
                >
                  <img
                    src="/images/shely.jpeg"
                    alt="שלי"
                    className="w-full object-cover object-top"
                    style={{ maxHeight: '55vh' }}
                  />
                </motion.div>

                <motion.h2
                  className="text-2xl font-black text-foreground mb-5 leading-snug"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  חחחחחח ידעתי שאני הבת המועדפת 😏
                </motion.h2>

                <Button
                  size="lg"
                  onClick={onComplete}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full w-full py-5 text-base font-bold shadow-lg"
                >
                  יאלה סיימנו! 🎊
                </Button>
              </motion.div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
