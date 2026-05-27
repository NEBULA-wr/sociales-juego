import React, { useState, useEffect } from 'react';
import { UserState, QuizQuestion, LeaderboardEntry, ChatMessage, LocationId } from './types';
import { QUESTIONS_POOL } from './data/questions';
import { playSound, getMuteState } from './components/AudioEngine';
import fondoBg from './assets/images/fondo.png';
import { TabScreens } from './components/TabScreens';
import { LocationExplorers } from './components/LocationExplorers';
import { AdventureModal } from './components/AdventureModal';
import { TiendaModal } from './components/TiendaModal';
import { AjustesModal } from './components/AjustesModal';
import { PuzzleGame } from './components/PuzzleGame';
import { WordGuessGame } from './components/WordGuessGame';
import { MemoryGame } from './components/MemoryGame';
import adventureBg from './assets/images/dr_adventure_bg_1779859329492.png';
import { 
  Trophy, Coins, Gem, Settings, Users, Shield, 
  MapPin, Clock, Award, Check, MessageSquare, 
  ChevronRight, Volume2, VolumeX, RefreshCw, Star, 
  BookOpen, Compass, Sparkles, Send
} from 'lucide-react';

export default function App() {
  // --- Persistent State Load ---
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('dr_history_game_state_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fallback for newer states safety
        if (parsed && parsed.name) {
          return {
            coffeeCount: 3,
            hasAmuletoLuperon: false,
            unlockedHeroes: parsed.unlockedHeroes || ['duarte', 'sanchez', 'mella'],
            ...parsed
          };
        }
      } catch (e) {
        console.error('Failed parsing saved state, initializing default.', e);
      }
    }
    return {
      name: "EstudianteTop",
      level: 12,
      xp: 850,
      maxXp: 1200,
      coins: 2450,
      gems: 180,
      unlockedSkins: [],
      activeSkin: '',
      unlockedHeroes: ['duarte', 'sanchez', 'mella'],
      avatarUrl: '👦',
      knowledge: {
        history: 75,
        geography: 60,
        civics: 70,
        economy: 50,
        culture: 65,
      },
      dailyMissions: {
        visits: { current: 2, total: 3, checked: false },
        challenges: { current: 3, total: 5, checked: false },
        events: { current: 0, total: 1, checked: false },
      },
      achievements: [
        { id: 'a1', title: 'Primer Paso Trinitario', description: 'Contesta tu primera trivia rápida correctamente.', icon: '📜', unlocked: false, reward: '+50 XP, +30 monedas' },
        { id: 'a2', title: 'Héroe del Ozama', description: 'Repele a los piratas corsarios de la Fortaleza Ozama en el simulador naval.', icon: '⚔️', unlocked: false, reward: '+100 XP, +100 monedas' },
        { id: 'a3', title: 'Presidente del Congreso', description: 'Completa la simulación legislativa manteniendo felices a todos.', icon: '⚖️', unlocked: false, reward: '+150 XP, +150 monedas' },
        { id: 'a4', title: 'Soberano de Quisqueya', description: 'Sube al primer lugar absoluto en la tabla del Ranking Semanal.', icon: '💎', unlocked: false, reward: '+200 XP, +30 de oro' },
        { id: 'a5', title: 'Aspecto Distinguido', description: 'Compra y viste una gorra o mochila patria en el mercadito.', icon: '🧢', unlocked: false, reward: '+50 XP, +50 monedas' }
      ],
      coffeeCount: 3,
      hasAmuletoLuperon: false
    };
  });

  // --- Map and Navigation Overlays State ---
  const [activeTab, setActiveTab] = useState<'misiones' | 'aprender' | 'desafios' | 'logros' | null>(null);
  const [activeLocation, setActiveLocation] = useState<LocationId | null>(null);
  const [adventureActive, setAdventureActive] = useState(false);
  const [shopActive, setShopActive] = useState(false);
  const [settingsActive, setSettingsActive] = useState(false);
  const [puzzleActive, setPuzzleActive] = useState(false);
  const [wordGuessActive, setWordGuessActive] = useState(false);
  const [memoryActive, setMemoryActive] = useState(false);

  // Sound Muted status linked to synthesizers
  const [soundMuted, setSoundMuted] = useState(getMuteState());

  // --- DRAG AND ORDER (RETO PRÁCTICO) State ---
  // Founders: Duarte (1813), Mella (1816), Sánchez (1817)
  const initialFounders = [
    { id: 'sanchez', name: 'Sánchez', birth: 1817, desc: 'Francisco del Rosario Sánchez, izó la bandera.', imageUrl: 'https://i.pinimg.com/736x/3c/54/6f/3c546ffa217d5dda4de001221f133b57.jpg' },
    { id: 'duarte', name: 'Duarte', birth: 1813, desc: 'Juan Pablo Duarte, el gran ideólogo.', imageUrl: 'https://i.pinimg.com/736x/8e/09/0e/8e090e43fbe73f6d4d93e5c9e817ca3c.jpg' },
    { id: 'mella', name: 'Mella', birth: 1816, desc: 'Ramón Matías Mella, disparó el trabucazo.', imageUrl: 'https://i.pinimg.com/736x/8c/4f/52/8c4f52e93cb7dd25519b754f81985e08.jpg' }
  ];
  const [foundersOrder, setFoundersOrder] = useState(initialFounders);
  const [foundersSolved, setFoundersSolved] = useState(false);

  // --- QUICK CHALLENGE (DESAFÍO RÁPIDO) State ---
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [shuffledQuizzes, setShuffledQuizzes] = useState<QuizQuestion[]>(QUESTIONS_POOL);

  // --- LEADERBOARD State ---
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([
    { rank: 1, name: 'Maria21', xp: 3250, avatarColor: 'from-amber-400 to-amber-600' },
    { rank: 2, name: 'CarlosRD', xp: 2980, avatarColor: 'from-blue-400 to-indigo-550' },
    { rank: 3, name: 'EstudianteTop', xp: 2450, avatarColor: 'from-red-400 to-red-600', isCurrentUser: true },
    { rank: 4, name: 'AprendiendoRD', xp: 2150, avatarColor: 'from-emerald-400 to-emerald-600' },
    { rank: 5, name: 'HistoriaViva', xp: 1870, avatarColor: 'from-purple-400 to-purple-600' }
  ]);

  // --- CHAT SIMULATOR State ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 'm1', sender: 'Maria21', content: '¿Alguien sabe cuál fue la primera constitución de RD? ¡Necesito responder la trivia!', timestamp: '11:05', avatarColor: 'bg-amber-500' },
    { id: 'm2', sender: 'CarlosRD', content: 'Fue firmada el 6 de noviembre de 1844 en San Cristóbal bro! Es la opción A de esa pregunta.', timestamp: '11:06', avatarColor: 'bg-blue-500' },
    { id: 'm3', sender: 'AprendiendoRD', content: '¡Wao! Qué de datos se aprenden aquí en la biblioteca de la patria.', timestamp: '11:08', avatarColor: 'bg-emerald-500' }
  ]);
  const [textInput, setTextInput] = useState('');

  // --- Live Notifications banners ---
  const [liveBanner, setLiveBanner] = useState<string | null>(null);

  // --- Dynamic Background Preloader to support Netlify static background ---
  const [bgImage, setBgImage] = useState<string>(adventureBg);

  useEffect(() => {
    const img = new Image();
    img.src = '/images/fondo.png';
    img.onload = () => {
      setBgImage('/images/fondo.png');
    };
    img.onerror = () => {
      setBgImage(adventureBg);
    };
  }, []);

  // --- Auto Save to LocalStorage ---
  useEffect(() => {
    localStorage.setItem('dr_history_game_state_v1', JSON.stringify(userState));
  }, [userState]);

  // --- Initialize Shuffled Questions and handle first setup ---
  useEffect(() => {
    // Keep it unshuffled or shuffle once to provide a good flow
    const sorted = [...QUESTIONS_POOL];
    setShuffledQuizzes(sorted);
    // Sync leaderboard on init with current player XP
    updateLeaderboardScores(userState.xp);
  }, []);

  // Update sound state on focus
  useEffect(() => {
    setSoundMuted(getMuteState());
  }, [settingsActive]);

  // --- Live simulated chat additions ---
  useEffect(() => {
    const virtualQuotes = [
      { sender: 'HistoriaViva', content: '¡Acabo de vencer al pirata de la Fortaleza Ozama, estuvo reñido!! ¡Vivan los Cañones!', avatarColor: 'bg-purple-500' },
      { sender: 'CarlosRD', content: 'Me faltan 10 monedas para comprar la mochila de Larimar en el mercadito 💎', avatarColor: 'bg-blue-500' },
      { sender: 'Maria21', content: '¡Vieron el nuevo logro del Plátano Power? ¡El béisbol criollo lo es todo!', avatarColor: 'bg-amber-500' },
      { sender: 'AprendiendoRD', content: 'Estoy ordenando a Duarte, Mella y Sánchez en el orden de sus natalicios. ¡Vaya rompecabezas!', avatarColor: 'bg-emerald-500' }
    ];

    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * virtualQuotes.length);
      const quote = virtualQuotes[idx];
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      setChatMessages(prev => {
        const next = [...prev, {
          id: Math.random().toString(),
          sender: quote.sender,
          content: quote.content,
          timestamp: timeStr,
          avatarColor: quote.avatarColor
        }];
        return next.slice(-20); // Limit to last 20 messages for performance
      });
    }, 18000); // Send virtual chat every 18 seconds

    return () => clearInterval(interval);
  }, []);

  // Sync state stats directly into leaderboard rank
  const updateLeaderboardScores = (userTotalXp: number) => {
    setLeaderboard(prev => {
      const newLb = prev.map(entry => {
        if (entry.isCurrentUser) {
          // Player's XP is baseline (starts at 2450)
          return { ...entry, xp: userTotalXp, name: userState.name };
        }
        return entry;
      });
      // Sort in descending order of XP
      const sorted = [...newLb].sort((a, b) => b.xp - a.xp);
      // Re-assign ranks
      const ranked = sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));

      // Detect rank-up to 1st place for achievement 4
      const firstPlace = ranked[0];
      if (firstPlace && firstPlace.isCurrentUser) {
        unlockAchievement('a4');
      }

      return ranked;
    });
  };

  // Trigger banner notification
  const triggerNotification = (text: string) => {
    setLiveBanner(text);
    setTimeout(() => {
      setLiveBanner(null);
    }, 4500);
  };

  // Unlock individual achievements
  const unlockAchievement = (id: string) => {
    setUserState(prev => {
      let changed = false;
      const updatedAch = prev.achievements.map(ach => {
        if (ach.id === id && !ach.unlocked) {
          changed = true;
          triggerNotification(`🏆 ¡LOGRO DESBLOQUEADO: ${ach.title}!`);
          playSound.levelUp();
          return { ...ach, unlocked: true };
        }
        return ach;
      });
      if (changed) {
        return { ...prev, achievements: updatedAch };
      }
      return prev;
    });
  };

  // --- XP and Level Up Core Engine ---
  const awardUserRewards = (xpValue: number, coinsValue: number, knowledgeKey?: keyof UserState['knowledge']) => {
    setUserState(prev => {
      const finalXpValue = prev.hasAmuletoLuperon ? Math.floor(xpValue * 1.25) : xpValue;
      let currentXp = prev.xp + finalXpValue;
      let currentLevel = prev.level;
      let maxXp = prev.maxXp;
      let didLevelUp = false;

      while (currentXp >= maxXp) {
        currentXp -= maxXp;
        currentLevel += 1;
        maxXp = Math.floor(maxXp * 1.15); // scaled next level curves
        didLevelUp = true;
      }

      if (didLevelUp) {
        playSound.levelUp();
        triggerNotification(`🌟 ¡NIVEL ${currentLevel}! Has ascendido al rango superior.`);
      }

      // Safeguard knowledge stats increase
      const updatedKnowledge = { ...prev.knowledge };
      if (knowledgeKey) {
        updatedKnowledge[knowledgeKey] = Math.min(100, updatedKnowledge[knowledgeKey] + 10);
      }

      // Character unlock logic as they win games
      const allHeroIds = ['duarte', 'sanchez', 'mella', 'luperon', 'espaillat', 'polanco', 'rodriguez', 'salcedo', 'm_trinidad', 's_ureña', 'c_bona'];
      const currentUnlocked = prev.unlockedHeroes || ['duarte', 'sanchez', 'mella'];
      const lockedHeroes = allHeroIds.filter(id => !currentUnlocked.includes(id));
      let updatedUnlocked = [...currentUnlocked];

      const unlockThreshold = xpValue >= 80 ? 1.0 : 0.15; // 100% on big game wins, 15% on light quizzes
      if (lockedHeroes.length > 0 && Math.random() < unlockThreshold) {
        const nextHeroIndex = Math.floor(Math.random() * lockedHeroes.length);
        const nextHeroId = lockedHeroes[nextHeroIndex];
        updatedUnlocked.push(nextHeroId);

        const heroNames: Record<string, string> = {
          luperon: 'Gral. Gregorio Luperón 🛡️',
          espaillat: 'Ulises Francisco Espaillat ⚖️',
          polanco: 'Rosa Duarte 🌺',
          rodriguez: 'Gral. Santiago Rodríguez 🍃',
          salcedo: 'Rafael L. Trujillo 🎖️',
          m_trinidad: 'María Trinidad Sánchez 🌺',
          s_ureña: 'Salomé Ureña ✍️',
          c_bona: 'Concepción Bona 🧵'
        };

        const unlockedName = heroNames[nextHeroId] || nextHeroId;
        setTimeout(() => {
          triggerNotification(`🔓 ¡Prócer Revelado! Has desbloqueado en tu galería a: ${unlockedName}`);
        }, 800);
      }

      const nextState = {
        ...prev,
        level: currentLevel,
        xp: currentXp,
        maxXp,
        coins: prev.coins + coinsValue,
        knowledge: updatedKnowledge,
        unlockedHeroes: updatedUnlocked
      };

      // Sync live ranking right away
      setTimeout(() => updateLeaderboardScores(currentLevel * 1000 + currentXp), 10);
      return nextState;
    });
  };

  // --- Shop Purchases handler ---
  const handleItemPurchaseInApp = (itemId: string, costType: 'coins' | 'gems', costValue: number, skinName?: string) => {
    setUserState(prev => {
      const remainingCoins = costType === 'coins' ? prev.coins - costValue : prev.coins;
      const remainingGems = costType === 'gems' ? prev.gems - costValue : prev.gems;

      let unlockedSkins = [...prev.unlockedSkins];
      let activeSkin = prev.activeSkin;
      let avatarUrl = prev.avatarUrl;
      let coffeeCount = prev.coffeeCount !== undefined ? prev.coffeeCount : 3;
      let hasAmuletoLuperon = prev.hasAmuletoLuperon !== undefined ? prev.hasAmuletoLuperon : false;

      if (skinName) {
        if (!unlockedSkins.includes(skinName)) {
          unlockedSkins.push(skinName);
        }
        activeSkin = skinName;
        // set matching avatar indicators
        if (skinName === 'gorra_trinitaria') avatarUrl = '🧢';
        if (skinName === 'mochila_larimar') avatarUrl = '🎒';
        
        // Trigger Achievement a5
        setTimeout(() => unlockAchievement('a5'), 10);
      }

      if (itemId === 'termo_cafe') {
        coffeeCount += 1;
        setTimeout(() => triggerNotification('☕ ¡Adquiriste un Termo de Café Santo Domingo! Sabor criollo para agilidad mental.'), 10);
      }
      if (itemId === 'amuleto_luperon') {
        hasAmuletoLuperon = true;
        setTimeout(() => triggerNotification('🛡️ ¡Amuleto de Luperón Activo! Bonificación del +25% de XP en todos los juegos.'), 10);
      }

      return {
        ...prev,
        coins: remainingCoins,
        gems: remainingGems,
        unlockedSkins,
        activeSkin,
        avatarUrl,
        coffeeCount,
        hasAmuletoLuperon
      };
    });
  };

  // Consume coffee consumable item
  const handleConsumeCoffee = () => {
    setUserState(prev => {
      const current = prev.coffeeCount !== undefined ? prev.coffeeCount : 3;
      if (current <= 0) {
        return prev;
      }
      return {
        ...prev,
        coffeeCount: current - 1
      };
    });
  };

  // Update profile name
  const updatePlayerName = (newName: string) => {
    setUserState(prev => ({ ...prev, name: newName }));
    setLeaderboard(prev => prev.map(e => e.isCurrentUser ? { ...e, name: newName } : e));
  };

  // Reset entire profiles
  const resetEntireGameProfileValue = () => {
    localStorage.removeItem('dr_history_game_state_v1');
    setUserState({
      name: "EstudianteTop",
      level: 12,
      xp: 850,
      maxXp: 1200,
      coins: 2450,
      gems: 180,
      unlockedSkins: [],
      activeSkin: '',
      avatarUrl: '👦',
      knowledge: {
        history: 75,
        geography: 60,
        civics: 70,
        economy: 50,
        culture: 65,
      },
      dailyMissions: {
        visits: { current: 2, total: 3, checked: false },
        challenges: { current: 3, total: 5, checked: false },
        events: { current: 0, total: 1, checked: false },
      },
      achievements: [
        { id: 'a1', title: 'Primer Paso Trinitario', description: 'Contesta tu primera trivia rápida correctamente.', icon: '📜', unlocked: false, reward: '+50 XP, +30 monedas' },
        { id: 'a2', title: 'Héroe del Ozama', description: 'Repele a los piratas corsarios de la Fortaleza Ozama en el simulador naval.', icon: '⚔️', unlocked: false, reward: '+100 XP, +100 monedas' },
        { id: 'a3', title: 'Presidente del Congreso', description: 'Completa la simulación legislativa manteniendo felices a todos.', icon: '⚖️', unlocked: false, reward: '+150 XP, +150 monedas' },
        { id: 'a4', title: 'Soberano de Quisqueya', description: 'Sube al primer lugar absoluto en la tabla del Ranking Semanal.', icon: '💎', unlocked: false, reward: '+200 XP, +30 de oro' },
        { id: 'a5', title: 'Aspecto Distinguido', description: 'Compra y viste una gorra o mochila patria en el mercadito.', icon: '🧢', unlocked: false, reward: '+50 XP, +50 monedas' }
      ]
    });
    setLeaderboard(prev => prev.map(e => e.isCurrentUser ? { ...e, name: "EstudianteTop", xp: 850 } : e));
  };

  // --- Complete Daily task items ---
  const incrementDailyTaskProgress = (taskType: 'visits' | 'challenges' | 'events') => {
    setUserState(prev => {
      const task = prev.dailyMissions[taskType];
      if (task.current < task.total) {
        const nextCurrent = task.current + 1;
        const reachedMax = nextCurrent === task.total;
        return {
          ...prev,
          dailyMissions: {
            ...prev.dailyMissions,
            [taskType]: {
              ...task,
              current: nextCurrent,
              checked: reachedMax ? false : task.checked // allow claiming
            }
          }
        };
      }
      return prev;
    });
  };

  const claimDailyMissionPayout = (taskType: 'visits' | 'challenges' | 'events', xpValue: number) => {
    playSound.success();
    setUserState(prev => {
      const task = prev.dailyMissions[taskType];
      return {
        ...prev,
        dailyMissions: {
          ...prev.dailyMissions,
          [taskType]: { ...task, checked: true }
        }
      };
    });
    awardUserRewards(xpValue, 80);
    triggerNotification(`🪙 ¡Misión Reclamada! Ganaste +${xpValue} XP y +80 monedas.`);
  };

  // --- Solving Quizzes in Bottom Panel ---
  const handleQuickChallengeSubmission = (optionIdx: number) => {
    if (quizAnswered) return;
    
    const currQ = shuffledQuizzes[currentQuizIndex];
    setSelectedQuizIdx(optionIdx);
    setQuizAnswered(true);

    if (optionIdx === currQ.correctIndex) {
      playSound.success();
      // Increments challenges count
      incrementDailyTaskProgress('challenges');
      // Increments knowledge stat key
      let key = 'history' as const;
      if (currQ.knowledgeCategory) key = currQ.knowledgeCategory;
      awardUserRewards(currQ.xpReward, currQ.coinReward, key);
      // Unlock first success achievement
      unlockAchievement('a1');
    } else {
      playSound.error();
    }
  };

  const advanceToNextQuickQuiz = () => {
    playSound.click();
    setSelectedQuizIdx(null);
    setQuizAnswered(false);
    // Draw next random question index
    setCurrentQuizIndex((currentQuizIndex + 1) % shuffledQuizzes.length);
  };

  // --- RECONSTRUCTING PRÓCERES Chronological Sort order ---
  // Expected order: 1813 (Duarte) -> 1816 (Mella) -> 1817 (Sánchez)
  const shiftFounderIndex = (idx: number, direction: 'left' | 'right') => {
    playSound.click();
    const newF = [...foundersOrder];
    if (direction === 'left' && idx > 0) {
      const temp = newF[idx];
      newF[idx] = newF[idx - 1];
      newF[idx - 1] = temp;
    } else if (direction === 'right' && idx < newF.length - 1) {
      const temp = newF[idx];
      newF[idx] = newF[idx + 1];
      newF[idx + 1] = temp;
    }
    setFoundersOrder(newF);
  };

  const handleVerifyFoundersSort = () => {
    // Check if birthdays flow: 1813 <= 1816 <= 1817
    const isChronologicallySorted = foundersOrder[0].birth === 1813 && foundersOrder[1].birth === 1816 && foundersOrder[2].birth === 1817;

    if (isChronologicallySorted) {
      playSound.success();
      setFoundersSolved(true);
      awardUserRewards(80, 100, 'history');
      triggerNotification('🛡️ ¡Fórmula Trinitaria Correcta! Duarte (1813) -> Mella (1816) -> Sánchez (1817)');
    } else {
      playSound.error();
      alert('❌ Orden Correcto fallido. Recuerda: Juan Pablo Duarte es el mayor (1813), seguido por Matías Ramón Mella (1816), y el más joven Francisco del Rosario Sánchez (1817). ¡Intenta moverlos y reordenar!');
    }
  };

  const resetFoundersPuzzle = () => {
    playSound.click();
    setFoundersOrder(initialFounders);
    setFoundersSolved(false);
  };

  // --- CHAT MESSAGE SUBMIT ---
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    playSound.click();
    const userMsg = textInput.trim();
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    setChatMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: userState.name,
        content: userMsg,
        timestamp: timeStr,
        avatarColor: 'bg-amber-600'
      }
    ]);
    setTextInput('');

    // Responsive simulation advisor reaction
    setTimeout(() => {
      playSound.coin();
      const replies = [
        `¡Wao ${userState.name}, muy de acuerdo contigo en esa iniciativa!`,
        `¡Ese dato me ayudó a resolver la simulación de la Fortaleza, gracias!`,
        `¡Qué gran equipo de estudio dominicano estamos haciendo hoy, uníos al clan!`,
        `¿Saben que el escudo dominicano tiene la Biblia en el centro? ¡Es único en el orbe!`
      ];
      const replIndex = Math.floor(Math.random() * replies.length);
      setChatMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'Maria21',
          content: replies[replIndex],
          timestamp: 'Ahora',
          avatarColor: 'bg-emerald-600'
        }
      ]);
    }, 1500);
  };

  return (
    <div id="game-app-root" className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans select-none overflow-x-hidden relative" style={{ backgroundImage: `linear-gradient(rgba(5, 11, 24, 0.65), rgba(3, 7, 18, 0.88)), url('${bgImage}')`, backgroundSize: 'cover', backgroundAttachment: 'fixed', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>
      
      {/* 1. TOP LIVE SUCCESS BANNER NOTIFIER */}
      {liveBanner && (
        <div id="live-notification" className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-amber-950 px-6 py-2.5 rounded-full font-bold shadow-2xl flex items-center gap-2 border border-amber-300 animate-bounce text-xs md:text-sm whitespace-nowrap">
          <Sparkles className="w-5 h-5 text-amber-950 fill-amber-950" />
          {liveBanner}
        </div>
      )}

      {/* 2. PREMIUM GAME APP HEADER */}
      <header id="top-header-bar" className="bg-[#050b18] border-b-4 border-[#0a162d] shadow-[0_4px_20px_rgba(0,0,0,0.6)] p-3 flex flex-col xl:flex-row justify-between items-center gap-4 relative z-30">
        
        {/* Left: Player status profile */}
        <div className="flex items-center gap-4 w-full xl:w-auto bg-[#071024] p-2 rounded-2xl border border-[#11244e] shadow-md">
          <div className="relative">
            {/* Custom SVG Avatar resembling the boy from the reference screenshot */}
            <div className="w-16 h-16 rounded-full bg-[#11244e] border-2 border-amber-400 p-0.5 shadow-[0_0_15px_rgba(245,158,11,0.3)] overflow-hidden flex items-center justify-center">
              <svg className="w-full h-full text-slate-200" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Background Sky blue */}
                <circle cx="50" cy="50" r="48" fill="#00a8ff" />
                {/* Skin base */}
                <circle cx="50" cy="46" r="24" fill="#ffb88c" />
                {/* Curly Hair (Aesthetic game boy) */}
                <circle cx="34" cy="30" r="10" fill="#3a1e05" />
                <circle cx="42" cy="24" r="11" fill="#3a1e05" />
                <circle cx="50" cy="22" r="12" fill="#3a1e05" />
                <circle cx="58" cy="24" r="11" fill="#3a1e05" />
                <circle cx="66" cy="30" r="10" fill="#3a1e05" />
                <circle cx="30" cy="40" r="9" fill="#3a1e05" />
                <circle cx="70" cy="40" r="9" fill="#3a1e05" />
                {/* Eyes */}
                <circle cx="42" cy="44" r="3.5" fill="#1c0f00" />
                <circle cx="58" cy="44" r="3.5" fill="#1c0f00" />
                <path d="M40 38Q43 36 45 39" stroke="#1c0f00" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M60 38Q57 36 55 39" stroke="#1c0f00" strokeWidth="2.5" strokeLinecap="round" />
                {/* Cheeks blush */}
                <ellipse cx="37" cy="49" rx="3.5" ry="2" fill="#ff7675" />
                <ellipse cx="63" cy="49" rx="3.5" ry="2" fill="#ff7675" />
                {/* Happy smile */}
                <path d="M44 54Q50 59 56 54" stroke="#d63031" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="50" cy="54" r="1" fill="#ffb88c" />
                {/* Neck */}
                <rect x="44" y="65" width="12" height="10" fill="#e29b6f" />
                {/* T-shirt with collar red/white */}
                <path d="M22 76C22 76 34 70 50 70C66 70 78 76 78 76V100H22V76Z" fill="#ffffff" />
                <path d="M35 70L50 82L65 70" fill="#ce1126" />
                {/* Red Backpack strap handles */}
                <path d="M29 76C29 76 31 92 42 94" stroke="#ce1126" strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M71 76C71 76 69 92 58 94" stroke="#ce1126" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>
          
          <div className="flex-1 min-w-[140px] md:min-w-[170px]">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-yellow-400 font-extrabold text-sm tracking-wide uppercase font-sans">NIVEL {userState.level}</span>
              <span className="text-xs text-slate-300 font-mono font-bold">{userState.xp}/{userState.maxXp} XP</span>
            </div>
            <div className="w-full bg-[#050c18] h-3.5 border-2 border-[#162a56] rounded-full overflow-hidden p-[1.5px]">
              <div 
                id="xp-progress-bar"
                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" 
                style={{ width: `${(userState.xp / userState.maxXp) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Title Brand Emblem exactly like the picture */}
        <div className="text-center relative py-1 flex flex-col items-center">
          {/* Steel blue ribbon base */}
          <div className="bg-[#0b1b36] border-2 border-[#132d5c] px-10 py-2.5 rounded-2xl shadow-[0_8px_0_#050c18] relative flex flex-col items-center min-w-[280px] md:min-w-[380px] z-10">
            {/* Wing details (left/right notch decorations) */}
            <div className="absolute top-1/2 -left-3 transform -translate-y-1/2 w-3 h-6 bg-[#132d5c] clip-left-notch hidden md:block" />
            <div className="absolute top-1/2 -right-3 transform -translate-y-1/2 w-3 h-6 bg-[#132d5c] clip-right-notch hidden md:block" />
            
            <h1 className="text-xl md:text-3xl font-black text-white hover:text-amber-300 transition-colors uppercase tracking-wider font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              República Dominicana
            </h1>
          </div>
          {/* Red banner fold mimicking the screenshot below the emblem */}
          <div className="relative -mt-2.5 z-20 bg-gradient-to-r from-[#b30018] via-[#ce1126] to-[#b30018] text-white text-[11px] font-black uppercase tracking-widest px-8 py-1 rounded-md border-t border-red-400 shadow-[0_3px_5px_rgba(0,0,0,0.4)]">
            Mi País, Mi Historia
          </div>
        </div>

        {/* Right: Balance wallets + buttons */}
        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto justify-end">
          {/* Funds pocket display */}
          <div className="flex gap-3 items-center">
            {/* Gold coins wrapper */}
            <div id="user-coins-display" className="bg-[#050c19] border-2 border-[#1c2c4d] px-3.5 py-1.5 rounded-full flex items-center gap-2 font-mono text-sm text-yellow-400 font-extrabold shadow-[2px_2px_0_#02060e] max-w-[130px]">
              {/* Shiny Gold coin custom SVG */}
              <div className="w-5 h-5 flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="11" fill="url(#goldGrad)" stroke="#b58000" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="8" fill="url(#goldInner)" />
                  <path d="M12 7V17M9 10H14.5M9 14H14.5" stroke="#4a3000" strokeWidth="2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffe494" />
                      <stop offset="0.5" stopColor="#f59e0b" />
                      <stop offset="1" stopColor="#b37400" />
                    </linearGradient>
                    <linearGradient id="goldInner" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#fffbeb" />
                      <stop offset="1" stopColor="#fca5a5" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <span className="tracking-tight">{userState.coins.toLocaleString()}</span>
            </div>

            {/* Diamonds wrapper */}
            <div id="user-gems-display" className="bg-[#050c19] border-2 border-[#1c2c4d] px-3.5 py-1.5 rounded-full flex items-center gap-2 font-mono text-sm text-cyan-400 font-extrabold shadow-[2px_2px_0_#02060e] relative pr-9">
              {/* Shiny Blue Diamond custom SVG */}
              <div className="w-5 h-5 flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L19 8L12 22L5 8L12 2Z" fill="url(#cyanGemGrad)" stroke="#0284c7" strokeWidth="1.5" />
                  <path d="M12 2L15 8L12 12V2Z" fill="#e0f2fe" opacity="0.6" />
                  <path d="M12 12L19 8H5L12 12Z" fill="#0284c7" opacity="0.3" />
                  <defs>
                    <linearGradient id="cyanGemGrad" x1="5" y1="2" x2="19" y2="22" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#93c5fd" />
                      <stop offset="0.5" stopColor="#38bdf8" />
                      <stop offset="1" stopColor="#0369a1" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <span className="tracking-tight">{userState.gems}</span>
              {/* green plus button */}
              <button 
                onClick={() => { playSound.click(); triggerNotification('💎 ¡Tienda Escolar unificada! Explora para adquirir gemas patrias.'); }}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#22c55e] hover:bg-green-400 text-[#050b18] font-black rounded-full flex items-center justify-center text-xs shadow transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Top row Horizontal Navigation Buttons - Only Store & Settings with rich mobile responsive padding */}
          <div className="flex gap-2.5">
            {[
              { id: 'tienda', title: 'TIENDA', icon: '🏪', badge: '1', action: () => setShopActive(true) },
              { id: 'ajustes', title: 'AJUSTES', icon: '⚙️', badge: null, action: () => setSettingsActive(true) }
            ].map((item) => (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => { playSound.click(); item.action(); }}
                className="relative bg-[#0a152d] hover:bg-[#11254d] border-2 border-[#1c3e80] active:scale-95 transition-all p-2.5 rounded-2xl flex flex-col items-center justify-center w-20 h-16 shadow-[1px_3px_1px_#02040b]"
              >
                <span className="text-xl leading-none">{item.icon}</span>
                <span className="text-[8px] font-black text-slate-300 mt-1 uppercase text-center block tracking-wide">{item.title}</span>
                {item.badge && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 3. MAIN INTERACTIVE MIDDLE PANEL */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-stretch relative z-20">
        
        {/* ================= LEFT SIDEBAR (Daily missions & Knowledge indicators) ================= */}
        <div id="left-sidebar" className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          
          {/* DAILY MISSIONS COMPONENT */}
          <div className="bg-[#070e1b]/95 border-2 border-[#122347] rounded-3xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest border-b-2 border-[#122347] pb-2 text-center flex items-center justify-center gap-2">
              <span>🎯 Misiones Diarias</span>
            </h3>

            <div className="space-y-3.5">
              {/* Mission 1: Visit places */}
              <div id="mission-row-1" className="flex items-center gap-3 bg-[#0c162e] p-2.5 rounded-2xl border border-[#162955]">
                {/* Custom Blue castle tower icon wrapper */}
                <div className="w-11 h-11 rounded-xl bg-blue-950 border border-blue-500 flex items-center justify-center font-bold text-xl text-blue-400 shadow-inner flex-shrink-0">
                  🏰
                </div>
                <div className="flex-1 space-y-1">
                  <span className="font-extrabold text-xs text-slate-200 block text-left leading-snug">Visita 3 lugares clásicos</span>
                  <div className="flex gap-2 items-center">
                    <div className="flex-grow bg-[#050c19] h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                      <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full transition-all" style={{ width: `${(userState.dailyMissions.visits.current / userState.dailyMissions.visits.total) * 100}%` }} />
                    </div>
                    {userState.dailyMissions.visits.current >= userState.dailyMissions.visits.total ? (
                      userState.dailyMissions.visits.checked ? (
                        <span className="text-[9px] text-slate-500 italic">Clamado</span>
                      ) : (
                        <button 
                          id="claim-mission-visits"
                          onClick={() => claimDailyMissionPayout('visits', 50)}
                          className="px-2 py-0.5 bg-yellow-500 hover:bg-yellow-400 text-yellow-950 text-[9px] font-black rounded-md shadow uppercase transition-all"
                        >
                          Cobrar
                        </button>
                      )
                    ) : (
                      <span className="text-[10px] text-fuchsia-400 font-extrabold font-mono shrink-0">+50 XP</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Mission 2: Solve challenges */}
              <div id="mission-row-2" className="flex items-center gap-3 bg-[#0c162e] p-2.5 rounded-2xl border border-[#162955]">
                {/* Custom Red archery target icon wrapper */}
                <div className="w-11 h-11 rounded-xl bg-red-950 border border-red-500 flex items-center justify-center font-bold text-xl text-red-400 shadow-inner flex-shrink-0">
                  🎯
                </div>
                <div className="flex-1 space-y-1">
                  <span className="font-extrabold text-xs text-slate-200 block text-left leading-snug">Resuelve 5 desafíos</span>
                  <div className="flex gap-2 items-center">
                    <div className="flex-grow bg-[#050c19] h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-400 h-full transition-all" style={{ width: `${(userState.dailyMissions.challenges.current / userState.dailyMissions.challenges.total) * 100}%` }} />
                    </div>
                    {userState.dailyMissions.challenges.current >= userState.dailyMissions.challenges.total ? (
                      userState.dailyMissions.challenges.checked ? (
                        <span className="text-[9px] text-slate-500 italic">Clamado</span>
                      ) : (
                        <button 
                          id="claim-mission-challenges"
                          onClick={() => claimDailyMissionPayout('challenges', 40)}
                          className="px-2 py-0.5 bg-yellow-500 hover:bg-yellow-400 text-yellow-950 text-[9px] font-black rounded-md shadow uppercase transition-all"
                        >
                          Cobrar
                        </button>
                      )
                    ) : (
                      <span className="text-[10px] text-fuchsia-400 font-extrabold font-mono shrink-0">+40 XP</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Mission 3: Participate in campaign */}
              <div id="mission-row-3" className="flex items-center gap-3 bg-[#0c162e] p-2.5 rounded-2xl border border-[#162955]">
                {/* Custom Calendar sheet icon wrapper */}
                <div className="w-11 h-11 rounded-xl bg-amber-950 border border-amber-500 flex items-center justify-center font-bold text-xl text-amber-400 shadow-inner flex-shrink-0">
                  📅
                </div>
                <div className="flex-1 space-y-1">
                  <span className="font-extrabold text-xs text-slate-200 block text-left leading-snug">Participa en un evento</span>
                  <div className="flex gap-2 items-center">
                    <div className="flex-grow bg-[#050c19] h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                      <div className="bg-gradient-to-r from-indigo-500 to-purple-400 h-full transition-all" style={{ width: `${(userState.dailyMissions.events.current / userState.dailyMissions.events.total) * 100}%` }} />
                    </div>
                    {userState.dailyMissions.events.current >= userState.dailyMissions.events.total ? (
                      userState.dailyMissions.events.checked ? (
                        <span className="text-[9px] text-slate-500 italic">Clamado</span>
                      ) : (
                        <button 
                          id="claim-mission-events"
                          onClick={() => claimDailyMissionPayout('events', 60)}
                          className="px-2 py-0.5 bg-yellow-500 hover:bg-yellow-400 text-yellow-950 text-[9px] font-black rounded-md shadow uppercase transition-all"
                        >
                          Cobrar
                        </button>
                      )
                    ) : (
                      <span className="text-[10px] text-fuchsia-400 font-extrabold font-mono shrink-0">+60 XP</span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* KNOWLEDGE BAR INDICATORS */}
          <div className="bg-[#070e1b]/95 border-2 border-[#122347] rounded-3xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest border-b-2 border-[#122347] pb-2 text-center flex items-center justify-center gap-2">
              <span>📊 Áreas de Conocimiento</span>
            </h3>

            <div className="space-y-3.5">
              {/* Historia */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-600 border border-red-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  🏛️
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-red-400 font-bold">Historia</span>
                    <span>{userState.knowledge.history}%</span>
                  </div>
                  <div className="w-full bg-[#050c19] h-2 md:h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                    <div className="bg-yellow-550 h-full rounded-full transition-all duration-300 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" style={{ width: `${userState.knowledge.history}%` }} />
                  </div>
                </div>
              </div>

              {/* Geografía */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 border border-emerald-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  🍃
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-emerald-400 font-bold">Geografía</span>
                    <span>{userState.knowledge.geography}%</span>
                  </div>
                  <div className="w-full bg-[#050c19] h-2 md:h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                    <div className="bg-emerald-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]" style={{ width: `${userState.knowledge.geography}%` }} />
                  </div>
                </div>
              </div>

              {/* Civics */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 border border-blue-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  🛡️
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-blue-400 font-bold font-semibold">Cívica y Ciudadanía</span>
                    <span>{userState.knowledge.civics}%</span>
                  </div>
                  <div className="w-full bg-[#050c19] h-2 md:h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                    <div className="bg-blue-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ width: `${userState.knowledge.civics}%` }} />
                  </div>
                </div>
              </div>

              {/* Economy */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 border border-purple-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  🏦
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-purple-400 font-bold">Economía</span>
                    <span>{userState.knowledge.economy}%</span>
                  </div>
                  <div className="w-full bg-[#050c19] h-2 md:h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                    <div className="bg-purple-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(168,85,247,0.5)]" style={{ width: `${userState.knowledge.economy}%` }} />
                  </div>
                </div>
              </div>

              {/* Culture */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-pink-600 border border-pink-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  🎭
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-pink-400 font-bold">Cultura y Sociedad</span>
                    <span>{userState.knowledge.culture}%</span>
                  </div>
                  <div className="w-full bg-[#050c19] h-2 md:h-2.5 rounded-full overflow-hidden border border-[#14264e]">
                    <div className="bg-pink-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(236,72,153,0.5)]" style={{ width: `${userState.knowledge.culture}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* ================= MIDDLE MAIN COMPONENT landscape scenery ================= */}
        <div id="middle-scene-panel" className="lg:col-span-6 flex flex-col gap-4">
          
          {/* Main Scenery Graphics Box - Transparent layout so the background image of the application shows directly! */}
          <div 
            className="flex-1 relative min-h-[440px] flex flex-col justify-between p-4"
          >
            {/* Simulated interactive marker elements layered perfectly onto landscape positions */}
            <div className="absolute inset-0 z-10 pointer-events-none">
              
              {/* Zona Colonial Statue Marker - Blue pin */}
              <div className="absolute top-[20%] left-[16%] pointer-events-auto">
                <button
                  id="colonial-spot-launcher"
                  onClick={() => { playSound.click(); setActiveLocation('zona_colonial'); }}
                  className="flex items-center gap-2 bg-[#0c1a35]/90 hover:bg-[#122c5e] border-2 border-blue-500 text-white p-2 px-3 rounded-full cursor-pointer hover:scale-105 transition-all shadow-[0_4px_15px_rgba(59,130,246,0.6)] animate-bounce"
                >
                  <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-xs text-white">
                    📍
                  </div>
                  <div className="text-left font-sans">
                    <div className="text-xs font-black tracking-wide text-cyan-300 leading-none">ZONA COLONIAL</div>
                    <div className="text-[9px] text-slate-300 mt-0.5 leading-none font-semibold">Explora y aprende</div>
                  </div>
                </button>
              </div>

              {/* Parque Nacional forest Marker - Green pin */}
              <div className="absolute bottom-[28%] left-[15%] pointer-events-auto">
                <button
                  id="park-spot-launcher"
                  onClick={() => { playSound.click(); setActiveLocation('parque_nacional'); }}
                  className="flex items-center gap-2 bg-[#051c14]/90 hover:bg-[#0c3123] border-2 border-emerald-500 text-white p-2 px-3 rounded-full cursor-pointer hover:scale-105 transition-all shadow-[0_4px_15px_rgba(16,185,129,0.6)]"
                >
                  <div className="w-5 h-5 rounded-full bg-[#10b981] flex items-center justify-center text-xs text-white">
                    🍃
                  </div>
                  <div className="text-left font-sans">
                    <div className="text-xs font-black tracking-wide text-emerald-300 leading-none">PARQUE NACIONAL</div>
                    <div className="text-[9px] text-slate-300 mt-0.5 leading-none font-semibold">Reto de Geografía</div>
                  </div>
                </button>
              </div>

              {/* Fortaleza Ozama historical fortress Marker - Purple pin */}
              <div className="absolute top-[28%] right-[16%] pointer-events-auto">
                <button
                  id="fortress-spot-launcher"
                  onClick={() => { playSound.click(); setActiveLocation('fortaleza'); }}
                  className="flex items-center gap-2 bg-[#1b082e]/90 hover:bg-[#2c0f49] border-2 border-purple-500 text-white p-2 px-3 rounded-full cursor-pointer hover:scale-105 transition-all shadow-[0_4px_15px_rgba(168,85,247,0.6)]"
                >
                  <div className="w-5 h-5 rounded-full bg-[#a855f7] flex items-center justify-center text-xs text-white">
                    ⚔️
                  </div>
                  <div className="text-left font-sans">
                    <div className="text-xs font-black tracking-wide text-purple-300 leading-none">FORTALEZA</div>
                    <div className="text-[9px] text-slate-300 mt-0.5 leading-none font-semibold">Desafío disponible</div>
                  </div>
                </button>
              </div>

              {/* Congreso Nacional Dome columns Marker - Yellow pin */}
              <div className="absolute bottom-[32%] right-[12%] pointer-events-auto">
                <button
                  id="congress-spot-launcher"
                  onClick={() => { playSound.click(); setActiveLocation('congreso_nacional'); }}
                  className="flex items-center gap-2 bg-[#2c1a04]/90 hover:bg-[#432906] border-2 border-amber-500 text-white p-2 px-3 rounded-full cursor-pointer hover:scale-105 transition-all shadow-[0_4px_15px_rgba(245,158,11,0.6)]"
                >
                  <div className="w-5 h-5 rounded-full bg-[#f59e0b] flex items-center justify-center text-xs text-white">
                    🏛️
                  </div>
                  <div className="text-left font-sans">
                    <div className="text-xs font-black tracking-wide text-amber-300 leading-none">CONGRESO NACIONAL</div>
                    <div className="text-[9px] text-slate-300 mt-0.5 leading-none font-semibold">Simulación Cívica</div>
                  </div>
                </button>
              </div>

            </div>

            {/* Bottom Panel center: The Grand Golden Compass "AVENTURA" Button matching search layout */}
            <div className="w-full flex justify-center pb-2 z-20 mt-auto">
              <button
                id="grand-adventure-btn"
                onClick={() => { playSound.click(); setAdventureActive(true); }}
                className="px-8 py-3 bg-gradient-to-r from-[#ffe494] via-[#f59e0b] to-[#d97706] hover:brightness-110 text-amber-950 font-black rounded-2xl shadow-[0_12px_24px_rgba(217,119,6,0.5)] border-4 border-amber-300/40 hover:scale-[1.04] active:scale-95 transition-all flex items-center gap-4 uppercase text-center outline-none"
              >
                {/* Simulated shining golden game compass */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white to-amber-100 border-2 border-amber-950 flex items-center justify-center shadow-md shrink-0 animate-spin-slow">
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="#78350f" strokeWidth="2" />
                    <path d="M12 4V6M12 18V20M4 12H6M18 12H20" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M12 8L15 12L12 16L9 12L12 8Z" fill="#ce1126" stroke="#78350f" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-lg md:text-xl font-extrabold font-sans leading-none tracking-tight">¡AVENTURA!</div>
                  <div className="text-[10px] md:text-xs text-amber-950/80 font-bold leading-none mt-1">Elige tu misión</div>
                </div>
              </button>
            </div>

          </div>
        </div>

        {/* ================= RIGHT SIDEBAR (Mini interactive map, event indicator & ranking leaderboard) ================= */}
        <div id="right-sidebar" className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          
          {/* MAPA INTERACTIVO WIDGET WITH DETAILED SVG CONTOURS */}
          <div className="bg-[#070e1b]/95 border-2 border-[#122347] rounded-3xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest border-b-2 border-[#122347] pb-2 text-center">
              🗺️ Mapa Interactivo
            </h3>

            {/* Custom high contrast Island map in SVG outline exactly matching gamified screenshot */}
            <div className="h-32 bg-[#020713] rounded-2xl relative border-2 border-[#152a55] overflow-hidden flex items-center justify-center p-1">
              {/* Mesh background grids */}
              <div className="absolute inset-0 bg-radial-sonar opacity-20 pointer-events-none" />
              <div className="absolute inset-0 bg-grid-line opacity-10 pointer-events-none" />

              {/* High precision Hispaniola outline Vector */}
              <svg className="w-full h-full max-h-[110px]" viewBox="0 0 200 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Coastal waters outer glow */}
                <path d="M 5 45 C 10 35, 30 25, 45 30 C 60 35, 75 40, 90 35 C 105 30, 120 25, 135 28 C 150 31, 165 24, 180 32 C 195 40, 198 52, 190 60 C 182 68, 172 65, 160 58 C 148 51, 135 62, 120 65 C 105 68, 90 60, 75 56 C 60 52, 45 55, 30 65 C 15 75, 5 65, 5 45 Z" fill="#073b4c" opacity="0.6" />
                {/* Dominican Republic landmass */}
                <path d="M 85 36 C 100 31, 120 26, 135 29 C 150 32, 165 25, 180 33 C 193 40, 197 50, 190 58 C 182 66, 172 63, 160 56 C 148 49, 135 60, 120 63 C 105 66, 90 58, 85 54 Z" fill="#0a5c36" stroke="#10b981" strokeWidth="1.5" />
                {/* Haiti West side landmass */}
                <path d="M 85 36 C 72 37, 58 41, 45 31 C 30 26, 15 35, 5 45 C 5 65, 15 73, 30 63 C 45 53, 60 51, 75 55 C 85 54 Z" fill="#1e293b" stroke="#475569" strokeWidth="1" />

                {/* Connected gameplay dotted track roads */}
                <path d="M 110 38 Q 135 45 160 52" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.8" />
                <path d="M 110 38 Q 120 58 135 53" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.8" />
                <path d="M 135 53 Q 160 52 185 45" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.8" />

                {/* Glowing game node spots */}
                {/* Cibao (Green node) */}
                <circle cx="110" cy="38" r="4.5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                {/* Capital Sto Dgo (Yellow-Gold node) */}
                <circle cx="135" cy="53" r="5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" className="animate-pulse" />
                {/* Este (Purple node) */}
                <circle cx="185" cy="45" r="4.5" fill="#a855f7" stroke="#fff" strokeWidth="1.5" />
                {/* Sur (Blue node) */}
                <circle cx="160" cy="52" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
              </svg>

              {/* Geographic labeled node tooltips overlay */}
              <div className="absolute inset-0 pointer-events-none text-[8px] font-black font-sans uppercase">
                <span className="absolute top-4 left-[52%] text-emerald-400">El Cibao</span>
                <span className="absolute bottom-5 left-[34%] text-blue-400">El Sur</span>
                <span className="absolute bottom-7 left-[68%] text-amber-400">Sto Domingo</span>
                <span className="absolute bottom-[44%] right-1.5 text-purple-400">El Este</span>
              </div>
            </div>
          </div>

          {/* LIVE EVENT BOX */}
          <div 
            className="bg-[#070e1b]/90 border-2 border-red-900/60 rounded-3xl p-4 shadow-xl relative overflow-hidden min-h-[140px] flex flex-col justify-between"
          >
            {/* Header tag */}
            <div className="flex justify-between items-center text-[10px] uppercase font-black">
              <span className="text-red-500 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> EVENTO EN VIVO</span>
              <span className="text-[9px] bg-red-950/90 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1 shrink-0">
                <Clock className="w-2.5 h-2.5 animate-spin-slow" /> 02d 14h 35m
              </span>
            </div>

            <div className="my-2 text-left bg-transparent">
              <h4 className="text-xs font-mono font-bold text-red-350 uppercase tracking-widest">Batalla de la Restauración</h4>
              <p className="text-[10px] text-slate-300 leading-snug mt-1 font-semibold">¡Únete al grito de Capotillo y conquista grandes premios!</p>
            </div>

            <button
              id="join-event-btn"
              onClick={() => { playSound.click(); setAdventureActive(true); }}
              className="w-full py-2 bg-gradient-to-r from-green-600 via-green-500 to-emerald-600 hover:brightness-110 text-white font-extrabold rounded-xl text-xs leading-none transition-all uppercase tracking-wider shadow-[0_4px_12px_rgba(34,197,94,0.4)] border border-green-400/30"
            >
              UNIRME
            </button>
          </div>

          {/* JUEGOS DE DESTREZA PATRIA LAUNCHER */}
          <div className="bg-[#070e1b]/95 border-2 border-[#122347] rounded-3xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest border-b-2 border-[#122347] pb-2 text-center flex items-center justify-center gap-1.5 font-sans">
              ⚔️ Juegos de Destreza Patria
            </h3>

            <div className="space-y-2.5">
              {/* Game 1: Puzzle */}
              <button
                id="launch-puzzle-btn"
                onClick={() => { playSound.click(); setPuzzleActive(true); }}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-[#122347]/40 border border-[#162a55] hover:border-amber-500 flex items-center gap-3 transition group text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-amber-950 border border-amber-500/30 flex items-center justify-center text-lg shadow-inner shrink-0">
                  🧩
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-amber-250 group-hover:text-amber-100 truncate">La Puerta del Conde</h4>
                  <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">Rompecabezas Histórico</p>
                </div>
                <span className="text-slate-500 group-hover:text-amber-400 text-xs font-bold px-1">&gt;</span>
              </button>

              {/* Game 2: Word Guess */}
              <button
                id="launch-wordguess-btn"
                onClick={() => { playSound.click(); setWordGuessActive(true); }}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-[#122347]/40 border border-[#162a55] hover:border-indigo-500 flex items-center gap-3 transition group text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-lg shadow-inner shrink-0">
                  ⌨️
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-indigo-300 group-hover:text-indigo-200 truncate">Clave de Libertad</h4>
                  <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">Criptografía Trinitaria</p>
                </div>
                <span className="text-slate-500 group-hover:text-indigo-400 text-xs font-bold px-1">&gt;</span>
              </button>

              {/* Game 3: Memory Game */}
              <button
                id="launch-memory-btn"
                onClick={() => { playSound.click(); setMemoryActive(true); }}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-[#122347]/40 border border-[#162a55] hover:border-emerald-500 flex items-center gap-3 transition group text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-lg shadow-inner shrink-0">
                  🃏
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-emerald-300 group-hover:text-emerald-200 truncate">Operación Memoria</h4>
                  <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">Rostros de la Soberanía</p>
                </div>
                <span className="text-slate-500 group-hover:text-emerald-400 text-xs font-bold px-1">&gt;</span>
              </button>
            </div>
          </div>

        </div>

      </main>

      {/* ================= 4. BOTTOM ACTION MODULE CHUTES (MCQ, Drag-n-drop chronics, Co-op task) ================= */}
      <footer id="bottom-panel-center" className="bg-[#040915] border-t-4 border-[#0a162d] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 relative z-20">
        
        {/* DESAFÍO RÁPIDO INTERACTIVE CARD */}
        <div id="quick-challenge-module" className="bg-[#070e1b]/80 border-2 border-[#122347] rounded-3xl p-4 flex flex-col justify-between space-y-3.5 shadow-lg relative">
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-[#122347]">
            <span className="font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">⚡ Desafío Rápido</span>
            <span className="text-[10px] bg-purple-950/85 border border-purple-500/30 px-2 py-0.5 rounded-full text-purple-300 font-black font-mono">+30 XP</span>
          </div>

          {/* Question info */}
          <div className="flex-1 space-y-3.5">
            <p id="quiz-question-txt" className="text-xs text-slate-100 font-extrabold leading-relaxed text-left">
              {shuffledQuizzes[currentQuizIndex].question}
            </p>

            {/* MCQ grid structured exactly in double borders */}
            <div className="grid grid-cols-1 gap-2">
              {shuffledQuizzes[currentQuizIndex].options.map((opt, optIdx) => {
                const isSelected = selectedQuizIdx === optIdx;
                const isCorrect = optIdx === shuffledQuizzes[currentQuizIndex].correctIndex;
                const showCorrect = quizAnswered && isCorrect;
                const showWrong = quizAnswered && isSelected && !isCorrect;

                return (
                  <button
                    key={optIdx}
                    id={`mcq-option-${optIdx}`}
                    disabled={quizAnswered}
                    onClick={() => handleQuickChallengeSubmission(optIdx)}
                    className={`w-full text-left p-2.5 text-[11px] font-bold rounded-xl border-2 transition duration-150 flex items-center justify-between ${
                      !quizAnswered 
                        ? 'bg-[#0c162d] border-[#182d5a] hover:border-amber-400 text-slate-200 hover:bg-[#112144]' 
                        : showCorrect 
                          ? 'bg-emerald-950/80 border-emerald-555 border-emerald-500 text-emerald-300 font-black' 
                          : showWrong 
                            ? 'bg-red-950/80 border-red-555 border-red-500 text-red-300 font-black animate-shake' 
                            : 'bg-slate-950/30 border-slate-900 opacity-40 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="w-5 h-5 rounded-md bg-[#16274c] text-center border border-[#21396b] text-amber-400 font-black text-xs mr-3 flex items-center justify-center shrink-0 uppercase">
                        {['A', 'B', 'C', 'D'][optIdx]}
                      </span>
                      <span className="leading-snug text-left">{opt}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            
            {/* Answer Explanation facts box */}
            {quizAnswered && (
              <div id="quiz-explanation-box" className="p-3 bg-[#030814] rounded-xl text-[10px] text-slate-400 border border-[#14254b] leading-relaxed text-left">
                <span className="font-extrabold text-emerald-400 text-[11px] block mb-0.5">💡 Explicación Histórica:</span>
                {shuffledQuizzes[currentQuizIndex].explanation}
              </div>
            )}
          </div>

          {/* Action progress next */}
          {quizAnswered && (
            <button
              id="quiz-continue-btn"
              onClick={advanceToNextQuickQuiz}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-amber-950 font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 uppercase"
            >
              Continuar Trivia <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* RETO PRÁCTICO SORTS MODULE */}
        <div id="practical-reto-module" className="bg-[#070e1b]/80 border-2 border-[#122347] rounded-3xl p-4 flex flex-col justify-between space-y-3 shadow-lg relative">
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-[#122347]">
            <span className="font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">🛡️ Reto Práctico</span>
            <span className="text-[10px] bg-emerald-950/85 border border-emerald-500/30 px-2 py-0.5 rounded-full text-emerald-300 font-black font-mono">+80 XP</span>
          </div>

          <div className="flex-1 space-y-2 text-left">
            <h4 className="text-xs font-black text-slate-200 uppercase tracking-wide">Cronología de los Padres de la Patria</h4>
            <p className="text-[10px] text-slate-400 italic leading-snug">
              Ordena de menor a mayor año de natalicio para resolver la fórmula de La Trinitaria:
            </p>

            {/* Custom crafted collector cards stack */}
            <div className="grid grid-cols-3 gap-2 py-1">
              {foundersOrder.map((f, i) => (
                <div 
                  key={f.id}
                  id={`founder-sort-${f.id}`}
                  className="bg-[#0b1429] border-2 border-[#172c5a] p-1.5 rounded-xl flex flex-col items-center justify-between text-center relative shadow-[0_4px_10px_rgba(0,0,0,0.5)] group hover:border-amber-400 transition-all"
                >
                  {/* Avatar graphic background styled exactly as collector card */}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#05132d] to-[#1a386d] border-2 border-amber-500/80 flex items-center justify-center shadow-inner select-none relative overflow-hidden shrink-0">
                    <img 
                      src={f.imageUrl} 
                      alt={f.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover relative z-10" 
                    />
                    <div className="absolute inset-0 bg-[#0f172a] opacity-35" />
                  </div>
                  
                  <div className="mt-1.5">
                    <h5 className="font-extrabold text-[#f1f5f9] text-[10px] tracking-tight leading-none truncate w-16">{f.name}</h5>
                    <span className="text-[8px] text-slate-500 font-mono block mt-0.5">{foundersSolved ? `${f.birth}` : '???'}</span>
                  </div>

                  {/* Actions lateral triangular button triggers */}
                  {!foundersSolved && (
                    <div className="flex gap-1.5 justify-center items-center mt-1 w-full bg-[#050c18] py-1 rounded-md border border-[#14254b]">
                      <button
                        id={`move-left-${f.id}`}
                        disabled={i === 0}
                        onClick={() => shiftFounderIndex(i, 'left')}
                        className={`text-[8px] font-black w-4.5 h-4 px-0.5 flex items-center justify-center rounded transition border ${
                          i === 0 
                            ? 'bg-[#03060c] border-transparent text-slate-800 cursor-not-allowed' 
                            : 'bg-[#15274d] border-[#223a6d] text-slate-200 hover:bg-emerald-500/20'
                        }`}
                        title="Mover Izquierda"
                      >
                        ◀
                      </button>
                      <button
                        id={`move-right-${f.id}`}
                        disabled={i === foundersOrder.length - 1}
                        onClick={() => shiftFounderIndex(i, 'right')}
                        className={`text-[8px] font-black w-4.5 h-4 px-0.5 flex items-center justify-center rounded transition border ${
                          i === foundersOrder.length - 1 
                            ? 'bg-[#03060c] border-transparent text-slate-800 cursor-not-allowed' 
                            : 'bg-[#15274d] border-[#223a6d] text-slate-200 hover:bg-emerald-500/20'
                        }`}
                        title="Mover Derecha"
                      >
                        ▶
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Slot indicator slots beneath cards precisely like screenshot */}
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono font-black text-[#10b981]">
              <div className="bg-[#051a11] border border-[#0d3f27] py-0.5 rounded-md"> Slot 1 </div>
              <div className="bg-[#051a11] border border-[#0d3f27] py-0.5 rounded-md"> Slot 2 </div>
              <div className="bg-[#051a11] border border-[#0d3f27] py-0.5 rounded-md"> Slot 3 </div>
            </div>
          </div>

          <div className="pt-1 select-none">
            {foundersSolved ? (
              <button
                id="reset-founders-puzzle"
                onClick={resetFoundersPuzzle}
                className="w-full py-2 bg-[#092218] hover:bg-[#123826] text-emerald-400 font-extrabold text-xs rounded-xl border border-emerald-500/30 text-center uppercase"
              >
                ✓ RETO RESUELTO (Reiniciar)
              </button>
            ) : (
              <button
                id="verify-founders-btn"
                onClick={handleVerifyFoundersSort}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 via-emerald-555 to-teal-600 hover:brightness-110 text-white font-extrabold text-xs rounded-xl shadow-[0_4px_12px_rgba(16,185,129,0.3)] transition text-center uppercase border border-emerald-400/20"
              >
                Verificar Posiciones
              </button>
            )}
          </div>
        </div>

        {/* ESTACIÓN DE MINIJUEGOS ARCADE PANEL */}
        <div id="minigames-arcade-module" className="bg-[#070e1b]/80 border-2 border-indigo-500/40 rounded-3xl p-4 flex flex-col justify-between space-y-3.5 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-[#122347]">
            <span className="font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">🕹️ Estación de Minijuegos</span>
            <span className="text-[10px] bg-indigo-950/85 border border-indigo-500/30 px-2 py-0.5 rounded-full text-indigo-300 font-extrabold font-mono">3 Modalidades</span>
          </div>

          <div className="flex-grow space-y-2.5 text-left flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-black text-slate-200">Desafíos Interactivos de Sociales</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-1">
                Haz clic en el nombre de cualquier juego para lanzar un desafío interactivo inmediato:
              </p>
            </div>

            {/* List of Game Names (Launchers only - no inline gameplay, as requested) */}
            <div className="space-y-2 font-sans">
              {/* Game 1: Jigsaw Puzzle */}
              <button
                id="launch-puzzle-btn"
                onClick={() => { playSound.click(); setPuzzleActive(true); }}
                className="w-full p-2.5 bg-[#0b1429] hover:bg-indigo-950/40 border border-[#172c5a] hover:border-indigo-400 rounded-xl flex items-center justify-between text-left group transition duration-150"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🧩</span>
                  <div>
                    <span className="font-extrabold text-[11px] text-slate-200 block group-hover:text-white">Rompecabezas Histórico</span>
                    <span className="text-[8px] text-slate-500 block">Restaura la Puerta del Conde</span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                  +120 XP
                </span>
              </button>

              {/* Game 2: Word Guess */}
              <button
                id="launch-wordguess-btn"
                onClick={() => { playSound.click(); setWordGuessActive(true); }}
                className="w-full p-2.5 bg-[#0b1429] hover:bg-indigo-950/40 border border-[#172c5a] hover:border-indigo-400 rounded-xl flex items-center justify-between text-left group transition duration-150"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🔤</span>
                  <div>
                    <span className="font-extrabold text-[11px] text-slate-200 block group-hover:text-white">Adivina la Palabra Cívica</span>
                    <span className="text-[8px] text-slate-500 block">Ahorcado de los Padres de la Patria</span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                  +100 XP
                </span>
              </button>

              {/* Game 3: Google Maps Explorer */}
              <button
                id="launch-googlemaps-btn"
                onClick={() => { playSound.click(); setActiveLocation('zona_colonial'); }}
                className="w-full p-2.5 bg-[#0b1429] hover:bg-emerald-950/20 border border-[#172c5a] hover:border-emerald-500 rounded-xl flex items-center justify-between text-left group transition duration-150"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🧭</span>
                  <div>
                    <span className="font-extrabold text-[11px] text-slate-250 block group-hover:text-emerald-305">Google Maps: Zona Colonial</span>
                    <span className="text-[8px] text-slate-500 block">Ruta GPS satelital interactiva</span>
                  </div>
                </div>
                <span className="text-[9px] bg-amber-950 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                  +15 XP/Hito
                </span>
              </button>
            </div>
          </div>
        </div>

      </footer>

      {/* ================= 5. GLOBAL CHAT COMPONENT AND TABS BAR ================= */}
      <footer id="bottom-navigation-bar" className="bg-[#040812] border-t-2 border-[#101c36] p-3 flex flex-col md:flex-row justify-between items-center gap-4 relative z-20">
        
        {/* Interactive Simulated Global Chat Module */}
        <div id="global-chat-container" className="flex items-center gap-2.5 w-full md:w-[410px] bg-[#020610] border-2 border-[#152851] rounded-2xl p-2 relative">
          
          <div className="w-8 h-8 rounded-full bg-[#1b2a4a] flex items-center justify-center text-lg shadow-inner border border-amber-500/30 shrink-0">
            💬
          </div>

          <div className="flex-grow max-h-16 overflow-y-auto pr-1 space-y-1 scrollbar text-left">
            <span className="text-[9px] font-black text-cyan-400 block tracking-wider leading-none mb-1">CHAT GLOBAL</span>
            {chatMessages.slice(-2).map((msg) => (
              <div key={msg.id} className="text-[10px] leading-snug">
                <span className="font-extrabold text-amber-400 mr-1.5">[{msg.sender}]:</span>
                <span className="text-slate-300 font-semibold">{msg.content}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChatMessage} className="flex gap-1 items-center flex-shrink-0">
            <input
              id="chat-global-input"
              type="text"
              maxLength={45}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="bg-[#050c18] border-2 border-[#162955] rounded-xl px-2 py-1 text-[10px] w-28 focus:outline-none focus:border-amber-400 text-slate-100"
              placeholder="Hablar..."
            />
            <button
              id="send-chat-submit"
              type="submit"
              className="p-1 px-2.5 bg-amber-550 bg-amber-500 hover:bg-amber-400 rounded-xl text-amber-950 font-black text-[10px] uppercase hover:scale-105 transition-all flex items-center gap-0.5"
            >
              Enviar
            </button>
          </form>
        </div>

        {/* Global Nav Tabs Deck with Gloss visual layers */}
        <div id="tabs-deck" className="flex flex-wrap gap-2.5 select-none justify-center">
          {[
            { id: 'misiones', title: 'Inicio', icon: '🏠', tabVal: 'misiones', colorClass: 'bg-blue-600 border-blue-400 text-white' },
            { id: 'misiones_list', title: 'Misiones', icon: '📜', tabVal: 'misiones', colorClass: null },
            { id: 'aprender', title: 'Aprender', icon: '📖', tabVal: 'aprender', colorClass: null },
            { id: 'desafios', title: 'Desafíos', icon: '⚔️', tabVal: 'desafios', colorClass: null },
            { id: 'logros', title: 'Logros', icon: '🏅', tabVal: 'logros', colorClass: null }
          ].map((tab) => {
            const isSelected = activeTab === tab.tabVal;
            const customActive = tab.id === 'misiones' && !activeTab; // highlight home as default

            return (
              <button
                key={tab.id}
                onClick={() => { playSound.click(); setActiveTab(tab.tabVal as any); }}
                className={`px-4 py-2 border-2 rounded-2xl text-[11px] font-black font-sans uppercase transition-all duration-150 flex items-center gap-1.5 shadow-[1px_2px_0_#050c19] hover:scale-102 ${
                  isSelected || customActive
                    ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white border-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                    : 'bg-[#0b1429] border-[#182d5c] hover:border-[#2b4c97] text-slate-300'
                }`}
              >
                <span>{tab.icon}</span> {tab.title}
              </button>
            );
          })}
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* ================================= OVERLAYS ============================== */}
      {/* ========================================================================= */}

      {/* Tab Modals overlay wrapper */}
      {activeTab && (
        <TabScreens
          activeTab={activeTab}
          userState={userState}
          onClose={() => setActiveTab(null)}
          onGainRewards={(xp, coins, key) => awardUserRewards(xp, coins, key)}
          onStartQuest={(name, category) => {
            triggerNotification(`📖 Campaña Iniciada: ${name}`);
            incrementDailyTaskProgress('events');
          }}
        />
      )}

      {/* Active Landmark mini-games explorer model */}
      {activeLocation && (
        <LocationExplorers
          locationId={activeLocation}
          locationName={activeLocation === 'zona_colonial' ? 'Zona Colonial' : activeLocation === 'fortaleza' ? 'Fortaleza Ozama' : activeLocation === 'parque_nacional' ? 'Parque Nacional' : 'Congreso Nacional'}
          onClose={() => setActiveLocation(null)}
          onGainRewards={(xp, coins, key) => awardUserRewards(xp, coins, key)}
          onCompleteMission={(type) => incrementDailyTaskProgress(type)}
        />
      )}

      {/* Grand Adventure Campaign Modal */}
      {adventureActive && (
        <AdventureModal
          onClose={() => setAdventureActive(false)}
          onGainRewards={(xp, coins) => awardUserRewards(xp, coins)}
          onCompleteEvent={() => incrementDailyTaskProgress('events')}
        />
      )}

      {/* Cosmetics Mercaditos Shop overlay */}
      {shopActive && (
        <TiendaModal
          userState={userState}
          onClose={() => setShopActive(false)}
          onBuyItem={(id, costType, costValue, skinName) => handleItemPurchaseInApp(id, costType, costValue, skinName)}
        />
      )}

      {/* General Settings options overlay model */}
      {settingsActive && (
        <AjustesModal
          userState={userState}
          onClose={() => setSettingsActive(false)}
          onUpdateName={(name) => updatePlayerName(name)}
          onResetProgress={resetEntireGameProfileValue}
        />
      )}

      {/* Interactive Civics Jigsaw Puzzle Overlay */}
      {puzzleActive && (
        <PuzzleGame 
          userState={userState}
          onClose={() => setPuzzleActive(false)}
          onGainRewards={(xp, coins, key) => {
            awardUserRewards(xp, coins, key);
            incrementDailyTaskProgress('challenges');
          }}
          onUseCoffee={handleConsumeCoffee}
        />
      )}

      {/* Interactive Word Guess Hangman Overlay */}
      {wordGuessActive && (
        <WordGuessGame 
          userState={userState}
          onClose={() => setWordGuessActive(false)}
          onGainRewards={(xp, coins, key) => {
            awardUserRewards(xp, coins, key);
            incrementDailyTaskProgress('challenges');
          }}
          onUseCoffee={handleConsumeCoffee}
        />
      )}

      {/* Interactive Historical Characters Memory Matching Overlay */}
      {memoryActive && (
        <MemoryGame 
          userState={userState}
          onClose={() => setMemoryActive(false)}
          onGainRewards={(xp, coins, key) => {
            awardUserRewards(xp, coins, key);
            incrementDailyTaskProgress('challenges');
          }}
          onUseCoffee={handleConsumeCoffee}
        />
      )}

    </div>
  );
}
