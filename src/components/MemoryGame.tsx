import React, { useState, useEffect } from 'react';
import { playSound } from './AudioEngine';
import { Sparkles, HelpCircle, Eye, RefreshCw, Trophy, Award, Clock, Flame, Shield, HelpCircle as HelpIcon } from 'lucide-react';
import { UserState } from '../types';

interface MemoryGameProps {
  userState: UserState;
  onClose: () => void;
  onGainRewards: (xp: number, coins: number, knowledgeKey?: 'history' | 'geography' | 'civics' | 'economy' | 'culture') => void;
  onUseCoffee: () => void;
}

interface MemoryCard {
  uniqueId: string;
  charId: string;
  name: string;
  role: string;
  imgUrl: string;
  isFlipped: boolean;
  isMatched: boolean;
}

// Historical figures Pool for dynamically generated matching sets
const HERO_POOL = [
  {
    id: 'duarte',
    name: 'Juan Pablo Duarte',
    role: 'Patricio e Ideólogo',
    imgUrl: 'https://i.pinimg.com/736x/8e/09/0e/8e090e43fbe73f6d4d93e5c9e817ca3c.jpg'
  },
  {
    id: 'sanchez',
    name: 'Francisco R. Sánchez',
    role: 'Héroe de la Bandera',
    imgUrl: 'https://i.pinimg.com/736x/3c/54/6f/3c546ffa217d5dda4de001221f133b57.jpg'
  },
  {
    id: 'mella',
    name: 'M. Ramón Mella',
    role: 'Héroe del Trabucazo',
    imgUrl: 'https://i.pinimg.com/736x/8c/4f/52/8c4f52e93cb7dd25519b754f81985e08.jpg'
  },
  {
    id: 'luperon',
    name: 'Gral. Gregorio Luperón',
    role: 'Espada de la Restauración',
    imgUrl: 'https://i.pinimg.com/736x/32/f6/74/32f67456ed1402532328c4e7061b5797.jpg'
  },
  {
    id: 'espaillat',
    name: 'Ulises F. Espaillat',
    role: 'Civilista y Pensador',
    imgUrl: 'https://i.pinimg.com/736x/0d/2b/1b/0d2b1b8e416c799510334ae08eea9060.jpg'
  },
  {
    id: 'polanco',
    name: 'Rosa Duarte',
    role: 'Heroína y Cronista',
    imgUrl: 'https://i.pinimg.com/736x/da/50/dd/da50dd0dd7294cee4384dca5dbc27af1.jpg'
  },
  {
    id: 'rodriguez',
    name: 'Gral. Santiago Rodríguez',
    role: 'Iniciador del Capotillo',
    imgUrl: 'https://i.pinimg.com/736x/1b/28/de/1b28de2ec5a531f545a82b65f7d3734d.jpg'
  },
  {
    id: 'salcedo',
    name: 'Rafael L. Trujillo',
    role: 'Dictador y Presidente',
    imgUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Rafael_Trujillo_en_1930.jpg'
  },
  {
    id: 'm_trinidad',
    name: 'María Trinidad Sánchez',
    role: 'Confeccionó la Bandera',
    imgUrl: 'https://i.pinimg.com/736x/bc/ab/03/bcab0375fa88cfba3bcb0d437bb92982.jpg'
  },
  {
    id: 's_ureña',
    name: 'Salomé Ureña',
    role: 'Educadora y Poetisa Patria',
    imgUrl: 'https://i.pinimg.com/1200x/2f/39/ea/2f39eac04ad5b2789e7429799891c9b1.jpg'
  },
  {
    id: 'c_bona',
    name: 'Concepción Bona',
    role: 'Co-creadora de la Bandera',
    imgUrl: 'https://i.pinimg.com/736x/e2/34/ef/e234ef86a57f382162ced0d7ff974c1c.jpg'
  }
];

export const MemoryGame: React.FC<MemoryGameProps> = ({
  userState,
  onClose,
  onGainRewards,
  onUseCoffee
}) => {
  // Splash cover screen with suspense and action
  const [showCover, setShowCover] = useState(true);
  
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);

  // Initialize and shuffle a highly dynamic 16-card set
  const initGame = () => {
    playSound.click();
    setIsSolved(false);
    setMoves(0);
    setTime(0);
    setSelectedIndexes([]);

    const currentUnlocked = userState.unlockedHeroes || ['duarte', 'sanchez', 'mella'];
    const unlockedPool = HERO_POOL.filter(hero => currentUnlocked.includes(hero.id));
    const lockedPool = HERO_POOL.filter(hero => !currentUnlocked.includes(hero.id));
    
    const selected = [];
    const availableUnlocked = [...unlockedPool];
    while (selected.length < 8 && availableUnlocked.length > 0) {
      const idx = Math.floor(Math.random() * availableUnlocked.length);
      selected.push(availableUnlocked[idx]);
      availableUnlocked.splice(idx, 1);
    }
    
    const availableLocked = [...lockedPool];
    while (selected.length < 8 && availableLocked.length > 0) {
      const idx = Math.floor(Math.random() * availableLocked.length);
      selected.push(availableLocked[idx]);
      availableLocked.splice(idx, 1);
    }

    // Double to make pairs (16 cards total)
    const doubleList = [...selected, ...selected].map((c, idx) => ({
      uniqueId: `${c.id}-${idx}`,
      charId: c.id,
      name: c.name,
      role: c.role,
      imgUrl: c.imgUrl,
      isFlipped: false,
      isMatched: false
    }));

    // Random shuffle
    const shuffled = doubleList.sort(() => Math.random() - 0.5);
    setCards(shuffled);
  };

  useEffect(() => {
    initGame();
  }, [showCover]);

  // Timer effect
  useEffect(() => {
    if (showCover || isSolved) return;
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [showCover, isSolved]);

  const handleCardClick = (idx: number) => {
    if (showCover || isSolved || isFlashing || cards[idx].isFlipped || cards[idx].isMatched) return;
    if (selectedIndexes.length >= 2) return;

    playSound.click();
    const newCards = [...cards];
    newCards[idx].isFlipped = true;
    setCards(newCards);

    const nextSelection = [...selectedIndexes, idx];
    setSelectedIndexes(nextSelection);

    if (nextSelection.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = nextSelection;

      if (cards[firstIdx].charId === cards[secondIdx].charId) {
        // Match!
        setTimeout(() => {
          playSound.coin();
          const matchedCards = [...cards];
          matchedCards[firstIdx].isMatched = true;
          matchedCards[secondIdx].isMatched = true;
          setCards(matchedCards);
          setSelectedIndexes([]);

          // Check if resolved
          if (matchedCards.every((c) => c.isMatched)) {
            setIsSolved(true);
            playSound.levelUp();
            let finalXp = 150;
            let finalCoins = 150;
            // Apply Amuleto Luperón multiplier +25% XP
            if (userState.hasAmuletoLuperon) {
              finalXp = Math.round(finalXp * 1.25);
            }
            // Apply Mochila de Larimar multiplier +10% Coins
            if (userState.unlockedSkins.includes('mochila_larimar')) {
              finalCoins = Math.round(finalCoins * 1.10);
            }
            onGainRewards(finalXp, finalCoins, 'history');
          }
        }, 600);
      } else {
        // No match
        setIsFlashing(true);
        setTimeout(() => {
          playSound.error();
          const resetCards = [...cards];
          resetCards[firstIdx].isFlipped = false;
          resetCards[secondIdx].isFlipped = false;
          setCards(resetCards);
          setSelectedIndexes([]);
          setIsFlashing(false);
        }, 1200);
      }
    }
  };

  // Store Café usage handler
  const handleUseCoffeePowerUp = () => {
    if (showCover || isSolved || isFlashing) return;
    const coffeeAvailable = userState.coffeeCount || 0;
    if (coffeeAvailable <= 0) {
      playSound.error();
      alert('☕ ¡No te queda Café Santo Domingo! Adquiérelo en los Mercaditos de la Tienda para recibir destellos tácticos.');
      return;
    }

    onUseCoffee();
    playSound.success();
    setIsFlashing(true);

    // Temp flip all un-matched cards to help player memorize
    const originalCards = cards.map(c => ({ ...c }));
    
    setCards(prev => prev.map(c => c.isMatched ? c : { ...c, isFlipped: true }));

    setTimeout(() => {
      setCards(prev => prev.map((c, idx) => c.isMatched ? c : { ...c, isFlipped: originalCards[idx].isFlipped }));
      setIsFlashing(false);
    }, 1800);
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  // PORTADA / COVER PAGE WITH HIGH SUSPENSE AND ACTION
  if (showCover) {
    return (
      <div id="memory-cover-root" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4">
        <div className="w-full max-w-xl bg-[#080c16] border-2 border-red-700 rounded-3xl shadow-[0_0_40px_rgba(220,38,38,0.2)] overflow-hidden flex flex-col p-6 text-center space-y-6 relative">
          
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-white to-blue-600" />
          
          <div className="flex justify-center pt-3">
            <div className="p-4 bg-slate-900 border border-red-500 rounded-full animate-pulse shadow-lg">
              <Shield className="w-12 h-12 text-red-500" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-black text-red-400 bg-red-950/40 border border-red-500/20 px-3.5 py-1 rounded-full uppercase tracking-wider inline-block">
              Alerta de Seguridad Nacional: Reconquista
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 uppercase tracking-tight font-sans">
              Operación Memoria Patria
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              La historia dominicana es custodiada por héroes y heroínas que defendieron nuestra bandera en el campo táctico. Descubre sus identidades emparejando sus retratos antes de que expire el tiempo operativo.
            </p>
          </div>

          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900 text-left space-y-2.5">
            <span className="text-[10px] font-mono text-emerald-400 tracking-wider uppercase font-black block">REGLAMENTO HISTÓRICO:</span>
            <ul className="text-xs sm:text-sm text-slate-300 space-y-2 list-disc list-inside font-semibold">
              <li>Pares tácticos: <strong className="text-slate-100">8 pares de alta fidelidad</strong> seleccionados dinámicamente de una galería coleccionable de 11 próceres de nuestra patria.</li>
              <li>Recompensa militar: <strong className="text-amber-400">+150 XP y +150 RD$</strong>.</li>
              <li>Consumible compatible: Usa tu <span className="text-yellow-400 font-bold">☕ Café Santo Domingo</span> para activar el destello sensorial y memorizar los rostros.</li>
            </ul>
          </div>

          <div className="flex gap-3 justify-center pt-2">
            <button
              id="start-memory-tactical"
              onClick={() => { playSound.success(); setShowCover(false); }}
              className="px-8 py-3.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg hover:scale-103 active:scale-97 flex items-center justify-center gap-2 border border-red-500/20"
            >
              <Flame className="w-4 h-4 text-white" />
              COMENZAR OPERACIÓN TÁCTICA
            </button>
            <button
              onClick={() => { playSound.click(); onClose(); }}
              className="px-5 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase rounded-xl border border-slate-850"
            >
              Abortar misión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="memory-modal-root" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#080d1a] border-2 border-indigo-500/40 rounded-3xl shadow-[0_0_50px_rgba(99,102,241,0.25)] flex flex-col max-h-[95vh] overflow-hidden">
        
        {/* Header Design */}
        <div className="p-4 border-b border-slate-900 bg-slate-950 flex justify-between items-center px-6">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h3 className="font-extrabold text-slate-200 tracking-wider font-sans uppercase text-xs md:text-sm">
                Archivo de Héroes Restauradores
              </h3>
              <p className="text-[9px] text-slate-500 font-mono tracking-wider">JUEGO DE MEMORIA Y ATENCIÓN COGNITIVA</p>
            </div>
          </div>
          <button 
            id="close-memory-game"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-bold p-1 bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors w-8 h-8 flex items-center justify-center text-xs"
          >
            ✕
          </button>
        </div>

        {/* Stats segment */}
        <div className="bg-[#050912] px-6 py-2 border-b border-slate-900 grid grid-cols-3 text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-400" /> TIEMPO: {formatTime(time)}</span>
          <span className="text-center font-bold text-emerald-400">JUGADAS: {moves}</span>
          <span className="text-right text-yellow-500 font-bold">CAFÉ: {userState.coffeeCount || 0} ☕</span>
        </div>

        {/* Game Area */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-100 flex flex-col justify-between">
          
          {/* Card grid responsive */}
          <div className="grid grid-cols-4 gap-3.5 max-w-2xl mx-auto w-full my-auto">
            {cards.map((card, idx) => {
              const isRevealed = card.isFlipped || card.isMatched;
              return (
                <div
                  key={card.uniqueId}
                  onClick={() => handleCardClick(idx)}
                  className={`relative aspect-[3/4.2] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform border-2 ${
                    card.isMatched
                      ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                      : card.isFlipped
                      ? 'border-indigo-500 shadow-xl'
                      : 'border-[#1b3466]/40 hover:border-red-500/80 bg-slate-950 hover:-translate-y-1'
                  }`}
                >
                  <div className="absolute inset-0 w-full h-full backface-hidden flex flex-col">
                    {isRevealed ? (
                      <div className="w-full h-full relative bg-slate-950 flex flex-col justify-between">
                        <img 
                          src={card.imgUrl} 
                          alt={card.name} 
                          className="w-full h-[68%] object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-[68%] inset-x-0 bottom-0 p-1 bg-slate-900 text-center flex flex-col justify-center leading-none text-slate-100">
                          <h4 className="font-extrabold text-[8px] sm:text-[10px] tracking-tight leading-none truncate text-amber-100">{card.name}</h4>
                          <p className="text-[6.5px] sm:text-[8px] text-slate-400 tracking-normal leading-none mt-0.5 truncate uppercase font-semibold">{card.role}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0c1328] via-[#050a14] to-[#12234a] flex flex-col items-center justify-center p-3 relative hover:brightness-110 transition">
                        {/* Scanning HUD lasers */}
                        <div className="absolute inset-1.5 border border-dashed border-[#1f428a]/20 rounded-lg pointer-events-none" />
                        <div className="absolute w-12 h-12 rounded-full border border-[#1f428a]/25 animate-spin-slow pointer-events-none" />
                        
                        {/* Sophisticated Golden/Cyan Vector Shield */}
                        <svg className="w-8 h-8 text-indigo-400 hover:text-amber-400 transition-colors duration-300 drop-shadow-[0_0_6px_rgba(99,102,241,0.4)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" fill="currentColor" fillOpacity="0.08" />
                          <circle cx="12" cy="11" r="3" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" />
                        </svg>
                        <span className="text-[7.5px] font-mono uppercase tracking-[0.2em] text-indigo-400/85 mt-2 font-black">Historial</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* STORE PURCHASE POWERUP INTEGRATION */}
          {!isSolved && (
            <div className="bg-slate-950/80 p-3 border border-slate-900 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs w-full max-w-md mx-auto mt-6">
              <div className="flex gap-2 items-center text-left">
                <span className="text-xl">☕</span>
                <div>
                  <h5 className="font-bold text-slate-200">Café Santo Domingo</h5>
                  <p className="text-[10px] text-slate-400">Te quedan: {userState.coffeeCount || 0} termos.</p>
                </div>
              </div>
              <button
                id="use-coffee-memory-game"
                onClick={handleUseCoffeePowerUp}
                disabled={isFlashing}
                className="px-4 py-2 bg-yellow-550/20 hover:bg-yellow-550/30 text-yellow-400 border border-yellow-500/30 rounded-xl font-bold uppercase transition text-[10px]"
              >
                Activar Destello Táctico
              </button>
            </div>
          )}

          {/* VICTORY SCREEN */}
          {isSolved && (
            <div id="memory-victory-panel" className="text-center space-y-4 max-w-sm mx-auto mt-4 animate-fade-in">
              <div className="p-4 bg-gradient-to-br from-[#0c2448] to-[#1c3c29] border-2 border-emerald-500 rounded-full w-16 h-16 flex items-center justify-center mx-auto animate-bounce">
                <Trophy className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-base font-bold text-emerald-300">¡OPERACIÓN COMPLETADA!</h4>
                <p className="text-xs text-slate-400">
                  Has restaurado con éxito los rostros de los héroes de la Restauración dominicana y las insignias de honor patrióticas en un excelente tiempo de {moves} intentos totales.
                </p>
              </div>

              {/* Reward payouts display */}
              <div className="bg-slate-950 p-3 border border-slate-900 rounded-2xl flex justify-around text-xs font-mono font-bold">
                <div className="text-amber-500">
                  <div className="text-[9px] text-slate-500">TESORO</div>
                  <span>+{userState.unlockedSkins.includes('mochila_larimar') ? '165' : '150'} RD$</span>
                </div>
                <div className="text-indigo-405">
                  <div className="text-[9px] text-slate-500">HISTORIA</div>
                  <span>+{userState.hasAmuletoLuperon ? '188' : '150'} XP</span>
                </div>
              </div>

              <div className="flex gap-2 justify-center pt-4">
                <button
                  id="claim-close-memory"
                  onClick={() => {
                    playSound.success();
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-750 text-white font-extrabold rounded-xl text-xs uppercase"
                >
                  Regresar a la Capital
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
