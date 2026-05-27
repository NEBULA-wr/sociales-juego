import React, { useState, useEffect } from 'react';
import { playSound } from './AudioEngine';
import { Sparkles, Eye, RefreshCw, Trophy, Clock, Flame, Compass, Star, ChevronRight, Check } from 'lucide-react';
import { UserState } from '../types';

interface PuzzleGameProps {
  userState: UserState;
  onClose: () => void;
  onGainRewards: (xp: number, coins: number, knowledgeKey?: 'history' | 'geography' | 'civics' | 'economy' | 'culture') => void;
  onUseCoffee: () => void;
}

interface LevelConfig {
  id: number;
  name: string;
  difficulty: string;
  gridSize: number;
  image: string;
  title: string;
  description: string;
  rewardXp: number;
  rewardCoins: number;
}

const PUZZLE_LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Nivel 1: El Juramento",
    difficulty: "Fácil (2x2)",
    gridSize: 2,
    image: "https://i.pinimg.com/1200x/2c/61/50/2c6150268c7f7e5d524e5fc97f06d3c1.jpg",
    title: "El Juramento de los Trinitarios",
    description: "La chispa fundacional de La Trinitaria donde Juan Pablo Duarte y sus valientes compañeros sellaron con su fe el juramento sagrado de la soberanía dominicana.",
    rewardXp: 80,
    rewardCoins: 100
  },
  {
    id: 2,
    name: "Nivel 2: La Proclamación",
    difficulty: "Medio (3x3)",
    gridSize: 3,
    image: "https://i.pinimg.com/736x/e4/19/76/e41976447a9b95d6ace3322b04bddfba.jpg",
    title: "La Gloriosa Puerta del Conde",
    description: "La noche estelar del 27 de febrero de 1844, Francisco del Rosario Sánchez ondea por primera vez triunfante el lienzo tricolor nacional.",
    rewardXp: 120,
    rewardCoins: 150
  },
  {
    id: 3,
    name: "Nivel 3: Batalla Inmortal",
    difficulty: "Difícil (4x4)",
    gridSize: 4,
    image: "https://i.pinimg.com/736x/1c/36/a6/1c36a63a8e9687c27b7fcf5a977811a7.jpg",
    title: "La Gesta del 30 de Marzo",
    description: "Héroes del Cibao defienden con fiereza incalculable, cañones, machetes y coraje supremo la recién nacida soberanía nacional.",
    rewardXp: 180,
    rewardCoins: 220
  },
  {
    id: 4,
    name: "Nivel 4: Cuna de la Libertad",
    difficulty: "Experto (5x5)",
    gridSize: 5,
    image: "https://i.pinimg.com/736x/99/6f/26/996f26f2cfdf5768406369d8932c06ea.jpg",
    title: "La Restauración de la República",
    description: "El Gral. Gregorio Luperón al mando de campesinos y patriotas indómitos lucha para restaurar la bandera tricolor y purgar la anexión española.",
    rewardXp: 250,
    rewardCoins: 300
  }
];

export const PuzzleGame: React.FC<PuzzleGameProps> = ({ 
  userState, 
  onClose, 
  onGainRewards,
  onUseCoffee
}) => {
  const [showCover, setShowCover] = useState(true);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(2); // Default to level 2 medium
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedTileIndex, setSelectedTileIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const selectedLevel = PUZZLE_LEVELS.find(l => l.id === selectedLevelId) || PUZZLE_LEVELS[1];
  const gridSize = selectedLevel.gridSize;
  const imageSrc = selectedLevel.image;

  // Initialize and shuffle the puzzle based on currently selected level
  const initGame = (levelId = selectedLevelId) => {
    playSound.click();
    setIsSolved(false);
    setMoves(0);
    setTime(0);
    setSelectedTileIndex(null);

    const targetLevel = PUZZLE_LEVELS.find(l => l.id === levelId) || PUZZLE_LEVELS[1];
    const computedGridSize = targetLevel.gridSize;
    const totalTiles = computedGridSize * computedGridSize;
    const correctOrder = Array.from({ length: totalTiles }, (_, i) => i);

    // Shuffle tiles. Ensure it's not already in correct order
    let shuffled: number[] = [];
    let attempts = 0;
    do {
      shuffled = [...correctOrder].sort(() => Math.random() - 0.5);
      attempts++;
    } while (isCorrect(shuffled, correctOrder) && attempts < 100);

    setTiles(shuffled);
  };

  useEffect(() => {
    if (!showCover) {
      initGame();
    }
  }, [showCover, selectedLevelId]);

  // Timer effect
  useEffect(() => {
    if (showCover || isSolved) return;
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [showCover, isSolved]);

  const isCorrect = (tempTiles: number[], order: number[]) => {
    return tempTiles.every((val, idx) => val === order[idx]);
  };

  const handleTileClick = (index: number) => {
    if (isSolved) return;
    playSound.click();

    if (selectedTileIndex === null) {
      setSelectedTileIndex(index);
    } else {
      if (selectedTileIndex === index) {
        setSelectedTileIndex(null);
        return;
      }

      // Swap tiles
      const nextTiles = [...tiles];
      const temp = nextTiles[selectedTileIndex];
      nextTiles[selectedTileIndex] = nextTiles[index];
      nextTiles[index] = temp;

      setTiles(nextTiles);
      setMoves((prev) => prev + 1);
      setSelectedTileIndex(null);

      // Verify solved state
      const totalTiles = gridSize * gridSize;
      const correctOrder = Array.from({ length: totalTiles }, (_, i) => i);
      if (isCorrect(nextTiles, correctOrder)) {
        setIsSolved(true);
        playSound.success();
        let finalXp = selectedLevel.rewardXp;
        let finalCoins = selectedLevel.rewardCoins;
        if (userState.hasAmuletoLuperon) {
          finalXp = Math.round(finalXp * 1.25);
        }
        if (userState.unlockedSkins.includes('mochila_larimar')) {
          finalCoins = Math.round(finalCoins * 1.10);
        }
        onGainRewards(finalXp, finalCoins, 'history');
      }
    }
  };

  // Helper option: Use Coffee to automatically place 1 misplaced item
  const handleUseCoffeeInPuzzle = () => {
    if (showCover || isSolved) return;
    const coffeeAvailable = userState.coffeeCount || 0;
    if (coffeeAvailable <= 0) {
      playSound.error();
      alert('☕ ¡No te queda Café Santo Domingo! Adquiérelo en los Mercaditos de la Tienda para recibir agilidad mental.');
      return;
    }

    // Find first misplaced piece and swap it to its correct index
    let swapSourceIdx = -1;
    let swapTargetIdx = -1;

    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] !== i) {
        swapSourceIdx = i; // This position has a wrong tile
        swapTargetIdx = tiles.indexOf(i); // Find where correct tile is
        break;
      }
    }

    if (swapSourceIdx !== -1 && swapTargetIdx !== -1) {
      onUseCoffee();
      playSound.success();

      const nextTiles = [...tiles];
      const temp = nextTiles[swapSourceIdx];
      nextTiles[swapSourceIdx] = nextTiles[swapTargetIdx];
      nextTiles[swapTargetIdx] = temp;

      setTiles(nextTiles);
      setMoves(prev => prev + 1);

      // Verify solved state
      const totalTiles = gridSize * gridSize;
      const correctOrder = Array.from({ length: totalTiles }, (_, i) => i);
      if (isCorrect(nextTiles, correctOrder)) {
        setIsSolved(true);
        playSound.success();
        let finalXp = selectedLevel.rewardXp;
        let finalCoins = selectedLevel.rewardCoins;
        if (userState.hasAmuletoLuperon) {
          finalXp = Math.round(finalXp * 1.25);
        }
        if (userState.unlockedSkins.includes('mochila_larimar')) {
          finalCoins = Math.round(finalCoins * 1.10);
        }
        onGainRewards(finalXp, finalCoins, 'history');
      } else {
        alert('☕ ¡Sorbete Criollo de Café Energizante! El rompecabezas se ha ordenado parcialmente al colocar una pieza en su posición perfecta.');
      }
    } else {
      alert('¡Todas las piezas ya están en sus posiciones correctas!');
    }
  };

  // Helper to format seconds
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 1. SUSPENSE PORTADA / COVER PAGE SETUP WITH LEVEL SELECTION
  if (showCover) {
    return (
      <div id="puzzle-cover-bg" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 overflow-y-auto">
        <div className="w-full max-w-2xl bg-[#080d19] border-2 border-amber-600 rounded-3xl shadow-[0_0_35px_rgba(217,119,6,0.15)] overflow-hidden flex flex-col p-6 text-center space-y-5 relative my-4">
          
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-white to-blue-600" />
          
          <div className="flex justify-between items-center pb-2 border-b border-amber-500/10">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-500" />
              <span className="text-[11px] font-mono font-black text-amber-500 uppercase tracking-wider">
                Misión de la Libertad: Reconstrucción
              </span>
            </div>
            <button
              onClick={() => { playSound.click(); onClose(); }}
              className="text-slate-400 hover:text-white font-bold text-xs px-2 py-1 bg-slate-900 rounded-lg"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 uppercase tracking-tight font-sans">
              La Clave de la Libertad 🗝️
            </h2>
            <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              Selecciona un nivel de dificultad y restaura las obras de arte patrióticas que ilustran el nacimiento, combate y consolidación de la soberanía de Quisqueya.
            </p>
          </div>

          {/* Level Configuration Selection Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {PUZZLE_LEVELS.map((lvl) => {
              const isSelected = selectedLevelId === lvl.id;
              return (
                <div
                  key={lvl.id}
                  onClick={() => { playSound.click(); setSelectedLevelId(lvl.id); }}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex gap-3 items-center ${
                    isSelected 
                      ? 'bg-amber-950/40 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)] scale-[1.02]' 
                      : 'bg-slate-950/80 border-slate-900 hover:border-slate-800'
                  }`}
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-800 flex-shrink-0 relative">
                    <img 
                      src={lvl.image} 
                      alt={lvl.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[8px] font-mono text-center text-amber-500 py-0.5 font-bold uppercase">
                      {lvl.gridSize}x{lvl.gridSize}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center sm:items-start">
                      <h3 className="font-bold text-slate-200 text-xs truncate">{lvl.name}</h3>
                      <span className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded font-black uppercase ${
                        lvl.id === 1 ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800/20' :
                        lvl.id === 2 ? 'bg-blue-900/40 text-blue-400 border border-blue-800/20' :
                        lvl.id === 3 ? 'bg-amber-900/40 text-amber-400 border border-amber-800/20' :
                        'bg-red-900/40 text-red-500 border border-red-800/20'
                      }`}>
                        {lvl.difficulty}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">{lvl.title}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-[9px] font-mono text-slate-500 font-bold">
                      <span className="text-amber-400">+{lvl.rewardCoins} RD$</span>
                      <span>•</span>
                      <span className="text-emerald-400">+{lvl.rewardXp} XP</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-950 p-4 border border-slate-900 rounded-2xl text-left space-y-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase font-black block">Detalles de la Misión Seleccionada:</span>
            <h4 className="text-xs font-black text-amber-400 uppercase tracking-tight">{selectedLevel.title}</h4>
            <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-medium">
              {selectedLevel.description}
            </p>
          </div>

          <div className="flex gap-3 justify-center pt-2">
            <button
              id="start-puzzle-tactical"
              onClick={() => { playSound.success(); setShowCover(false); }}
              className="px-8 py-3.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg hover:scale-103 active:scale-97 flex items-center justify-center gap-2 border border-amber-500/20"
            >
              <Flame className="w-4 h-4 text-white" />
              INICIAR RECONSTRUCCIÓN HISTÓRICA
            </button>
            <button
              onClick={() => { playSound.click(); onClose(); }}
              className="px-5 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase rounded-xl border border-slate-850"
            >
              Cerrar reto
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="puzzle-modal-bg" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 overflow-y-auto">
      <div id="puzzle-game-container" className="w-full max-w-2xl bg-[#090f20] border-2 border-emerald-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-4 max-h-[95vh]">
        
        {/* Header bar */}
        <div className="p-4 border-b border-emerald-500/20 bg-slate-950 flex justify-between items-center px-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧩</span>
            <div>
              <h3 className="font-sans font-bold text-emerald-350 tracking-wider text-sm uppercase">
                {selectedLevel.name}
              </h3>
              <p className="text-[10px] text-slate-400">Reconstruye: {selectedLevel.title}</p>
            </div>
          </div>
          <button
            id="puzzle-close-btn"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-bold p-1 bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors w-7 h-7 flex items-center justify-center text-xs"
          >
            ✕
          </button>
        </div>

        {/* Level Quick Selector Inside Board */}
        {!isSolved && (
          <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-900 flex flex-wrap gap-1.5 justify-center items-center">
            <span className="text-[10px] font-mono text-slate-500 uppercase font-black mr-2">Nivel:</span>
            {PUZZLE_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => {
                  setSelectedLevelId(lvl.id);
                  initGame(lvl.id);
                }}
                className={`px-3 py-1 text-[10px] rounded-full font-bold uppercase transition-all ${
                  selectedLevelId === lvl.id 
                    ? 'bg-amber-500 text-slate-950 font-black' 
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {lvl.id} ({lvl.gridSize}x{lvl.gridSize})
              </button>
            ))}
          </div>
        )}

        {/* Game Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 flex flex-col justify-between">
          
          {/* Top Panel Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-950 p-2 text-center rounded-xl border border-slate-900 font-mono">
              <div className="text-[9px] text-slate-500 uppercase">TIEMPO</div>
              <div className="text-sm font-black text-slate-200 flex items-center justify-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {formatTime(time)}
              </div>
            </div>
            <div className="bg-slate-950 p-2 text-center rounded-xl border border-slate-900 font-mono">
              <div className="text-[9px] text-slate-500 uppercase">MOVIMIENTOS</div>
              <div className="text-sm font-black text-emerald-400 mt-0.5">{moves}</div>
            </div>
            <div className="bg-slate-950 p-2 text-center rounded-xl border border-slate-900 font-mono">
              <div className="text-[9px] text-slate-500 uppercase">CAFÉ ENERGIZANTE</div>
              <div className="text-sm font-black text-yellow-500 mt-0.5">
                {userState.coffeeCount || 0} ☕
              </div>
            </div>
          </div>

          {/* Interactive Board Wrapper */}
          <div className="flex flex-col items-center justify-center gap-4 py-2">
            
            {!isSolved ? (
              <div className="relative">
                {/* Dynamically Sized Grid Board */}
                <div 
                  id="puzzle-board" 
                  className="grid gap-1 bg-slate-900 p-2.5 rounded-2xl border-2 border-emerald-500/20 shadow-inner w-[280px] h-[280px] sm:w-[340px] sm:h-[340px]"
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  }}
                >
                  {tiles.map((tileValue, tileIdx) => {
                    const row = Math.floor(tileValue / gridSize);
                    const col = tileValue % gridSize;
                    const isSelected = selectedTileIndex === tileIdx;
                    const inCorrectSpot = tileValue === tileIdx;

                    const percentageX = gridSize > 1 ? (col / (gridSize - 1)) * 100 : 0;
                    const percentageY = gridSize > 1 ? (row / (gridSize - 1)) * 100 : 0;

                    return (
                      <button
                        key={tileIdx}
                        id={`puzzle-tile-${tileIdx}`}
                        onClick={() => handleTileClick(tileIdx)}
                        className={`relative aspect-square rounded-lg overflow-hidden border transition-all duration-150 flex-shrink-0 cursor-pointer ${
                          isSelected 
                            ? 'ring-4 ring-amber-400 border-amber-400 scale-[1.03] z-10' 
                            : inCorrectSpot
                              ? 'border-emerald-500/40 opacity-100 ring-2 ring-emerald-500/20'
                              : 'border-slate-800 hover:border-slate-600 hover:scale-[1.01]'
                        }`}
                        style={{
                          backgroundImage: `url('${imageSrc}')`,
                          backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                          backgroundPosition: `${percentageX}% ${percentageY}%`,
                          backgroundRepeat: 'no-repeat',
                        }}
                      >
                        <span className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          inCorrectSpot ? 'bg-emerald-500 shadow-md shadow-emerald-500/20' : 'bg-rose-500'
                        }`} />
                        
                        <span className="absolute top-1 left-1 bg-black/60 text-[9px] text-slate-300 font-mono font-bold px-1 rounded">
                          {tileIdx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Shimmer/Overlay if preview clicked */}
                {showPreview && (
                  <div 
                    onClick={() => setShowPreview(false)}
                    className="absolute inset-0 bg-contain bg-center rounded-2xl border-2 border-emerald-500 shadow-2xl cursor-pointer"
                    style={{ backgroundImage: `url('${imageSrc}')` }}
                  >
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-slate-950/95 border border-slate-700 font-bold px-4 py-1.5 rounded-full text-xs text-slate-300">
                        Haga click para volver al juego
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
                   /* Success Panel Screen with the Unveiled painting */
              <div id="puzzle-victory-panel" className="text-center space-y-4 max-w-sm mx-auto">
                <div className="relative rounded-2xl overflow-hidden border-4 border-emerald-500 shadow-2xl aspect-video w-[300px] sm:w-[340px] mx-auto">
                  <img 
                    src={imageSrc} 
                    alt={selectedLevel.title} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-center">
                    <span className="font-bold text-xs text-emerald-300 uppercase tracking-widest flex items-center justify-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> ¡PATRIOTA RESTAURADO!
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-center">
                  <h4 className="text-base font-bold text-amber-200">{selectedLevel.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans px-2">
                    {selectedLevel.description}
                  </p>
                </div>

                {/* Claim rewards row */}
                <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-900 flex justify-around items-center text-xs font-mono font-bold w-full">
                  <div className="text-amber-400 text-center">
                    <div className="text-[9px] text-slate-500">ORO</div>
                    <span>+{userState.unlockedSkins.includes('mochila_larimar') ? Math.round(selectedLevel.rewardCoins * 1.10) : selectedLevel.rewardCoins} RD$</span>
                  </div>
                  <div className="text-emerald-400 text-center">
                    <div className="text-[9px] text-slate-500">EXPERIENCIA</div>
                    <span>+{userState.hasAmuletoLuperon ? Math.round(selectedLevel.rewardXp * 1.25) : selectedLevel.rewardXp} XP</span>
                  </div>
                  <div className="text-cyan-400 text-center">
                    <div className="text-[9px] text-slate-500">HISTORIA</div>
                    <span>+20%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Instruction tooltip / toggles / Custom Coffee Usage */}
            {!isSolved && (
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  id="puzzle-preview-btn"
                  onClick={() => { playSound.click(); setShowPreview(!showPreview); }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs border border-slate-800 hover:border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4 text-emerald-400" />
                  {showPreview ? 'Ocultar Guía' : 'Ver Guía del Monumento'}
                </button>
                <button
                  id="puzzle-reset-btn"
                  onClick={() => initGame()}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs border border-slate-800 hover:border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4 text-amber-400" />
                  Reiniciar Piezas
                </button>
                
                {/* Real Cafe Santo Domingo Integration */}
                <button
                  id="puzzle-coffee-usage-btn"
                  onClick={handleUseCoffeeInPuzzle}
                  className="px-4 py-2 bg-yellow-550/15 hover:bg-yellow-550/25 text-yellow-400 rounded-xl text-xs border border-yellow-500/20 transition-colors flex items-center gap-1.5 font-bold uppercase"
                >
                  <span>☕ Usar Café Santo Domingo ({userState.coffeeCount || 0})</span>
                </button>
              </div>
            )}
          </div>

          {/* Button actions footer footer */}
          <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-900 flex justify-between items-center gap-4">
            <span className="text-[10px] text-slate-400 max-w-[240px] text-left leading-normal">
              {!isSolved 
                ? 'Consejo: El Café Santo Domingo coloca automáticamente la primera pieza incorrecta en la ranura perfecta.'
                : '¡Bravo! Excelente récord de resolución.'}
            </span>
            {isSolved ? (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    playSound.click();
                    setShowCover(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl"
                >
                  Cambiar Nivel
                </button>
                <button
                  id="puzzle-claim-and-close"
                  onClick={() => {
                    playSound.success();
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg hover:scale-103"
                >
                  Volver al Mapamundi
                </button>
              </div>
            ) : (
              <button
                onClick={() => { playSound.click(); onClose(); }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cerrar Reto
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
