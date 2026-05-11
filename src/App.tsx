/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import nipplejs from 'nipplejs';
import { motion, AnimatePresence } from 'motion/react';
import { Monitor, Smartphone, Tv, MousePointer2, Play } from 'lucide-react';

const Chapter5Logo = () => (
  <div className="flex flex-col items-center gap-2">
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="relative group pointer-events-auto"
    >
      {/* Toy-like stylized logo */}
      <div className="relative uppercase font-black tracking-tighter leading-none text-center">
        <span className="block text-4xl md:text-6xl text-blue-500 drop-shadow-[0_4px_0_#1e3a8a] transform -rotate-1 translate-x-2">Poppy</span>
        <span className="block text-5xl md:text-7xl text-red-600 drop-shadow-[0_6px_0_#7f1d1d] transform rotate-1 -mt-2">Playtime</span>
        <div className="mt-4 flex items-center justify-center gap-4">
          <div className="h-px w-10 bg-zinc-800"></div>
          <span className="text-xl md:text-3xl text-white tracking-[0.4em] drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">CHAPTER 5</span>
          <div className="h-px w-10 bg-zinc-800"></div>
        </div>
      </div>
    </motion.div>
  </div>
);

  // Minecraft Logo Component (Small as requested)
const MinecraftLogo = () => (
  <motion.div 
    whileHover={{ scale: 1.05 }}
    className="flex flex-col items-center pointer-events-auto"
  >
    <div className="relative group cursor-pointer">
      {/* Minecraft-style blocky logo */}
      <div className="flex flex-col items-center">
        <div className="flex bg-[#3c3c3c] border-b-4 border-r-4 border-black border-t-2 border-l-2 border-zinc-500 px-3 py-1 items-center gap-2 shadow-2xl">
          <div className="w-5 h-5 bg-[#4e9a33] border-b-2 border-r-2 border-black border-t-2 border-l-2 border-[#76d654] relative shrink-0">
             <div className="absolute top-0.5 left-0.5 w-1 h-0.5 bg-white/40"></div>
          </div>
          <span className="text-[12px] font-bold text-white drop-shadow-[2px_2px_0_rgba(0,0,0,1)] uppercase tracking-tight" style={{ fontFamily: '"Press Start 2P", cursive' }}>
            Minecraft
          </span>
        </div>
        <div className="mt-1 bg-red-600 px-2 py-0.5 text-[7px] font-black tracking-widest text-white border border-black/40 skew-x-[-10deg]">
          CHAPTER 5 EDITION
        </div>
      </div>
      
      {/* Sparkle effect */}
      <motion.div 
        animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute -top-2 -right-2 w-4 h-4 text-yellow-400 rotate-45"
      >
        ✦
      </motion.div>
    </div>
  </motion.div>
);

export default function App() {
  const [gameState, setGameState] = useState<'intro' | 'video' | 'game' | 'lily' | 'gameover' | 'phase7'>('intro');
  const [phase7Step, setPhase7Step] = useState<'dialogue1' | 'eye' | 'coming_soon' | 'credits'>('dialogue1');
  const [phase, setPhase] = useState(0); // 0: Start, 1: Huggy, 2: Omni, 3: Chase
  const [lilySubPhase, setLilySubPhase] = useState<'encounter' | 'boss' | 'puzzle' | 'scan' | 'ultimate' | 'socket_place' | 'final_boss'>('encounter');
  const [lilyHits, setLilyHits] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [showObjective, setShowObjective] = useState(false);
  const [dotsActive, setDotsActive] = useState([false, false, false]);
  const [scanProgress, setScanProgress] = useState(0);
  const [isHandPlaced, setIsHandPlaced] = useState(false);
  const [showDeathVideo, setShowDeathVideo] = useState(false);
  const [showUltimateHand, setShowUltimateHand] = useState(false);
  const [isUltimateAttacking, setIsUltimateAttacking] = useState(false);
  const [distance, setDistance] = useState(10);
  const [msg, setMsg] = useState('জানালার দিকে ফ্ল্যাশলাইট মারো...');
  const [flashlightPos, setFlashlightPos] = useState({ x: 0, y: 0 });
  const [hands, setHands] = useState<{ [key: string]: boolean }>({ blue: false, green: false, purple: false, orange: false, red: false, omni: false });
  const [showOmni, setShowOmni] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLoadGame, setShowLoadGame] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [deviceType, setDeviceType] = useState<'pc' | 'phone' | 'tv'>('pc');
  const [lilyState, setLilyState] = useState<'hidden' | 'arriving' | 'attacking' | 'standing'>('hidden');
  const [combo, setCombo] = useState(0);
  const [isProtoDamaged, setIsProtoDamaged] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isActuallyPlaying, setIsActuallyPlaying] = useState(false);

  const joystickGameRef = useRef<HTMLDivElement>(null);
  const joystickLilyRef = useRef<HTMLDivElement>(null);
  const chaseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleFirstInteraction = () => {
      setHasInteracted(true);
      window.removeEventListener('mousedown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('mousedown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    
    // Detect device type roughly
    if ('ontouchstart' in window) {
      setDeviceType('phone');
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (gameState === 'game' || gameState === 'lily') {
        setFlashlightPos({ x: e.clientX, y: e.clientY });
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if ((gameState === 'game' || gameState === 'lily') && e.touches[0]) {
        setFlashlightPos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (chaseIntervalRef.current) clearInterval(chaseIntervalRef.current);
    };
  }, [gameState]);

  // Joystick setup for mobile (Game Phase)
  useEffect(() => {
    if (gameState === 'game' && phase === 3 && deviceType === 'phone' && joystickGameRef.current) {
      const manager = nipplejs.create({
        zone: joystickGameRef.current,
        mode: 'static',
        position: { left: '80px', bottom: '80px' },
        color: 'red',
      });

      manager.on('move', () => tapRun());

      return () => {
        manager.destroy();
      };
    }
  }, [gameState, deviceType, phase]);

  // Joystick setup for mobile (Lily Phase)
  useEffect(() => {
    if (gameState === 'lily' && deviceType === 'phone' && joystickLilyRef.current) {
      const manager = nipplejs.create({
        zone: joystickLilyRef.current,
        mode: 'static',
        position: { left: '80px', bottom: '80px' },
        color: 'orange',
      });

      manager.on('move', () => {
        handleLilyHit('blue');
      });

      return () => {
        manager.destroy();
      };
    }
  }, [gameState, deviceType]);

  const [videoMuted, setVideoMuted] = useState(true);
  const playerRef = useRef<any>(null);
  const Player = ReactPlayer as any;

  // Stably control video play state to avoid browser play/pause interruption errors
  const [playerReady, setPlayerReady] = useState(false);
  const [shouldBePlaying, setShouldBePlaying] = useState(false);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const isPlaybackRequested = hasInteracted && (gameState === 'intro' || gameState === 'video');
    setShouldBePlaying(isPlaybackRequested);
  }, [hasInteracted, gameState]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const applyPlayState = (play: boolean) => {
      // If we are already in the desired state, do nothing
      if (isActuallyPlaying === play) return;

      if (play && playerReady) {
        // Only trigger play if ready and interactive
        setIsActuallyPlaying(true);
      } else {
        // Small delay on pause to prevent rapid flickering
        setIsActuallyPlaying(false);
      }
    };

    if (shouldBePlaying && playerReady) {
       timeout = setTimeout(() => applyPlayState(true), 800);
    } else {
       timeout = setTimeout(() => applyPlayState(false), 200);
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [shouldBePlaying, playerReady, isActuallyPlaying]);

  // Use a stable reference to prevent ReferenceError in event listeners
  const startGameRef = useRef<() => void>(() => {});
  
  const startGame = () => {
    if (gameState !== 'intro') return;
    setVideoMuted(false);
    setGameState('video');
  };

  useEffect(() => {
    startGameRef.current = startGame;
  }, [videoMuted]);

  const handleVideoEnd = () => {
    setIsActuallyPlaying(false);
    setGameState('game');
  };

  const showHuggy = () => {
    if (phase !== 0) return;
    setPhase(0.5); // Intermediate animation
    setTimeout(() => {
      setMsg("হাগি উগি গ্লাস ভাঙার চেষ্টা করছে! Blue Hand ব্যবহার করো!");
      setPhase(1);
    }, 1500);
  };

  const useBlue = () => {
    if (gameState === 'lily') {
      handleLilyHit('blue');
      return;
    }
    if (phase === 0) {
      setMsg("জানালার দিকে তাকাও আগে!");
      return;
    }
    if (phase !== 1) return;
    setHands(prev => ({ ...prev, blue: true }));
    setTimeout(() => {
      setMsg("এবার Deep Red Omni Hand দিয়ে দরজা খোলো!");
      setShowOmni(true);
      setPhase(2);
    }, 800);
  };

  const useOmni = () => {
    if (gameState === 'lily') {
      handleLilyHit('red');
      return;
    }
    if (phase !== 2) return;
    setHands(prev => ({ ...prev, omni: true }));
    setMsg("গ্লাস ভেঙে গেছে! পালাও!");
    setTimeout(() => {
      setPhase(3);
      startChase();
    }, 1200);
  };

  const handleLilyHit = (color: string) => {
    setHands(prev => ({ ...prev, [color]: true }));
    
    // Play hit sound
    const sfx = document.getElementById('hit-sound') as HTMLAudioElement;
    if (sfx) {
      sfx.currentTime = 0;
      sfx.play().catch(() => {});
    }

    if (lilySubPhase === 'final_boss') {
      setBossHp(prev => {
        const next = prev - 5;
        if (next <= 0) {
          setTimeout(() => setShowDeathVideo(true), 1000);
          return 0;
        }
        return next;
      });
    } else if (lilySubPhase === 'ultimate') {
      ultimateAttack();
      return;
    } else if (lilySubPhase === 'encounter') {
      setLilyHits(prev => {
        const next = prev + 1;
        if (next === 4) {
          setMsg("প্রোটোটাইপ আসছে! পালাও!");
          setTimeout(() => {
            setLilySubPhase('boss');
            setMsg("প্রোটোটাইপকে ঘিরে ফেলো!");
            setCombo(0);
          }, 2000);
        }
        return next;
      });
    } else {
      setCombo(prev => {
        const next = prev + 1;
        if (next >= 5) {
          triggerLilyFight();
        }
        return next;
      });
    }

    setTimeout(() => setHands(prev => ({ ...prev, [color]: false })), 250);
  };

  const ultimateAttack = () => {
    setIsUltimateAttacking(true);
    setTimeout(() => {
      setIsUltimateAttacking(false);
      setLilySubPhase('socket_place');
      setShowUltimateHand(true);
      setMsg("প্রোটোটাইপের দরজার পাওয়ার দিতে আল্টিমেট হ্যান্ডটি ওই সকেটে রাখো!");
    }, 1500);
  };

  const toggleDot = (index: number) => {
    const newDots = [...dotsActive];
    newDots[index] = !newDots[index];
    setDotsActive(newDots);
    
    if (newDots.every(d => d === true)) {
      setTimeout(() => {
        setLilySubPhase('scan');
        setMsg("এবার স্ক্যানারে হাত রাখো!");
      }, 500);
    }
  };

  const startScanning = () => {
    if (scanProgress >= 100) return;
    setScanProgress(prev => {
      const next = prev + 25;
      if (next >= 100) {
        setTimeout(() => {
          setLilySubPhase('ultimate');
          setShowUltimateHand(true);
          setMsg("মিক্সড হ্যান্ড পাওয়ার আনলকড!");
        }, 800);
      }
      return next;
    });
  };

  const placeHand = () => {
    if (isHandPlaced) return;
    setIsHandPlaced(true);
    setMsg("ঠিক আছে! এবার দরজা খুলছে... জলদি প্রোটোটাইপের কাছে যাও!");
    
    setTimeout(() => {
      setLilySubPhase('final_boss');
      setShowObjective(true);
      setMsg("BOSS: THE PROTOTYPE");
      setTimeout(() => setShowObjective(false), 3000);
    }, 3000);
  };

  const startPhase7 = () => {
    setGameState('phase7');
    setPhase7Step('dialogue1');
    
    // Sequence timing as per user's HTML/JS logic
    setTimeout(() => {
      setPhase7Step('eye');
    }, 2000);

    setTimeout(() => {
      setPhase7Step('coming_soon');
    }, 5000);
    
    setTimeout(() => {
      setPhase7Step('credits');
    }, 8000);
  };
  const triggerLilyFight = () => {
    setMsg("লিলি লাভব্রেড সাহায্য করতে আসছে!");
    setLilyState('arriving');
    
    // Play lily sound
    const sfx = document.getElementById('lily-sound') as HTMLAudioElement;
    if (sfx) {
      sfx.currentTime = 0;
      sfx.play().catch(() => {});
    }

    setTimeout(() => {
      setLilyState('attacking');
      setIsProtoDamaged(true);
      
      setTimeout(() => {
        setMsg("লিলি প্রোটোটাইপকে দুর্বল করে দিয়েছে! এখন শেষ আঘাত করো!");
        setLilyState('standing');
        setIsProtoDamaged(false);
        setCombo(0);
      }, 1000);
    }, 1200);
  };

  const startChase = () => {
    chaseIntervalRef.current = setInterval(() => {
      setDistance(prev => {
        const next = prev - 0.8;
        if (next <= 0) {
          clearInterval(chaseIntervalRef.current!);
          triggerJumpscare();
          return 0;
        }
        return next;
      });
    }, 500);
  };

  const triggerJumpscare = () => {
    setIsJumping(true);
    setTimeout(() => {
      setIsJumping(false);
      setGameState('gameover');
    }, 2000);
  };

  const tapRun = () => {
    if (phase !== 3) return;
    setDistance(prev => {
      const next = prev + 2.5;
      if (next >= 35) {
        clearInterval(chaseIntervalRef.current!);
        setGameState('lily');
        setMsg("আমি কি তোমাদের সাথে খেলব?");
      }
      return next;
    });
  };

  // Comprehensive Control System (PC, TV, PHONE)
  useEffect(() => {
    const handleNavigation = (e: KeyboardEvent) => {
      // Key groupings for different actions
      const runKeys = ['Space', 'Enter', 'ArrowUp', 'KeyW', 'NumpadEnter'];
      
      // Smart detection for TV Remote buttons
      const isRemoteOk = e.key === 'Enter' || e.key === 'OK' || e.keyCode === 13;
      const isRemoteUp = e.key === 'ArrowUp' || e.keyCode === 38;
      const isRemoteBack = e.key === 'Backspace' || e.key === 'Escape' || e.keyCode === 461 || e.keyCode === 10009;

      if (gameState === 'intro') {
        if (runKeys.includes(e.code) || isRemoteOk) {
          if (startGameRef.current) startGameRef.current();
        }
      }

      if (gameState === 'video') {
        if (runKeys.includes(e.code) || isRemoteOk || isRemoteBack) handleVideoEnd();
      }

      if (gameState === 'game') {
        if (phase === 3 && (runKeys.includes(e.code) || isRemoteOk)) {
          tapRun();
        }
        
        // Grabpack hotkeys
        if (e.code === 'Digit1' || e.code === 'KeyQ') useBlue();
        if (e.code === 'Digit2' || e.code === 'KeyE') useOmni();
        
        // Interaction / Trigger
        if (phase === 0 && (e.code === 'Space' || isRemoteOk || isRemoteUp)) {
          showHuggy();
        }
      }

      if (gameState === 'lily') {
        const keyMap: { [key: string]: string } = {
          'Digit1': 'blue', 'KeyQ': 'blue',
          'Digit2': 'green', 'KeyW': 'green',
          'Digit3': 'purple', 'KeyE': 'purple',
          'Digit4': 'orange', 'KeyR': 'orange',
          'Digit5': 'red', 'KeyT': 'red'
        };
        if (keyMap[e.code]) handleLilyHit(keyMap[e.code]);
        if (runKeys.includes(e.code) || isRemoteOk) handleLilyHit('blue');
      }
      
    if (gameState === 'phase7') {
      if (runKeys.includes(e.code) || isRemoteOk) window.location.reload();
    }

      if (isRemoteBack) {
        if (showSettings) setShowSettings(false);
        if (showLoadGame) setShowLoadGame(false);
      }
    };

    window.addEventListener('keydown', handleNavigation);
    return () => window.removeEventListener('keydown', handleNavigation);
  }, [gameState, phase, showOmni, showSettings, showLoadGame]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-orbitron text-white">
      {/* Unified Persistent Video Player */}
      <div className={`fixed inset-0 transition-opacity duration-1000 overflow-hidden ${gameState === 'intro' ? 'opacity-100' : (gameState === 'video' ? 'opacity-100 z-[2000]' : 'opacity-0 -z-10')}`}>
        <div className={`absolute inset-0 transition-all duration-1000 ${gameState === 'intro' ? 'opacity-50 blur-sm scale-110 grayscale saturate-0' : 'opacity-100 blur-0 scale-100 grayscale-0 saturate-100'}`}>
          {gameState === 'video' ? (
            <iframe 
              width="100%" 
              height="100%" 
              src="https://www.youtube.com/embed/8jJ0yXaoBW0?autoplay=1&controls=0&rel=0&modestbranding=1" 
              title="Intro Video"
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              className="absolute inset-0 w-full h-full object-cover"
              onLoad={() => {
                // Auto transition after approximate video length if player doesn't trigger end
                setTimeout(handleVideoEnd, 50000); 
              }}
            ></iframe>
          ) : (
            <Player 
              ref={playerRef}
              url="https://youtu.be/8jJ0yXaoBW0"
              playing={isActuallyPlaying}
              muted={videoMuted}
              loop={true}
              width="100%"
              height="100%"
              style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }}
              playsinline
            />
          )}
        </div>
        
        {/* Cinematic Skip Button */}
        {gameState === 'video' && (
          <button 
            onClick={handleVideoEnd}
            className="absolute top-8 right-8 text-white bg-black/60 hover:bg-black/90 px-6 py-2 rounded-full text-xs font-bold backdrop-blur border border-white/20 z-[2001] transition-all cursor-pointer"
          >
            SKIP CUTSCENE
          </button>
        )}

        {/* Global Overlays */}
        {!hasInteracted && (
          <div className="absolute inset-0 z-[5000] flex items-center justify-center bg-black/60 backdrop-blur-md pointer-events-auto cursor-pointer" onClick={() => setHasInteracted(true)}>
             <motion.div 
               animate={{ scale: [1, 1.05, 1] }} 
               transition={{ repeat: Infinity, duration: 2 }}
               className="flex flex-col items-center gap-4 text-center"
             >
                <div className="w-20 h-20 rounded-full border-2 border-white flex items-center justify-center">
                   <Play size={40} className="ml-2" />
                </div>
                <p className="text-xl font-bold tracking-[0.2em]">TAP TO UNLOCK EXPERIENCE</p>
                <p className="text-xs text-zinc-400">Enable Audio & Video Control</p>
             </motion.div>
          </div>
        )}

        {gameState === 'intro' && (
          <>
            <div className="absolute inset-0 bg-black/30 z-10 pointer-events-none"></div>
            <div className="absolute inset-0 z-20 pointer-events-none" style={{ background: 'radial-gradient(circle at center, transparent 30%, #000 90%)' }}></div>
          </>
        )}
      </div>

      <AnimatePresence mode="wait">
        
        {/* Intro Screen */}
        {gameState === 'intro' && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-between p-12 text-white relative overflow-hidden font-sans z-[50]"
          >

            <div className="z-10 flex flex-col items-center w-full pt-4">
              <div className="mb-4">
                <MinecraftLogo />
              </div>
              
              <div className="mb-6">
                <Chapter5Logo />
              </div>
            </div>

            <div className="z-10 w-full flex flex-col items-center gap-10">
              <div className="w-full max-w-[500px] h-64 bg-zinc-900/80 rounded-2xl border border-zinc-800 p-1 overflow-hidden group hover:border-zinc-500 transition-colors shadow-2xl relative">
                <div className="w-full h-full bg-zinc-950 rounded-xl relative flex items-center justify-center group-hover:scale-[1.01] transition-transform overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10"></div>
                  
                  <div className="text-center z-20">
                    <button 
                      onClick={startGame}
                      className="px-10 py-5 bg-red-600 text-white font-black text-2xl rounded-xl cursor-pointer hover:bg-red-700 transition-colors shadow-[0_0_20px_rgba(255,0,0,0.5)] border-none mb-4 uppercase"
                      id="play-btn"
                    >
                      PLAY INTRO
                    </button>
                    <p className="text-xs font-bold tracking-[0.3em] text-zinc-400 uppercase">Start Chapter 5</p>
                    <p className="text-[10px] text-zinc-600 mt-1 uppercase font-mono">Build 5.0.0.12</p>
                  </div>
                </div>

                {/* Device Type Control Info Labels */}
                <div className="absolute top-4 left-4 z-20 text-[8px] font-mono tracking-tighter text-zinc-600 flex flex-col gap-1">
                  <div className={`flex items-center gap-1 ${deviceType === 'pc' ? 'text-blue-500/60' : ''}`}>
                    <Monitor size={10} /> PC: SPACE / ENTER
                  </div>
                  <div className={`flex items-center gap-1 ${deviceType === 'phone' ? 'text-blue-500/60' : ''}`}>
                    <Smartphone size={10} /> MOBILE: JOYSTICK
                  </div>
                  <div className={`flex items-center gap-1 ${deviceType === 'tv' ? 'text-blue-500/60' : ''}`}>
                    <Tv size={10} /> TV: REMOTE OK
                  </div>
                </div>
              </div>

              <div className="flex gap-6 items-center">
                <div 
                  onClick={() => setShowSettings(true)}
                  className="px-8 py-2 bg-zinc-900/50 border border-zinc-800 rounded text-[10px] tracking-[0.4em] text-zinc-500 hover:text-white hover:border-zinc-500 transition-all cursor-pointer"
                >
                  SETTINGS
                </div>
                <div 
                  onClick={() => setShowLoadGame(true)}
                  className="px-8 py-2 bg-zinc-900/50 border border-zinc-800 rounded text-[10px] tracking-[0.4em] text-zinc-500 hover:text-white hover:border-zinc-500 transition-all cursor-pointer"
                >
                  LOAD_GAME
                </div>
              </div>
            </div>

            {/* Modals */}
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                >
                  <div className="bg-zinc-900 border border-zinc-700 p-8 rounded-xl max-w-md w-full">
                    <h2 className="text-2xl font-bold mb-4 text-white">SETTINGS</h2>
                    <div className="space-y-4 text-zinc-400">
                      <div className="flex justify-between items-center">
                        <span>VOLUME</span>
                        <input type="range" className="accent-red-600" />
                      </div>
                      <div className="flex justify-between items-center">
                        <span>SENSITIVITY</span>
                        <input type="range" className="accent-red-600" />
                      </div>
                      <div className="flex justify-between items-center">
                        <span>DIFFICULTY</span>
                        <span className="text-red-500">NIGHTMARE</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setShowSettings(false)}
                      className="mt-8 w-full py-2 bg-white text-black font-bold rounded"
                    >
                      CLOSE
                    </button>
                  </div>
                </motion.div>
              )}

              {showLoadGame && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                >
                  <div className="bg-zinc-900 border border-zinc-700 p-8 rounded-xl max-w-md w-full">
                    <h2 className="text-2xl font-bold mb-4 text-white">LOAD GAME</h2>
                    <div className="space-y-2">
                      <div className="p-3 bg-zinc-800 rounded border border-zinc-700 opacity-50 cursor-not-allowed">
                        <p className="text-sm font-bold">SAVE_SLOT_01</p>
                        <p className="text-[10px] text-zinc-500">NO DATA FOUND</p>
                      </div>
                      <div className="p-3 bg-zinc-800 rounded border border-zinc-700 opacity-50 cursor-not-allowed">
                        <p className="text-sm font-bold">SAVE_SLOT_02</p>
                        <p className="text-[10px] text-zinc-500">NO DATA FOUND</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setShowLoadGame(false)}
                      className="mt-8 w-full py-2 bg-white text-black font-bold rounded"
                    >
                      CLOSE
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="z-10 w-full flex justify-between items-center opacity-30 text-[10px] font-mono tracking-widest uppercase">
              <div>SYS_BOOT: OK</div>
              <div>MOB_GAMES_ENTERTAINMENT</div>
            </div>
          </motion.div>
        )}

        {/* Cinematic Intro Video - Handled by unify player above */}
        {gameState === 'video' && (
          <div key="video-placeholder" className="absolute inset-0 bg-black"></div>
        )}

        {/* Main Game Interface */}
        {gameState === 'game' && (
          <motion.div 
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black z-10"
          >
            {/* Background Glow */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-40" style={{ background: 'radial-gradient(circle at center, transparent 0%, #000 70%)' }}></div>
            
            {/* Ambient Light Flickering and Global Atmosphere */}
            <motion.div 
              animate={{ opacity: [0.05, 0.25, 0.15, 0.35, 0.05] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
              className="absolute inset-0 bg-red-900/15 pointer-events-none z-0"
            />
            <motion.div 
              animate={{ opacity: [0.1, 0.4, 0.2, 0.5, 0.1] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="absolute inset-0 bg-blue-900/20 pointer-events-none z-0"
            />
            
            {/* Pulsing Light from "Generator" */}
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.2, 0.4, 0.2]
              }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none z-0"
            />
            
            {/* Volumetric Scan Light */}
            <motion.div 
              animate={{ 
                left: ['-100%', '200%'],
                opacity: [0, 0.6, 0]
              }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute top-0 bottom-0 w-[40%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent -skew-x-12 z-0"
            />

            {/* Flashlight Overlay */}
            {phase < 3 && (
              <div 
                className="fixed inset-0 pointer-events-none z-50"
                style={{
                  background: `radial-gradient(circle 120px at ${flashlightPos.x}px ${flashlightPos.y}px, transparent 10%, rgba(0,0,0,0.96) 80%)`
                }}
              />
            )}

            {/* Enhanced Dialogue Box */}
            <div className="fixed top-10 left-1/2 -translate-x-1/2 w-[90%] max-w-[800px] bg-black/80 border-2 border-blue-900/50 rounded-xl p-4 z-[100] flex items-center gap-4 backdrop-blur-md shadow-[0_0_20px_rgba(0,77,255,0.2)]">
              <div className="w-12 h-12 rounded-full border-2 border-pink-400 flex items-center justify-center text-pink-400 font-bold text-[10px] uppercase shrink-0">Pop</div>
              <div className="flex-1 text-left">
                <p className="text-blue-400 text-[10px] uppercase tracking-widest font-bold mb-1">Incoming Transmission</p>
                <p className="text-white text-lg font-medium tracking-tight font-hind">
                  {msg}
                </p>
              </div>
              <div className="px-3 py-1 bg-red-900/30 text-red-500 text-[10px] rounded border border-red-900/50 animate-pulse font-bold">DANGER</div>
            </div>

            {/* Window Area */}
            {phase < 3 && (
              <div 
                className="absolute inset-0 flex items-center justify-center z-10"
                onClick={showHuggy}
              >
                <div className="relative group cursor-crosshair">
                  <div className="w-64 h-64 md:w-80 md:h-80 border-[16px] border-zinc-900 rounded-full overflow-hidden relative bg-[#050505] shadow-2xl">
                    <div className="absolute inset-0 bg-blue-900/10 mix-blend-overlay z-10"></div>
                    <motion.div 
                      className="absolute w-full z-0"
                      animate={{ bottom: phase >= 0.5 ? '0%' : '-100%' }}
                      transition={{ duration: 1.8, ease: 'easeOut' }}
                    >
                      <svg viewBox="0 0 100 100" className="opacity-80">
                        <circle cx="50" cy="45" r="40" fill="#001a4d"/>
                        <circle cx="35" cy="35" r="6" fill="white"/><circle cx="65" cy="35" r="6" fill="white"/>
                        <circle cx="35" cy="35" r="3" fill="black"/><circle cx="65" cy="35" r="3" fill="black"/>
                        <path d="M20 70 Q50 95 80 70" stroke="#8b0000" strokeWidth="4" fill="none"/>
                      </svg>
                    </motion.div>
                    <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.9)] z-20"></div>
                  </div>
                  
                  {/* Emergency Lights around window */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 flex gap-1 z-30">
                    <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-red-600 rounded-full shadow-[0_0_5px_red]" />
                    <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-red-600 rounded-full shadow-[0_0_5px_red]" />
                  </div>

                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-zinc-900 border border-zinc-700 rounded-full flex items-center justify-center text-[10px] text-zinc-500 font-mono">CAM 05</div>
                </div>
              </div>
            )}

            {/* Modules (Hands) - Handled globally now */}
            
            <div className="fixed bottom-4 left-8 text-[9px] text-zinc-700 font-mono z-20">SYS_VER: 5.0.0.12 // ENHANCED_HORROR_ENGINE</div>
            <div className="fixed bottom-4 right-8 text-[9px] text-zinc-700 font-mono tracking-widest z-20 uppercase">Mob Games Ent.</div>

            {/* Chase Scene */}
            {phase === 3 && (
              <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-40">
                <motion.div 
                  className="w-48"
                  style={{ scale: 1 + (10 - distance) * 0.35 }}
                >
                  <svg viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="#00008b"/>
                    <circle cx="35" cy="40" r="7" fill="red"/><circle cx="65" cy="40" r="7" fill="red"/>
                    <path d="M25 70 Q50 95 75 70" stroke="white" strokeWidth="5" fill="none"/>
                  </svg>
                </motion.div>

                <div className="mt-20 flex flex-col items-center gap-6">
                  <div className="text-xl">দূরত্ব: <span className="text-red-500 font-bold">{Math.max(0, Math.floor(distance))}m</span></div>
                  
                  {deviceType === 'pc' && (
                    <button 
                      onMouseDown={tapRun}
                      className="px-10 py-6 bg-red-600 border-b-8 border-red-950 font-black text-2xl animate-pulse active:border-b-2 active:translate-y-1 rounded-full whitespace-nowrap"
                    >
                      PRESS SPACE TO RUN!
                    </button>
                  )}

                  {deviceType === 'phone' && (
                    <div className="relative group">
                       <div ref={joystickGameRef} className="w-48 h-48 bg-white/5 rounded-full border-2 border-white/10 backdrop-blur-sm relative z-50 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full border border-white/20 animate-ping"></div>
                       </div>
                       <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] text-zinc-500 whitespace-nowrap uppercase tracking-widest font-bold">Use Joystick to Run</p>
                    </div>
                  )}

                  {deviceType === 'tv' && (
                    <button 
                      onClick={tapRun}
                      className="p-12 bg-red-600 rounded-full shadow-[0_0_40px_red] text-3xl font-black"
                    >
                      OK!
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Phase 2 Lily Lovebread */}
        {gameState === 'lily' && (
          <motion.div 
            key="lily"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#050505] z-10 flex flex-col items-center justify-center overflow-hidden"
          >
             <div className="absolute inset-0 z-0 bg-zinc-900 opacity-20" style={{ backgroundSize: '40px 40px', backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)' }}></div>
             
             {/* Flashlight Overlay for Lily Phase */}
             <div 
                className="fixed inset-0 pointer-events-none z-50 transition-all duration-300"
                style={{
                  background: `radial-gradient(circle 300px at ${flashlightPos.x}px ${flashlightPos.y}px, transparent 10%, rgba(0,0,0,0.9) 70%)`
                }}
              />

             {/* Lily Character (Ally / Encounter) */}
             <motion.div 
               className="absolute z-60"
               initial={{ left: '-200px', top: '30%' }}
               animate={{ 
                 left: gameState === 'lily' ? 
                   (lilySubPhase === 'encounter' ? '50%' : 
                    (lilySubPhase === 'boss' ? (lilyState === 'attacking' ? '45%' : '15%') : '15%')) 
                   : '-200px',
                 x: lilySubPhase === 'encounter' ? '-50%' : '0%',
                 scale: lilySubPhase === 'encounter' && lilyHits >= 4 ? 1.2 : (lilyState === 'attacking' ? 1.8 : 1),
                 rotate: lilyState === 'attacking' ? 360 : 0
               }}
               transition={{ type: 'spring', damping: 15 }}
             >
                <div className="relative w-40 h-48 flex flex-col items-center">
                  {/* Hair */}
                  <div className="w-24 h-15 bg-[#00bfff] rounded-t-full shadow-[0_0_20px_rgba(0,191,255,0.6)] border-2 border-blue-400 relative z-0" />
                  
                  {/* Face */}
                  <div className="w-24 h-24 bg-[#ffcc99] rounded-full border-2 border-[#5d2e0a] -mt-2 relative z-10 flex justify-center pt-8">
                    <div className="flex gap-6">
                      <div className="w-5 h-5 bg-black rounded-full" />
                      <div className="w-5 h-5 bg-black rounded-full" />
                    </div>
                  </div>
                  
                  {/* Dress */}
                  <div className="w-28 h-20 bg-[#8a2be2] rounded-t-[30px] border-x-4 border-t-4 border-purple-900 shadow-xl" />
                </div>
             </motion.div>

             {/* Prototype 1006 Boss Fight */}
             {lilySubPhase === 'boss' && (
               <motion.div 
                 animate={{ 
                   x: isProtoDamaged ? [0, 50, 0] : 0,
                   rotate: isProtoDamaged ? [0, 20, 0] : 0,
                   filter: isProtoDamaged ? 'brightness(3) saturate(2)' : 'brightness(1) saturate(1)' 
                 }}
                 className="relative z-50 mb-20"
               >
                  <div className="w-48 h-48 md:w-64 md:h-64 relative group">
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_rgba(255,0,0,0.3)]">
                      <path d="M50 10 L80 50 L50 90 L20 50 Z" fill="#111" stroke="#ff0000" strokeWidth="2" />
                      <motion.circle 
                        cx="50" cy="40" r="5" fill="#ff0000"
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ repeat: Infinity, duration: 0.3 }}
                      />
                      <path d="M40 50 L60 50 M50 40 L50 60" stroke="#ff0000" strokeWidth="0.5" className="opacity-40" />
                    </svg>
                  </div>
               </motion.div>
             )}

             {/* Dialog Box */}
             <div className="fixed top-15 left-1/2 -translate-x-1/2 w-[85%] bg-black/80 border-2 border-[#00bfff]/50 rounded-2xl p-4 z-[100] text-center backdrop-blur shadow-[0_0_40px_rgba(0,191,255,0.1)]">
                <p className={`text-[10px] font-black tracking-widest mb-1 uppercase ${lilySubPhase === 'boss' ? 'text-pink-400' : 'text-[#00bfff]'}`}>
                  {lilySubPhase === 'boss' ? 'POPPY' : 'LILY LOVEBREAD'}
                </p>
                <div className="text-white text-xl md:text-2xl font-hind font-semibold">
                  {lilySubPhase === 'encounter' ? (lilyHits >= 4 ? "প্রোটোটাইপ আসছে! পালাও!" : "আমি কি তোমাদের সাথে খেলব?") : 
                    (lilyState === 'standing' ? "লিলি প্রোটোটাইপকে দুর্বল করে দিয়েছে! এখন শেষ আঘাত করো!" : (combo >= 5 ? "লিলি লাভব্রেড সাহায্য করতে আসছে!" : "প্রোটোটাইপকে ঘিরে ফেলো!"))}
                </div>
             </div>

             {/* Boss HUD (Phase 6) */}
             {lilySubPhase === 'final_boss' && (
               <div className="fixed top-24 left-10 z-[200] border-2 border-red-600/50 p-3 bg-black/80 rounded-xl backdrop-blur-md shadow-2xl">
                  <div className="text-red-500 font-black text-[10px] tracking-widest uppercase mb-1">Boss: The Prototype</div>
                  <div className="w-40 h-3 bg-zinc-800 rounded-full overflow-hidden border border-white/10">
                     <motion.div 
                       initial={{ width: '100%' }}
                       animate={{ width: `${bossHp}%` }}
                       className="h-full bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_10px_#ef4444]"
                     />
                  </div>
               </div>
             )}

             {/* New Objective Overlay */}
             <AnimatePresence>
               {showObjective && (
                 <motion.div 
                   initial={{ scaleX: 0, opacity: 0 }}
                   animate={{ scaleX: 1, opacity: 1 }}
                   exit={{ scaleX: 0, opacity: 0 }}
                   className="fixed top-1/2 left-0 right-0 -translate-y-1/2 z-[2000] bg-red-600 border-y-4 border-white py-8 text-center"
                 >
                    <h2 className="text-white text-4xl md:text-6xl font-black italic tracking-tighter">NEW OBJECTIVE</h2>
                    <p className="text-white/80 font-bold uppercase tracking-widest mt-2">Kill The Prototype</p>
                 </motion.div>
               )}
             </AnimatePresence>

             {/* Phase 4 & 5 Puzzle Screen */}
             {(lilySubPhase === 'puzzle') && (
                <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-sm">
                   <motion.div 
                     initial={{ scale: 0.8, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     className="w-72 bg-[#111] border-4 border-purple-600 p-6 rounded-2xl text-center shadow-[0_0_50px_rgba(147,51,234,0.3)]"
                   >
                      <div className="text-white font-hind font-bold mb-4 uppercase tracking-wider">
                        সার্কিট কানেক্ট করো
                      </div>
                      <div className="flex justify-around mb-6">
                        {dotsActive.map((active, i) => (
                           <div 
                             key={i} 
                             onClick={(e) => { e.stopPropagation(); toggleDot(i); }}
                             className={`w-12 h-12 rounded-full cursor-pointer border-2 border-zinc-700 transition-all duration-300 ${active ? 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.8)] border-orange-300' : 'bg-zinc-800'}`}
                           ></div>
                        ))}
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono">
                        সবগুলো ডট ক্লিক করে জ্বালাও
                      </div>
                   </motion.div>
                </div>
             )}

             {/* Phase 4 & 5 Scanner Zone */}
             {(lilySubPhase === 'scan') && (
                <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/40 backdrop-blur-md">
                   <motion.div 
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     onClick={startScanning}
                     className={`w-56 h-72 border-4 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center bg-black/80 cursor-pointer group pointer-events-auto border-zinc-700`}
                   >
                      <motion.div 
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                        className="absolute left-0 right-0 h-1 bg-[#00ff00] shadow-[0_0_15px_#00ff00] z-10" 
                      />
                      <div className="text-[#00ff00] drop-shadow-[0_0_10px_rgba(0,255,0,0.5)]">
                         <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M12 2C10.9 2 10 2.9 10 4v7.1L8.4 10.5c-.4-.4-1-.4-1.4 0-.4.4-.4 1 0 1.4l3.3 3.3c.5.5 1.2.8 1.9.8h3.8c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-.3c0-1.1-.9-2-2-2h-1.4z"/>
                         </svg>
                      </div>
                      <div className="mt-6 text-[#00ff00] font-black tracking-widest text-sm text-center px-4">
                        {scanProgress >= 100 ? "SUCCESS" : `SCANNING: ${scanProgress}%`}
                      </div>
                      {scanProgress < 100 && <div className="mt-2 text-[10px] text-zinc-500 animate-pulse uppercase">Tap to Scan</div>}
                   </motion.div>
                </div>
             )}

             {/* Socket (Phase 5) */}
             {lilySubPhase === 'socket_place' && (
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-4 border-dashed border-[#ff00ff] rounded-2xl flex items-center justify-center z-[300] bg-[#ff00ff]/5 shadow-[inset_0_0_20px_rgba(255,0,255,0.2)]">
                   <span className="text-[10px] text-[#ff00ff] font-black tracking-widest">PLACE HAND HERE</span>
                </div>
             )}

             {/* Ultimate Mixed Hand / Sacrifice Hand */}
             <AnimatePresence>
                {showUltimateHand && (
                   <motion.div 
                     initial={{ bottom: -300, x: '-50%' }}
                     animate={{ 
                       bottom: isUltimateAttacking ? 800 : (isHandPlaced ? '45%' : 40),
                       scale: isUltimateAttacking ? 1.4 : (isHandPlaced ? 0.8 : 1),
                       rotate: isUltimateAttacking ? [0, -10, 10, 0] : 0,
                       opacity: isUltimateAttacking ? [1, 1, 0] : 1,
                       y: isHandPlaced ? '-50%' : '0%'
                     }}
                     onClick={() => { if (lilySubPhase === 'socket_place') placeHand(); }}
                     transition={{ duration: isUltimateAttacking ? 0.8 : 1, type: isHandPlaced ? 'spring' : 'tween' }}
                     className={`fixed left-1/2 -translate-x-1/2 w-32 h-56 rounded-2xl border-4 border-white shadow-[0_0_40px_rgba(255,255,255,0.4)] z-[400] overflow-hidden shadow-2xl cursor-pointer pointer-events-auto ${isHandPlaced ? 'shadow-[0_0_60px_#ff00ff] border-[#ff00ff]' : ''}`}
                     style={{ 
                       background: 'linear-gradient(45deg, #ff0000, #ff8c00, #ffff00, #004dff, #c0c0c0, #800080)',
                       backgroundSize: '200% 200%',
                     }}
                   >
                     <div className="absolute inset-0 bg-white/10 flex items-center justify-center">
                        <div className="w-16 h-16 border-4 border-white/40 rounded-full animate-spin [animation-duration:3s]"></div>
                     </div>
                   </motion.div>
                )}
             </AnimatePresence>

             {/* Death Video Overlay */}
             {showDeathVideo && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="fixed inset-0 z-[5000] bg-black flex flex-col items-center justify-center p-4"
                >
                   <h2 className="text-3xl text-red-600 font-black mb-8 animate-pulse tracking-tighter uppercase">Prototype-er Mrityu!</h2>
                   <div className="w-full max-w-4xl aspect-video rounded-3xl overflow-hidden border-4 border-red-900 shadow-[0_0_50px_rgba(220,38,38,0.5)]">
                     <iframe 
                        width="100%" 
                        height="100%" 
                        src="https://www.youtube.com/embed/VoYfFva745o?autoplay=1" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                      ></iframe>
                   </div>
                   <button 
                     onClick={() => {
                       setIsActuallyPlaying(false);
                       startPhase7();
                     }}
                     className="mt-10 px-10 py-4 bg-white text-black font-black rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all text-xl uppercase"
                   >
                     Abar Khelo
                   </button>
                </motion.div>
             )}

             {(lilySubPhase === 'ultimate' || lilySubPhase === 'final_boss') && (
                <button 
                  onClick={() => lilySubPhase === 'final_boss' ? handleLilyHit('red') : ultimateAttack()}
                  className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[1001] px-12 py-5 bg-gradient-to-r from-orange-500 to-purple-600 text-white font-black rounded-xl shadow-2xl hover:scale-105 active:scale-95 transition-all text-xl tracking-tighter cursor-pointer border-2 border-white/20"
                >
                  {lilySubPhase === 'final_boss' ? 'HIT PROTOTYPE' : 'ULTIMATE ATTACK'}
                </button>
             )}

             {/* Hands Controls */}
             <div className="fixed bottom-0 left-0 w-full h-64 pointer-events-none z-[100]">
                {(lilySubPhase === 'encounter' || lilySubPhase === 'boss' || lilySubPhase === 'final_boss') && (lilySubPhase === 'encounter' ? ['blue', 'red'] : ['blue', 'green', 'purple', 'orange', 'red']).map((color, idx) => (
                  <motion.div
                    key={color}
                    animate={{ bottom: (hands[color] && gameState === 'lily') ? '300px' : '-50px' }}
                    className="absolute w-16 h-32 border-2 border-white/20 rounded-xl"
                    style={{ 
                      left: lilySubPhase === 'encounter' ? (color === 'blue' ? '5%' : '85%') : `${5 + idx * 20}%`,
                      backgroundColor: color === 'blue' ? '#004dff' : 
                                       color === 'green' ? '#00b300' :
                                       color === 'purple' ? '#800080' :
                                       color === 'orange' ? '#ff8c00' : '#ff0000'
                    }}
                  />
                ))}
             </div>

             <div className="fixed bottom-10 left-0 w-full flex gap-1 px-2 z-[200]">
                {deviceType === 'phone' && (lilySubPhase === 'encounter' || lilySubPhase === 'boss' || lilySubPhase === 'final_boss') && (
                  <div className="absolute -top-32 left-10 pointer-events-auto">
                    <div ref={joystickLilyRef} className="w-40 h-40 bg-white/5 rounded-full border border-white/10" />
                  </div>
                )}
                {(lilySubPhase === 'encounter' || lilySubPhase === 'boss' || lilySubPhase === 'final_boss') && (lilySubPhase === 'encounter' ? ['blue', 'red'] : ['blue', 'green', 'purple', 'orange', 'red']).map(color => (
                  <button 
                    key={color}
                    onClick={() => handleLilyHit(color)}
                    className="flex-1 py-5 text-[8px] font-black rounded-lg border-b-4 border-black/40 text-white shadow-xl active:translate-y-1 transition-all uppercase cursor-pointer"
                    style={{ 
                      backgroundColor: color === 'blue' ? '#004dff' : 
                                       color === 'green' ? '#00b300' :
                                       color === 'purple' ? '#800080' :
                                       color === 'orange' ? '#ff8c00' : '#ff0000'
                    }}
                  >
                    {color}
                  </button>
                ))}
             </div>

             {/* Audio Elements */}
             <audio id="hit-sound" src="https://www.soundjay.com/mechanical/mechanical-clunk-1.mp3" preload="auto"></audio>
             <audio id="lily-sound" src="https://www.soundjay.com/human/creatures/creature-roar-01.mp3" preload="auto"></audio>

             {/* Victory Trigger */}
             {lilyState === 'standing' && (
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => {
                    setLilySubPhase('puzzle');
                    setMsg("LILY: তিনটি বাটনই কমলা করো!");
                  }}
                  className="fixed bottom-24 left-1/2 -translate-x-1/2 px-10 py-4 bg-red-600 text-white font-black rounded-full shadow-[0_0_30px_rgba(220,38,38,0.5)] z-[1001] animate-bounce cursor-pointer border-2 border-white/20"
                >
                  FINISH HIM!
                </motion.button>
             )}
          </motion.div>
        )}

        {/* Jumpscare Layer */}
        {isJumping && (
          <div className={`absolute inset-0 z-[1000] flex items-center justify-center bg-black ${isJumping ? 'shake-animation' : ''}`}>
             <svg className="w-full max-w-2xl filter brightness-150" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="50" fill="#00008b"/>
              <circle cx="30" cy="40" r="12" fill="white"/><circle cx="70" cy="40" r="12" fill="white"/>
              <circle cx="30" cy="40" r="6" fill="red"/><circle cx="70" cy="40" r="6" fill="red"/>
              <path d="M10 70 Q50 110 90 70" stroke="red" strokeWidth="8" fill="none"/>
            </svg>
            <div className="absolute inset-0 animate-pulse bg-red-600/30 mix-blend-overlay"></div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameState === 'gameover' && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black flex flex-col items-center justify-center"
          >
            <h1 className="text-6xl text-red-600 font-black mb-4">YOU DIED</h1>
            <p className="text-gray-400 mb-8 uppercase tracking-[0.5em]">Huggy Wuggy caught you</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 border border-white hover:bg-white hover:text-black transition-colors rounded"
            >
              TRY AGAIN
            </button>
          </motion.div>
        )}

        {/* Phase 7 Ending Sequence */}
        {gameState === 'phase7' && (
          <motion.div 
            key="phase7"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black z-[10000] flex items-center justify-center overflow-hidden"
          >
            {/* Dialogue Box */}
            <div className="fixed top-[10px] w-[94%] left-[3%] bg-[rgba(0,0,0,0.9)] border-2 border-[#004dff] p-3 rounded-[10px] text-center z-[9999]" id="dialogue-box">
              <span className="text-pink-400 font-black mr-2">POPPY:</span> 
              <span className="font-hind text-white font-semibold">
                {phase7Step === 'dialogue1' && "তুমি পেরেছো! আমরা কন্ট্রোল রুমে পৌঁছে গেছি।"}
                {phase7Step === 'eye' && "কিন্তু ওটা কি? মনিটরে কে আমাদের দেখছে?"}
                {phase7Step === 'coming_soon' && "চলবে... (Coming Soon)"}
                {phase7Step === 'credits' && "CHAPTER 5 COMPLETED"}
              </span>
            </div>

            {/* Control Room / Monitor */}
            {(phase7Step === 'dialogue1' || phase7Step === 'eye' || phase7Step === 'coming_soon') && (
              <div className="flex items-center justify-center w-full h-full bg-gradient-to-b from-[#1a1a1a] to-black" id="control-room">
                <div className="w-[280px] h-[220px] border-[15px] border-[#333] bg-black rounded-[10px] relative shadow-[0_0_30px_#004dff] flex items-center justify-center monitor-frame">
                  {(phase7Step === 'eye' || phase7Step === 'coming_soon') && (
                    <motion.svg 
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full h-full drop-shadow-[0_0_10px_cyan]" 
                      viewBox="0 0 100 100"
                      id="mysterious-eye"
                    >
                      <path d="M10 50 Q50 10 90 50 Q50 90 10 50" fill="none" stroke="cyan" strokeWidth="2"/>
                      <circle cx="50" cy="50" r="15" fill="cyan"/>
                      <circle cx="50" cy="50" r="5" fill="black"/>
                    </motion.svg>
                  )}
                </div>
              </div>
            )}

            {/* Credit Screen */}
            {phase7Step === 'credits' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[10000]"
                id="credit-screen"
              >
                <div className="text-[30px] text-[#ff0000] mb-5 font-black drop-shadow-[0_0_15px_red] title-text">CHAPTER 5 COMPLETED</div>
                <div className="font-hind text-[#888] font-bold">খেলার জন্য ধন্যবাদ, নাসরিন আক্তার!</div>
                <button 
                  onClick={() => window.location.reload()} 
                  className="mt-10 px-[30px] py-[15px] bg-[#222] text-white border border-white hover:bg-white hover:text-black transition-all font-bold tracking-widest"
                >
                  REPLAY
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

      </AnimatePresence>

      {/* Persistent Grabpack Controls (Available in Game phase) */}
      {(gameState === 'game') && (
        <div className="fixed bottom-10 left-0 right-0 flex justify-between px-6 md:px-20 items-end z-[999] pointer-events-none">
          <div className="flex flex-col items-start gap-3 pointer-events-none">
            <div className="text-[10px] text-blue-500 font-bold tracking-[0.2em] uppercase opacity-70 ml-2">GrabPack Blue</div>
            <motion.button 
              animate={{ 
                y: hands.blue ? -260 : 0, 
                opacity: (phase >= 1) ? 1 : 0.4 
              }}
              onClick={(e) => { e.stopPropagation(); useBlue(); }}
              className="w-28 h-44 md:w-36 md:h-52 bg-gradient-to-t from-blue-900 to-blue-600 rounded-2xl border-4 border-white/20 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(0,77,255,0.3)] pointer-events-auto cursor-pointer group"
            >
              <div className="w-12 h-16 border-4 border-white/30 rounded-lg group-hover:border-white/60 transition-colors" />
              <div className="mt-4 text-[10px] font-black italic tracking-tighter">GRAB</div>
            </motion.button>
          </div>
          <div className="flex flex-col items-end gap-3 pointer-events-none">
            <div className="text-[10px] text-red-600 font-bold tracking-[0.2em] uppercase text-right mr-2">GrabPack Red</div>
            <motion.button 
              animate={{ 
                y: hands.omni ? -260 : 0, 
                opacity: (showOmni) ? 1 : 0.4 
              }}
              onClick={(e) => { e.stopPropagation(); useOmni(); }}
              className="w-28 h-44 md:w-36 md:h-52 bg-gradient-to-t from-red-900 to-red-600 rounded-2xl border-4 border-white/20 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(255,0,0,0.3)] pointer-events-auto cursor-pointer group"
            >
              <div className="w-12 h-16 border-4 border-white/30 rounded-lg group-hover:border-white/60 transition-colors" />
              <div className="mt-4 text-[10px] font-black italic tracking-tighter">GRAB</div>
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
