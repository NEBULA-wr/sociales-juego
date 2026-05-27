import React, { useState, useEffect } from 'react';
import { playSound } from './AudioEngine';
import { Award, Trophy, Info, Heart, RefreshCw, CheckCircle2, ShieldAlert, Flame, Shield, BookOpen, Shuffle, HelpCircle, ArrowLeft, Trash2 } from 'lucide-react';
import { UserState } from '../types';

interface WordGuessGameProps {
  userState: UserState;
  onClose: () => void;
  onGainRewards: (xp: number, coins: number, knowledgeKey?: 'history' | 'geography' | 'civics' | 'economy' | 'culture') => void;
  onUseCoffee: () => void;
}

interface TriviaWord {
  hint: string;
  word: string;
  category: 'Historia' | 'Cultura' | 'Cívica';
  explanation: string;
  imgUrl: string;
  blankedWord: string;
  choices: string[];
}

const TRIVIA_POOL: TriviaWord[] = [
  {
    word: 'DUARTE',
    category: 'Historia',
    hint: 'Padre de la Patria, ideó y fundó clandestinamente la sociedad secreta "La Trinitaria" en 1838 para propagar la doctrina de soberanía nacional.',
    explanation: 'Juan Pablo Duarte consagró toda su juventud, patriotismo genuino y la fortuna familiar para forjar una nación dominicana totalmente independiente.',
    imgUrl: 'https://i.pinimg.com/736x/8e/09/0e/8e090e43fbe73f6d4d93e5c9e817ca3c.jpg',
    blankedWord: 'D _ A R T _',
    choices: ['DUARTE', 'DUARTO', 'DUERTE', 'DOARTE']
  },
  {
    word: 'SANCHEZ',
    category: 'Historia',
    hint: 'Prócer y mártir nacional. Tomó la jefatura operativa tras el destierro del fundador e izó la primera Bandera Dominicana en el Baluarte del Conde.',
    explanation: 'Francisco del Rosario Sánchez proclamó la República Dominicana la noche del 27 de febrero de 1844 con audacia de hierro inmortal.',
    imgUrl: 'https://i.pinimg.com/736x/3c/54/6f/3c546ffa217d5dda4de001221f133b57.jpg',
    blankedWord: 'S _ N C H _ Z',
    choices: ['SANCHEZ', 'SANCHES', 'SANCHIS', 'SENCHEZ']
  },
  {
    word: 'MELLA',
    category: 'Historia',
    hint: 'Militar sumamente intrépido de la Trinitaria que disparó el glorioso trabucazo en la Puerta de la Misericordia, forzando la acción libertadora.',
    explanation: 'Ramón Matías Mella guió a los patriotas indecisos en la medianoche del 27 de febrero de 1844, sellando el grito sagrado de libertad con valentía y pólvora.',
    imgUrl: 'https://i.pinimg.com/736x/8c/4f/52/8c4f52e93cb7dd25519b754f81985e08.jpg',
    blankedWord: 'M _ L L _',
    choices: ['MELLA', 'MALLA', 'MILLA', 'MELIA']
  },
  {
    word: 'LUPERON',
    category: 'Historia',
    hint: 'Héroe indiscutible de origen humilde apodado la "Espada de la Restauración", líder del movimiento armado patriótico contra la anexión colonial a España.',
    explanation: 'Gregorio Luperón defendió con fuego guerrillero, principios inquebrantables y patriotismo indómito la soberanía de la República Dominicana.',
    imgUrl: 'https://i.pinimg.com/736x/32/f6/74/32f67456ed1402532328c4e7061b5797.jpg',
    blankedWord: 'L _ P _ R O N',
    choices: ['LUPERON', 'LUPERAN', 'LUPERUM', 'LUBERON']
  },
  {
    word: 'ESPAILLAT',
    category: 'Cívica',
    hint: 'Intelectual dominicano ilustre y presidente civilista ejemplar, consagrado eternamente a la pulcritud moral y decencia de la administración pública.',
    explanation: 'Ulises Francisco Espaillat fue un modelo de gobernación democrática y cívica, priorizando el decoro nacional frente a las apetencias feudales.',
    imgUrl: 'https://i.pinimg.com/736x/0d/2b/1b/0d2b1b8e416c799510334ae08eea9060.jpg',
    blankedWord: 'E S P _ _ L L A T',
    choices: ['ESPAILLAT', 'ESPAILLAC', 'ESPALLADA', 'ESTAILLAT']
  },
  {
    word: 'ESCUDO',
    category: 'Cívica',
    hint: 'Símbolo patrio heráldico solemne que exhibe la Biblia abierta en el versículo Juan 8:32 rodeado del laurel de la inmortalidad y palmas de victoria.',
    explanation: 'El Escudo de la República Dominicana es el único escudo nacional del mundo que presenta oficialmente las sagradas escrituras en su centro.',
    imgUrl: 'https://i.pinimg.com/736x/1c/36/a6/1c36a63a8e9687c27b7fcf5a977811a7.jpg',
    blankedWord: 'E _ C _ D O',
    choices: ['ESCUDO', 'ESCUTO', 'ESCUDU', 'EXCUDO']
  },
  {
    word: 'BANDERA',
    category: 'Cívica',
    hint: 'Lienzo sagrado y tricolor patrio compuesto por una cruz blanca central y cuadrantes alternados de color azul ultramar y rojo bermellón.',
    explanation: 'Nuestra gloriosa Bandera Dominicana fue concebida intelectualmente por Juan Pablo Duarte e hilada por Concepción Bona y María Trinidad Sánchez.',
    imgUrl: 'https://i.pinimg.com/736x/99/6f/26/996f26f2cfdf5768406369d8932c06ea.jpg',
    blankedWord: 'B _ N D _ R A',
    choices: ['BANDERA', 'BANDERAS', 'VALERA', 'VANDERA']
  },
  {
    word: 'ALTAR',
    category: 'Cultura',
    hint: 'Santuario de mármol blanco ubicado en el histórico Parque Independencia donde descansan las gloriosas cenizas de Duarte, Sánchez y Mella.',
    explanation: 'El Altar de la Patria conmemora perpetuamente el reposo solemne de la trilogía nacional de fundadores de la República Dominicana.',
    imgUrl: 'https://i.pinimg.com/736x/e4/19/76/e41976447a9b95d6ace3322b04bddfba.jpg',
    blankedWord: 'A _ T _ R',
    choices: ['ALTAR', 'ALTAS', 'ASTAR', 'ALTORES']
  },
  {
    word: 'TRINITARIA',
    category: 'Historia',
    hint: 'Sociedad patriótica revolucionaria secreta fundada el 16 de julio de 1838 en Santo Domingo para instruir intelectualmente las acciones de soberanía.',
    explanation: 'La Trinitaria operaba con células clandestinas selectivas de tres miembros, forjando el glorioso despertar del ideal emancipador de Quisqueya.',
    imgUrl: 'https://i.pinimg.com/1200x/2c/61/50/2c6150268c7f7e5d524e5fc97f06d3c1.jpg',
    blankedWord: 'T R _ N _ T _ R _ A',
    choices: ['TRINITARIA', 'TRINITARIO', 'TRINIDAD', 'TRIMURTI']
  }
];

interface ScrambledLetter {
  id: number;
  letter: string;
  used: boolean;
}

export const WordGuessGame: React.FC<WordGuessGameProps> = ({ 
  userState, 
  onClose, 
  onGainRewards,
  onUseCoffee
}) => {
  const [showCover, setShowCover] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState<TriviaWord>(TRIVIA_POOL[0]);
  const [gameMode, setGameMode] = useState<'classic' | 'anagram' | 'fill_blank'>('classic');
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [mistakes, setMistakes] = useState(0);

  // Mode 1: Classic Keyboard state
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);

  // Mode 2: Anagram (Scrambled) states
  const [anagramPool, setAnagramPool] = useState<ScrambledLetter[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<ScrambledLetter[]>([]);

  // Mode 3: Fill the Blank / Options states
  const [wrongChoices, setWrongChoices] = useState<string[]>([]);

  const MAX_MISTAKES = 5;

  // Initialize and select a random word + game mode
  const initGame = () => {
    playSound.click();
    
    // Pick a random card
    const available = TRIVIA_POOL.filter(t => t.word !== currentQuestion?.word);
    const selected = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : TRIVIA_POOL[Math.floor(Math.random() * TRIVIA_POOL.length)];
    
    // Select one of the three game modes randomly
    const modes: ('classic' | 'anagram' | 'fill_blank')[] = ['classic', 'anagram', 'fill_blank'];
    const chosenMode = modes[Math.floor(Math.random() * modes.length)];

    setCurrentQuestion(selected);
    setGameMode(chosenMode);
    setGameState('playing');
    setMistakes(0);
    setGuessedLetters([]);
    setSelectedLetters([]);
    setWrongChoices([]);

    // Initialize anagram state if chosen
    if (chosenMode === 'anagram') {
      const letters = selected.word.split('');
      const scrambled = letters
        .map((l, i) => ({ id: i, letter: l, used: false }))
        .sort(() => Math.random() - 0.5);
      setAnagramPool(scrambled);
    }
  };

  useEffect(() => {
    if (!showCover) {
      initGame();
    }
  }, [showCover]);

  // Handle rewards
  const triggerVictory = () => {
    setGameState('won');
    playSound.success();
    let finalXp = 100;
    let finalCoins = 120;
    if (userState.hasAmuletoLuperon) {
      finalXp = Math.round(finalXp * 1.25);
    }
    if (userState.unlockedSkins.includes('mochila_larimar')) {
      finalCoins = Math.round(finalCoins * 1.10);
    }
    onGainRewards(finalXp, finalCoins, 'history');
  };

  // --- MODE 1: CLASSIC INPUT ---
  const handleLetterGuess = (letter: string) => {
    if (gameState !== 'playing' || gameMode !== 'classic') return;
    if (guessedLetters.includes(letter)) return;

    const updatedGuesses = [...guessedLetters, letter];
    setGuessedLetters(updatedGuesses);

    const isCorrect = currentQuestion.word.includes(letter);
    if (isCorrect) {
      playSound.coin();
      const allGuessed = Array.from(currentQuestion.word).every(char => 
        char === ' ' || updatedGuesses.includes(char)
      );
      if (allGuessed) {
        triggerVictory();
      }
    } else {
      playSound.error();
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (nextMistakes >= MAX_MISTAKES) {
        setGameState('lost');
      }
    }
  };

  // --- MODE 2: ANAGRAM CLICK SELECTION ---
  const handleAnagramLetterClick = (item: ScrambledLetter) => {
    if (gameState !== 'playing' || gameMode !== 'anagram' || item.used) return;

    playSound.click();
    // Add to selection
    const updatedSelected = [...selectedLetters, item];
    setSelectedLetters(updatedSelected);

    // Mark as used
    setAnagramPool(prev => prev.map(p => p.id === item.id ? { ...p, used: true } : p));

    // Check if fully assembled
    if (updatedSelected.length === currentQuestion.word.length) {
      const spelling = updatedSelected.map(s => s.letter).join('');
      if (spelling === currentQuestion.word) {
        triggerVictory();
      } else {
        // Punish mistake
        playSound.error();
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);

        if (nextMistakes >= MAX_MISTAKES) {
          setGameState('lost');
        } else {
          // Auto-reset selection after a delay or instantly to allow player to retry
          alert(`❌ El orden de las letras es incorrecto ("${spelling}"). Reintenta con paciencia.`);
          // Reset anagram choices
          setSelectedLetters([]);
          setAnagramPool(prev => prev.map(p => ({ ...p, used: false })));
        }
      }
    }
  };

  // Remove the last selected letter in Anagram mode
  const handleRemoveLastAnagramLetter = () => {
    if (gameState !== 'playing' || gameMode !== 'anagram' || selectedLetters.length === 0) return;
    
    playSound.click();
    const copy = [...selectedLetters];
    const removedItem = copy.pop();
    setSelectedLetters(copy);
    
    if (removedItem) {
      setAnagramPool(prev => prev.map(p => p.id === removedItem.id ? { ...p, used: false } : p));
    }
  };

  // Reset entire selection in Anagram mode
  const handleResetAnagramLetters = () => {
    if (gameState !== 'playing' || gameMode !== 'anagram') return;
    playSound.click();
    setSelectedLetters([]);
    setAnagramPool(prev => prev.map(p => ({ ...p, used: false })));
  };


  // --- MODE 3: FILL IN THE BLANK OPTIONS ---
  const handleOptionChoice = (choice: string) => {
    if (gameState !== 'playing' || gameMode !== 'fill_blank') return;
    if (wrongChoices.includes(choice)) return;

    if (choice === currentQuestion.word) {
      triggerVictory();
    } else {
      playSound.error();
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setWrongChoices([...wrongChoices, choice]);

      if (nextMistakes >= MAX_MISTAKES) {
        setGameState('lost');
      }
    }
  };

  // --- LIFELINE: COFFEE SANTO DOMINGO ---
  const handleUseCoffeeInWordGuess = () => {
    if (gameState !== 'playing') return;
    const coffeeAvailable = userState.coffeeCount || 0;
    if (coffeeAvailable <= 0) {
      playSound.error();
      alert('☕ ¡No te queda Café Santo Domingo! Adquiérelo en los Mercaditos de la Tienda para recibir ráfagas de ingenio.');
      return;
    }

    if (gameMode === 'classic') {
      const lettersInWord = Array.from(currentQuestion.word) as string[];
      const unrevealedLetters = lettersInWord.filter(char => char !== ' ' && !guessedLetters.includes(char));

      if (unrevealedLetters.length > 0) {
        const randomUnrevealedLetter = unrevealedLetters[Math.floor(Math.random() * unrevealedLetters.length)];
        onUseCoffee();
        playSound.success();
        handleLetterGuess(randomUnrevealedLetter);
        alert(`☕ ¡Sorbete Criollo! El aroma del café ha activado tu memoria histórica revelando la letra "${randomUnrevealedLetter}" en el panel.`);
      } else {
        alert('¡Todas las letras ya han sido reveladas!');
      }
    } 
    else if (gameMode === 'anagram') {
      // Find the next correct letter needed in sequence
      const nextCorrectLetterIdx = selectedLetters.length;
      if (nextCorrectLetterIdx < currentQuestion.word.length) {
        const targetLetter = currentQuestion.word[nextCorrectLetterIdx];
        // Find one unused matching letter inside anagram pool
        const matchingUnused = anagramPool.find(item => item.letter === targetLetter && !item.used);
        if (matchingUnused) {
          onUseCoffee();
          playSound.success();
          handleAnagramLetterClick(matchingUnused);
          alert(`☕ ¡Aroma de Sabiduría! El café te ha revelado y colocado automáticamente el siguiente caracter correcto: "${targetLetter}".`);
        } else {
          alert('No se pudo ordenar automáticamente la letra.');
        }
      }
    } 
    else if (gameMode === 'fill_blank') {
      // Eliminate one incorrect option
      const wrongOptions = currentQuestion.choices.filter(c => c !== currentQuestion.word && !wrongChoices.includes(c));
      if (wrongOptions.length > 0) {
        const toEliminate = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
        onUseCoffee();
        playSound.success();
        setWrongChoices([...wrongChoices, toEliminate]);
        alert(`☕ ¡Café Santo Domingo! El estímulo intelectual del café ha descartado una opción falsa para ti: "${toEliminate}".`);
      } else {
        alert('Ya has descartado las opciones posibles de descarte.');
      }
    }
  };

  const alphabet = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

  // 1. SUSPENSE COVER SCREEN
  if (showCover) {
    return (
      <div id="wordguess-cover-bg" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4">
        <div className="w-full max-w-xl bg-[#080c17] border-2 border-indigo-700 rounded-3xl shadow-[0_0_35px_rgba(54,83,20,0.15)] overflow-hidden flex flex-col p-6 text-center space-y-6 relative">
          
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-white to-blue-600" />
          
          <div className="flex justify-center pt-3">
            <div className="p-4 bg-slate-900 border border-indigo-500 rounded-full animate-pulse shadow-lg">
              <BookOpen className="w-12 h-12 text-indigo-550" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-black text-indigo-400 bg-indigo-950/40 border border-indigo-500/20 px-3.5 py-1 rounded-full uppercase tracking-wider inline-block">
              La Cripta Filológica de Quisqueya
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 uppercase tracking-tight font-sans">
              Descifra el Legado Patrio 🇩🇴
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Descubre las palabras, próceres y baluartes más trascendentales de la gesta dominicana a través de tres modalidades aleatorias de juego filológico interactivo.
            </p>
          </div>

          <div className="bg-slate-950 p-4 border border-slate-900 rounded-2xl text-left space-y-2.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold block">TRES MODOS DINÁMICOS DETALLE:</span>
            <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside font-medium">
              <li>⌨️ <strong className="text-indigo-400">Criptograma</strong>: Descifra letras de la palabra incógnita.</li>
              <li>🌀 <strong className="text-amber-400">Desordenada</strong>: Empareja y ordena las letras dispersas.</li>
              <li>🕳️ <strong className="text-emerald-400">Completa con Huecos</strong>: Escoge la ortografía histórica verídica.</li>
              <li>Recompensas: <strong className="text-yellow-400 font-bold">+100 XP y +120 RD$ monedas</strong>.</li>
            </ul>
          </div>

          <div className="flex gap-3 justify-center pt-2">
            <button
              id="start-wordguess-tactical"
              onClick={() => { playSound.success(); setShowCover(false); }}
              className="px-8 py-3.5 bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-600 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg hover:scale-103 active:scale-97 flex items-center justify-center gap-2 border border-indigo-500/30"
            >
              <Flame className="w-4 h-4 text-white" />
              INICIAR CRIPTOGRAFÍA PATRIA
            </button>
            <button
              onClick={() => { playSound.click(); onClose(); }}
              className="px-5 py-3.5 bg-slate-900 override-click hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase rounded-xl border border-slate-850"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="word-guess-modal-bg" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 overflow-y-auto">
      <div id="word-game-container" className="w-full max-w-3xl bg-[#090f20] border-2 border-indigo-500/40 rounded-3xl shadow-[0_0_40px_rgba(99,102,241,0.25)] flex flex-col my-4 max-h-[95vh] overflow-y-auto justify-between">
        
        {/* Header bar */}
        <div className="p-4 border-b border-indigo-500/20 bg-slate-950 flex justify-between items-center px-6">
          <div className="flex items-center gap-3 text-left">
            <span className="text-2xl">
              {gameMode === 'classic' ? '⌨️' : gameMode === 'anagram' ? '🌀' : '🕳️'}
            </span>
            <div>
              <h3 className="font-sans font-black text-indigo-300 tracking-wider text-xs md:text-sm uppercase leading-none">
                Glosario de la Soberanía ({gameMode === 'classic' ? 'Criptograma' : gameMode === 'anagram' ? 'Letras Desordenadas' : 'Completa la Palabra'})
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 leading-none font-medium">Conectando palabras, rostros y hazañas patrias</p>
            </div>
          </div>
          <button
            id="wordguess-close-btn"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-black p-1 bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors w-8 h-8 flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        {/* Stats strip */}
        <div className="bg-[#050c18] px-6 py-2.5 border-b border-slate-900 flex justify-between text-xs font-mono text-slate-350 items-center">
          <span className="flex items-center gap-1.5 font-bold">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> 
            FALLOS: {mistakes} / {MAX_MISTAKES}
          </span>
          <span className="bg-indigo-950 text-indigo-300 border border-indigo-500/30 px-3 py-0.5 rounded-full text-[10px] font-black uppercase">
            Clave: {currentQuestion.category}
          </span>
        </div>

        {/* Game Body Area */}
        <div className="p-5 flex-1 overflow-y-auto flex flex-col justify-around space-y-5">
          
          {/* Main Visual Display: PORTRAIT IMAGE and DESCRIPTION side by side */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch bg-slate-950/80 p-4 border border-slate-900 rounded-2xl">
            {/* Visual Portrait */}
            <div className="md:col-span-4 aspect-[4/5] md:aspect-auto md:h-40 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 relative shadow-2xl shrink-0 flex items-center justify-center">
              <img 
                src={currentQuestion.imgUrl} 
                alt={currentQuestion.word} 
                className="w-full h-full object-cover select-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-85" />
              <span className="absolute bottom-2 left-2 bg-indigo-950/90 border border-indigo-400/30 text-[9px] font-black text-indigo-300 px-2 py-0.5 rounded uppercase font-mono tracking-widest">
                Retrato Oficial
              </span>
            </div>

            {/* Description Card */}
            <div className="md:col-span-8 flex flex-col justify-center text-left space-y-2">
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-black flex items-center gap-1">
                <Info className="w-3 h-3 text-indigo-400" /> DESCRIPCIÓN ILUSTRATIVA:
              </span>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-bold">
                {currentQuestion.hint}
              </p>
              <div className="pt-1.5 border-t border-slate-900/60 flex items-center justify-between">
                <span className="text-[9px] text-slate-500 font-mono">Dificultad: Criolla</span>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Identifica lo que ves</span>
              </div>
            </div>
          </div>

          {/* Interactive Input Displays based on MODE */}
          
          {/* DISPLAY 1: CLASSIC WORD BLANK TILES */}
          {gameMode === 'classic' && (
            <div className="flex flex-wrap gap-1.5 justify-center py-2">
              {currentQuestion.word.split('').map((char, index) => {
                const isRevealed = guessedLetters.includes(char) || gameState === 'lost';
                return (
                  <span 
                    key={index}
                    className={`w-9 h-11 sm:w-11 sm:h-13 flex items-center justify-center rounded-lg font-mono text-sm sm:text-lg font-black border-2 transition-all ${
                      char === ' '
                        ? 'border-transparent w-4 sm:w-6'
                        : isRevealed
                          ? 'bg-[#0f1d3a] border-indigo-400 text-indigo-200 scale-102 shadow-[0_0_12px_rgba(99,102,241,0.25)]'
                          : 'bg-[#080d19] border-slate-850 text-transparent'
                    }`}
                  >
                    {isRevealed ? char : ''}
                  </span>
                );
              })}
            </div>
          )}

          {/* DISPLAY 2: ANAGRAM SELECTION TILES */}
          {gameMode === 'anagram' && (
            <div className="space-y-4">
              {/* Output Target slots */}
              <div className="flex flex-wrap gap-1.5 justify-center py-2 bg-[#040915] rounded-xl p-3 border border-slate-900/40">
                {currentQuestion.word.split('').map((char, index) => {
                  const filledItem = selectedLetters[index];
                  return (
                    <div 
                      key={index}
                      className={`w-9 h-11 sm:w-11 sm:h-13 flex flex-col items-center justify-center rounded-lg font-mono text-sm sm:text-lg font-black border-2 transition-all ${
                        filledItem
                          ? 'bg-[#1e1e38] border-amber-500/60 text-amber-300'
                          : 'bg-slate-950 border-slate-900 text-slate-700'
                      }`}
                    >
                      {filledItem ? filledItem.letter : '_'}
                    </div>
                  );
                })}
              </div>

              {/* Scrambled source pool */}
              {gameState === 'playing' && (
                <div className="space-y-3">
                  <div className="text-[9px] text-slate-550 font-mono uppercase tracking-widest text-center">
                    Letras de la respuesta (haz clic para ordenar):
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {anagramPool.map((item) => (
                      <button
                        key={item.id}
                        disabled={item.used}
                        onClick={() => handleAnagramLetterClick(item)}
                        className={`w-10 h-10 sm:w-12 sm:h-12 border rounded-xl font-mono text-sm sm:text-base font-black flex items-center justify-center transition-all select-none shadow-md ${
                          item.used
                            ? 'bg-slate-950 border-slate-950 text-slate-800 scale-90 cursor-not-allowed opacity-30'
                            : 'bg-gradient-to-br from-[#1d2d54] to-[#0d162d] border-indigo-500/40 text-indigo-150 hover:border-amber-500/40 hover:text-amber-300 hover:scale-[1.08]'
                        }`}
                      >
                        {item.letter}
                      </button>
                    ))}
                  </div>

                  {/* Actions for Anagram */}
                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      onClick={handleRemoveLastAnagramLetter}
                      disabled={selectedLetters.length === 0}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-350 disabled:text-slate-750 disabled:bg-slate-950 rounded-lg text-xs font-bold border border-slate-850 flex items-center gap-1.5 transition-all"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Borrar última
                    </button>
                    <button
                      onClick={handleResetAnagramLetters}
                      disabled={selectedLetters.length === 0}
                      className="px-3.5 py-1.5 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 disabled:text-slate-755 disabled:bg-transparent rounded-lg text-xs font-bold border border-rose-900/30 flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Reiniciar Orden
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DISPLAY 3: FILL IN THE BLANKS AND SPELLING CARDS */}
          {gameMode === 'fill_blank' && (
            <div className="space-y-5 py-2">
              {/* Clue with blanked missing slots */}
              <div className="text-center">
                <span className="text-[9px] font-mono text-teal-400 tracking-widest uppercase block mb-1">Completa el hueco patriótico:</span>
                <span className="font-mono text-xl sm:text-2xl font-black text-teal-350 tracking-wider bg-slate-950/70 border border-slate-900 px-5 py-2 rounded-2xl inline-block shadow-inner">
                  {currentQuestion.blankedWord}
                </span>
              </div>

              {/* Choices Buttons array */}
              {gameState === 'playing' && (
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  {currentQuestion.choices.map((choice) => {
                    const isMismatched = wrongChoices.includes(choice);
                    return (
                      <button
                        key={choice}
                        disabled={isMismatched}
                        onClick={() => handleOptionChoice(choice)}
                        className={`p-4 text-center rounded-2xl font-sans font-black text-xs sm:text-sm transition-all border outline-none cursor-pointer flex flex-col justify-center items-center shadow-md select-none ${
                          isMismatched 
                            ? 'bg-rose-950/10 border-rose-950 text-rose-800 line-through cursor-not-allowed scale-95 opacity-55' 
                            : 'bg-[#122347] border-indigo-500/30 text-indigo-100 hover:bg-indigo-900/80 hover:border-teal-500/40 hover:scale-[1.03] hover:text-white active:scale-97'
                        }`}
                      >
                        <span className="text-slate-400 text-[8px] font-mono uppercase tracking-widest mb-1 block">Opción</span>
                        <span className="tracking-wide text-[13px]">{choice}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}


          {/* Real Cafe Santo Domingo Utility section */}
          {gameState === 'playing' && (
            <div className="bg-slate-950/60 p-3.5 border border-slate-900 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs w-full max-w-md mx-auto">
              <div className="flex gap-3 items-center text-left">
                <span className="text-2xl">☕</span>
                <div>
                  <h5 className="font-extrabold text-slate-200 text-xs sm:text-sm">Café Santo Domingo</h5>
                  <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Ayuda disponible: {userState.coffeeCount || 0} termos.</p>
                </div>
              </div>
              <button
                id="use-coffee-wordguess"
                onClick={handleUseCoffeeInWordGuess}
                className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-yellow-950 rounded-xl font-black uppercase transition text-xs sm:self-center shrink-0 shadow-lg"
              >
                {gameMode === 'fill_blank' ? 'Descartar Opción Falsa' : 'Revelar Siguiente Letra'}
              </button>
            </div>
          )}

          {/* Game States details */}
          {gameState === 'won' && (
            <div id="wordguess-win-card" className="bg-emerald-950/20 border-2 border-emerald-500 p-5 rounded-2xl text-center space-y-3.5 animate-fade-in max-w-lg mx-auto">
              <div className="flex justify-center"><Trophy className="w-12 h-12 text-emerald-400" /></div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-emerald-300 uppercase tracking-widest text-base leading-none">¡Enigma Resuelto de la Libertad!</h4>
                <p className="text-xs sm:text-sm text-slate-400 font-mono tracking-widest uppercase mt-2">RESPUESTA CORRECTA: <span className="text-emerald-400 font-black">{currentQuestion.word}</span></p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-2 px-1">{currentQuestion.explanation}</p>
              </div>

              {/* Awarded displays */}
              <div className="bg-slate-950 p-3 border border-slate-900 rounded-xl flex justify-around text-xs sm:text-sm font-mono font-bold">
                <span className="text-amber-400">+{userState.unlockedSkins.includes('mochila_larimar') ? '132' : '120'} RD$</span>
                <span className="text-indigo-400">+{userState.hasAmuletoLuperon ? '125' : '100'} XP</span>
              </div>
            </div>
          )}

          {/* Game State Lose */}
          {gameState === 'lost' && (
            <div id="wordguess-lose-card" className="bg-rose-950/20 border-2 border-rose-500 p-5 rounded-2xl text-center space-y-3.5 animate-fade-in max-w-lg mx-auto">
              <div className="flex justify-center"><ShieldAlert className="w-12 h-12 text-rose-500" /></div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-rose-300 uppercase tracking-widest text-base leading-none">¡Descifre Fallido! El tiempo corre</h4>
                <p className="text-xs sm:text-sm text-slate-400 font-mono tracking-widest uppercase mt-2">RESPUESTA ERA: <span className="text-rose-400 font-black">{currentQuestion.word}</span></p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-2 px-1">{currentQuestion.explanation}</p>
              </div>
            </div>
          )}

          {/* Keyboard inputs for CLASSIC mode */}
          {gameState === 'playing' && gameMode === 'classic' && (
            <div className="space-y-1.5 sm:space-y-2 w-full max-w-2xl mx-auto p-1 bg-transparent">
              {/* Row 1 */}
              <div className="flex justify-center gap-1 sm:gap-1.5">
                {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((letter) => {
                  const guessed = guessedLetters.includes(letter);
                  return (
                    <button
                      key={letter}
                      id={`letter-btn-${letter}`}
                      onClick={() => handleLetterGuess(letter)}
                      disabled={guessed}
                      className={`flex-1 h-9 sm:h-11 rounded-lg font-mono text-xs sm:text-sm font-black transition-all border outline-none cursor-pointer flex items-center justify-center shadow-md select-none ${
                        guessed 
                          ? 'bg-slate-950 border-slate-900 text-slate-700 cursor-not-allowed scale-95' 
                          : 'bg-[#122347] border-indigo-500/40 text-indigo-100 hover:bg-indigo-900 hover:border-indigo-300 hover:scale-[1.05] hover:text-white active:scale-95 shadow-md'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
              
              {/* Row 2 */}
              <div className="flex justify-center gap-1 sm:gap-1.5">
                {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'].map((letter) => {
                  const guessed = guessedLetters.includes(letter);
                  return (
                    <button
                      key={letter}
                      id={`letter-btn-${letter}`}
                      onClick={() => handleLetterGuess(letter)}
                      disabled={guessed}
                      className={`flex-1 h-9 sm:h-11 rounded-lg font-mono text-xs sm:text-sm font-black transition-all border outline-none cursor-pointer flex items-center justify-center shadow-md select-none ${
                        guessed 
                          ? 'bg-slate-950 border-slate-900 text-slate-700 cursor-not-allowed scale-95' 
                          : 'bg-[#122347] border-indigo-500/40 text-indigo-100 hover:bg-indigo-900 hover:border-indigo-300 hover:scale-[1.05] hover:text-white active:scale-95 shadow-md'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {/* Row 3 */}
              <div className="flex justify-center gap-1 sm:gap-1.5 px-[8%]">
                {['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((letter) => {
                  const guessed = guessedLetters.includes(letter);
                  return (
                    <button
                      key={letter}
                      id={`letter-btn-${letter}`}
                      onClick={() => handleLetterGuess(letter)}
                      disabled={guessed}
                      className={`flex-1 h-9 sm:h-11 rounded-lg font-mono text-xs sm:text-sm font-black transition-all border outline-none cursor-pointer flex items-center justify-center shadow-md select-none ${
                        guessed 
                          ? 'bg-slate-950 border-slate-900 text-slate-700 cursor-not-allowed scale-95' 
                          : 'bg-[#122347] border-indigo-500/40 text-indigo-100 hover:bg-indigo-900 hover:border-indigo-300 hover:scale-[1.05] hover:text-white active:scale-95 shadow-md'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom control row when game is over (won/lost) */}
          {gameState !== 'playing' && (
            <div className="flex gap-3 justify-center pb-2">
              <button 
                id="wordguess-play-again"
                onClick={initGame}
                className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-650 text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase rounded-xl transition flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Jugar de Nuevo
              </button>
              <button
                id="wordguess-close-play-again"
                onClick={() => { playSound.click(); onClose(); }}
                className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-850 font-black text-xs sm:text-sm uppercase rounded-xl transition cursor-pointer"
              >
                Cerrar Reto
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
