import { useState, useEffect, useRef } from "react";
import { Play, Pause, Wind, Sparkles, Heart, RefreshCw, Volume2, VolumeX, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const BREATH_PHASES = [
  { text: "Breathing In (Pranayama Inhale)", subText: "Fill your soul with serenity and positive vitality", duration: 4 },
  { text: "Holding Mindfully (Retention)", subText: "Acknowledge the quiet core of your inner core", duration: 4 },
  { text: "Breathing Out (Release stress)", subText: "Soften all tension from your baby and body", duration: 4 },
  { text: "Quiet Hold (Sustenance)", subText: "Complete emptiness before renewal", duration: 4 }
];

export default function MeditationGuide() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(4);
  const [streak, setStreak] = useState(() => {
    return parseInt(localStorage.getItem("medStreak") || "3", 10);
  });
  const [totalMin, setTotalMin] = useState(() => {
    return parseInt(localStorage.getItem("medTotalMin") || "45", 10);
  });

  // Sound States (Web Audio API Calming Drone synthesizers)
  const [isAudioActive, setIsAudioActive] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthNodesRef = useRef<{
    oscillator1: OscillatorNode;
    oscillator2: OscillatorNode;
    gainNode: GainNode;
    filterNode: BiquadFilterNode;
  } | null>(null);

  // Core meditation clock loop
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Swap to next phase
            const nextIdx = (phaseIndex + 1) % BREATH_PHASES.length;
            setPhaseIndex(nextIdx);
            
            // Add meditation minutes if completing a full rotation
            if (nextIdx === 0) {
              setTotalMin((m) => {
                const updated = m + 1;
                localStorage.setItem("medTotalMin", updated.toString());
                return updated;
              });
            }
            return BREATH_PHASES[nextIdx].duration;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [isPlaying, phaseIndex]);

  // Clean ambient audio synth initialization
  const startAtmosphereAudio = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      // Create a gorgeous ambient drone synthesiser using sine waves, detuning, and lowpass filter
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 3); // Slow beautiful fade in

      const filterNode = ctx.createBiquadFilter();
      filterNode.type = "lowpass";
      filterNode.frequency.setValueAtTime(320, ctx.currentTime);

      const oscillator1 = ctx.createOscillator();
      oscillator1.type = "sine";
      oscillator1.frequency.setValueAtTime(110, ctx.currentTime); // A2 base drone

      const oscillator2 = ctx.createOscillator();
      oscillator2.type = "triangle";
      oscillator2.frequency.setValueAtTime(165, ctx.currentTime); // E3 perfect fifth
      oscillator2.detune.setValueAtTime(12, ctx.currentTime); // detuning for warm thick texture

      // Routing
      oscillator1.connect(filterNode);
      oscillator2.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator1.start();
      oscillator2.start();

      synthNodesRef.current = { oscillator1, oscillator2, gainNode, filterNode };
      setIsAudioActive(true);
    } catch (err) {
      console.error("Could not register audio oscillator node", err);
    }
  };

  const stopAtmosphereAudio = () => {
    if (synthNodesRef.current) {
      try {
        const ctx = audioCtxRef.current;
        const nodes = synthNodesRef.current;
        if (ctx) {
          nodes.gainNode.gain.cancelScheduledValues(ctx.currentTime);
          nodes.gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2); // Smooth release
          setTimeout(() => {
            nodes.oscillator1.stop();
            nodes.oscillator2.stop();
            nodes.oscillator1.disconnect();
            nodes.oscillator2.disconnect();
          }, 1500);
        }
      } catch (e) {
        console.warn(e);
      }
      synthNodesRef.current = null;
    }
    setIsAudioActive(false);
  };

  const toggleCalmingSound = () => {
    if (isAudioActive) {
      stopAtmosphereAudio();
    } else {
      startAtmosphereAudio();
    }
  };

  // Cleanup synth oscillators on component release
  useEffect(() => {
    return () => {
      if (synthNodesRef.current) {
        stopAtmosphereAudio();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    if (nextState) {
      // Trigger a baby-streak bonus on clicking start
      const today = new Date().toDateString();
      const lastMedDay = localStorage.getItem("lastMedDay");
      if (lastMedDay !== today) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        localStorage.setItem("medStreak", nextStreak.toString());
        localStorage.setItem("lastMedDay", today);
      }
    }
  };

  const currentPhase = BREATH_PHASES[phaseIndex];

  // Dynamic calculations for circle scale
  // Phase 0: Inhale -> Expand
  // Phase 1: Hold (Large)
  // Phase 2: Exhale -> Contract
  // Phase 3: Hold (Small)
  let circleScale = 1.0;
  if (isPlaying) {
    if (phaseIndex === 0) {
      circleScale = 1.6 - (timeLeft / 4) * 0.6; // grows from 1.0 to 1.6
    } else if (phaseIndex === 1) {
      circleScale = 1.6;
    } else if (phaseIndex === 2) {
      circleScale = 1.0 + (timeLeft / 4) * 0.6; // shrinks from 1.6 to 1.0
    } else if (phaseIndex === 3) {
      circleScale = 1.0;
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-2">
      {/* Top Banner introducing holistic wellness */}
      <div className="bg-gradient-to-r from-primary-teal to-cyan-800 text-white p-6 sm:p-8 rounded-2xl shadow-md relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 overflow-hidden pointer-events-none hidden sm:block">
          <Wind className="w-48 h-48 rotate-45 text-white/40" />
        </div>
        <div className="max-w-xl space-y-3 relative z-15">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-mint-soft text-primary-teal rounded-full text-xs font-sans font-bold uppercase tracking-wider shadow-sm">
            <Sparkles className="h-3 w-3 text-primary-bright" />
            <span>Maternal Well-being & Yoga</span>
          </div>
          <h2 className="text-3xl font-bold font-display tracking-tight">Restorative Breathing Sanctuary</h2>
          <p className="text-sm text-cyan-50 leading-relaxed font-sans">
            Specialized pranayama breathing and deep womb meditation prepared with expert guidance by Yogini Meenakshi. Designed to ease delivery stresses, improve birth canal elasticity, and establish peaceful prenatal connection.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Left pane: Active meditation center */}
        <div className="md:col-span-8 bg-white border border-cyan-100/40 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col items-center justify-between min-h-[480px]">
          
          <div className="w-full flex justify-between items-center pb-4 border-b border-cyan-50/50">
            <span className="text-xs font-bold text-neutral-slate uppercase tracking-wider font-sans">Guided Pranayama Circle</span>
            
            {/* Ambient Sound Trigger */}
            <button
              onClick={toggleCalmingSound}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans font-bold transition-all ${
                isAudioActive 
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                  : "bg-gray-50 text-neutral-slate border border-gray-100/50"
              }`}
            >
              {isAudioActive ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{isAudioActive ? "Drone Ambient Playing" : "Start Natural Ambient Synth"}</span>
            </button>
          </div>

          {/* Interactive animated scale circle */}
          <div className="my-8 relative flex items-center justify-center w-72 h-72">
            {/* Backdrop pulsing rings */}
            <div className="absolute inset-0 bg-mint-soft rounded-full opacity-20 blur-md scale-110 animate-soft-pulse"></div>
            
            {/* The main scaling breathing circle */}
            <motion.div
              animate={{
                scale: circleScale
              }}
              transition={{
                duration: 1, // smooth increments
                ease: "easeInOut"
              }}
              className="absolute w-40 h-40 rounded-full bg-mint-soft/90 border-2 border-primary-bright/40 flex items-center justify-center shadow-lg cursor-pointer"
              onClick={handleTogglePlay}
            >
              <div className="text-center font-display space-y-1">
                {isPlaying ? (
                  <>
                    <span className="text-3xl font-extrabold text-primary-teal leading-none">{timeLeft}</span>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-[#008f91]">seconds</p>
                  </>
                ) : (
                  <Play className="h-10 w-10 text-primary-teal mx-auto stroke-[2.5px]" />
                )}
              </div>
            </motion.div>

            {/* Little indicator describing action direction */}
            {isPlaying && (
              <span className="absolute bottom-2 text-xs font-mono font-bold text-primary-teal/70 tracking-widest uppercase">
                {phaseIndex === 0 ? "▲ Inhale" : phaseIndex === 2 ? "▼ Exhale" : "■ Hold"}
              </span>
            )}
          </div>

          <div className="text-center space-y-2 max-w-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={phaseIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-1.5"
              >
                <h4 className="text-lg font-bold font-display text-secondary-charcoal leading-snug">
                  {isPlaying ? currentPhase.text : "Start Soothing Session"}
                </h4>
                <p className="text-xs font-sans text-neutral-slate">
                  {isPlaying ? currentPhase.subText : "Tap the Play button below. Calm your senses, connect with baby."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 pt-6 border-t border-cyan-50/50 w-full justify-center">
            <button
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl font-sans text-sm font-bold shadow-md transition-all ${
                isPlaying 
                  ? "bg-neutral-slate hover:bg-black text-white" 
                  : "bg-primary-teal hover:bg-cyan-800 text-white"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4.5 w-4.5 shrink-0" />
                  <span>Pause Practice</span>
                </>
              ) : (
                <>
                  <Play className="h-4.5 w-4.5 shrink-0 fill-current" />
                  <span>Begin Mindful Cycle</span>
                </>
              )}
            </button>
            
            {isPlaying && (
              <button
                onClick={() => {
                  setPhaseIndex(0);
                  setTimeLeft(4);
                  setIsPlaying(false);
                }}
                className="p-3 border border-gray-200 hover:bg-gray-50 rounded-xl transition-all"
                title="Restart cycle"
              >
                <RefreshCw className="h-4.5 w-4.5 text-gray-500" />
              </button>
            )}
          </div>
        </div>

        {/* Right pane: Stats and Yogini checklist */}
        <div className="md:col-span-4 flex flex-col gap-6">
          {/* Practice stats tracking */}
          <div className="bg-white border border-cyan-100/40 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-neutral-slate uppercase tracking-wider font-sans">Sanctuary Routine Tracker</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#fbf9f8] rounded-xl p-3 border border-cyan-100/10 text-center space-y-1">
                <span className="text-2xl font-extrabold text-primary-teal font-display block leading-none">{streak}</span>
                <span className="text-[10px] font-semibold text-neutral-slate uppercase tracking-wider font-sans font-medium">Daily Streak</span>
              </div>
              <div className="bg-[#fbf9f8] rounded-xl p-3 border border-cyan-100/10 text-center space-y-1">
                <span className="text-2xl font-extrabold text-primary-teal font-display block leading-none">{totalMin}</span>
                <span className="text-[10px] font-semibold text-neutral-slate uppercase tracking-wider font-sans font-medium">Mins Practiced</span>
              </div>
            </div>

            <div className="p-3 bg-mint-soft/50 rounded-xl border border-cyan-100/30 flex items-start gap-2 text-[11px] text-[#006061] leading-relaxed">
              <Sparkles className="h-4 w-4 text-primary-bright shrink-0 mt-0.5" />
              <p>Your practice helps balance respiratory oxygen and decreases stress cortisols, supporting maternal blood flow.</p>
            </div>
          </div>

          {/* Tips checklist from Yogini Meenakshi */}
          <div className="bg-white border border-cyan-100/40 rounded-2xl p-5 shadow-sm space-y-4 flex-1">
            <h4 className="text-sm font-bold font-display text-secondary-charcoal">Womb & Well-being Tips</h4>
            
            <ul className="space-y-3 font-sans text-xs text-neutral-slate">
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 bg-primary-bright rounded-full shrink-0 mt-1.5" />
                <span>Practice in a quiet space with your palms rested on your lower abdomen to feel the baby's movement.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 bg-primary-bright rounded-full shrink-0 mt-1.5" />
                <span>Relax your shoulders completely during the "Exhale" phase. Make no rapid physical force.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 bg-primary-bright rounded-full shrink-0 mt-1.5" />
                <span>Sip natural warm water before starting. Focus your sight on a tranquil green spot.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 bg-primary-bright rounded-full shrink-0 mt-1.5" />
                <span>Practicing twice daily for just 5 minutes dramatically regulates heartbeat variations.</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=100" alt="Yogini Meenakshi" className="object-cover h-full w-full" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-secondary-charcoal leading-none">Yogini Meenakshi</p>
                  <p className="text-[9px] text-primary-teal uppercase tracking-wider font-semibold leading-none mt-1">Holistic Coach</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
