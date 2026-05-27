import React, { useState } from 'react';
import { playSound } from './AudioEngine';
import { 
  Compass, Shield, Flag, Check, Award, Flame, BookOpen, AlertCircle, Sparkles
} from 'lucide-react';

interface AdventureModalProps {
  onClose: () => void;
  onGainRewards: (xp: number, coins: number) => void;
  onCompleteEvent: () => void;
}

interface Patriot {
  id: string;
  name: string;
  role: string;
  imgUrl: string;
  clue: string;
  achievement: string;
  successFeedback: string;
}

const PATRIOT_POOL: Patriot[] = [
  {
    id: 'duarte',
    name: 'Juan Pablo Duarte',
    role: 'Ideólogo y Fundador',
    imgUrl: 'https://i.pinimg.com/736x/8e/09/0e/8e090e43fbe73f6d4d93e5c9e817ca3c.jpg',
    clue: 'Es el cerebro intelectual de nuestra independencia. Fundó clandestinamente la sociedad secreta "La Trinitaria" en 1838, propagando ideales santos mediante obras de teatro y entregando toda la fortuna familiar a la causa de la emancipación.',
    achievement: 'Fundar la sociedad secreta clandestina "La Trinitaria" y redactar el Proyecto de Constitución original.',
    successFeedback: '¡Perfecto! Has asignado la obra intelectual a Juan Pablo Duarte, alma y guía ideológica del movimiento.'
  },
  {
    id: 'sanchez',
    name: 'Francisco del Rosario Sánchez',
    role: 'Líder de Acción y Defensor',
    imgUrl: 'https://i.pinimg.com/736x/3c/54/6f/3c546ffa217d5dda4de001221f133b57.jpg',
    clue: 'Asumió la jefatura revolucionaria durante la dura ausencia del fundador. Reunió a los patriotas la histórica noche de febrero, asaltó el Baluarte del Conde e izó con inmenso honor el primer lienzo tricolor dominicano.',
    achievement: 'Liderar militarmente la toma del Baluarte la noche del 27 de febrero e izar la primera bandera tricolor.',
    successFeedback: '¡Excelente! Francisco del Rosario Sánchez fue el brazo armado inquebrantable que guió la proclamación práctica en el Conde.'
  },
  {
    id: 'mella',
    name: 'Matías Ramón Mella',
    role: 'Estratega del Asalto y Trabucazo',
    imgUrl: 'https://i.pinimg.com/736x/8c/4f/52/8c4f52e93cb7dd25519b754f81985e08.jpg',
    clue: 'Militar sumamente intrépido. Ante la inmensa indecisión y los temores de los conspiradores al filo de la medianoche, disparó su potente trabucazo en la Puerta de la Misericordia, forzando a todos a marchar hacia la gloria.',
    achievement: 'Disparar el trabucazo de alerta en la Puerta de la Misericordia para congregar a las tropas indecisas.',
    successFeedback: '¡Brillante! Ramón Matías Mella selló con pólvora y valentía nacional el grito de libertad dominicano.'
  }
];

// Interactive Cipher letters for Phase 1
const CIPHER_LETTERS = ['L', 'I', 'B', 'E', 'R', 'T', 'A', 'D'];

export const AdventureModal: React.FC<AdventureModalProps> = ({
  onClose,
  onGainRewards,
  onCompleteEvent
}) => {
  // Phase layout:
  // 'intro' -> 'cipher' (Phase 1) -> 'matching' (Phase 2) -> 'trabucazo' (Phase 3) -> 'victory' -> 'success'
  const [stage, setStage] = useState<'intro' | 'cipher' | 'matching' | 'trabucazo' | 'victory' | 'success'>('intro');
  
  // Phase 1 (Cipher) state
  const [userCipher, setUserCipher] = useState<string[]>([]);
  const [shuffledLetters, setShuffledLetters] = useState<string[]>([]);
  
  // Phase 2 (Matching) state
  const [selectedPatriotId, setSelectedPatriotId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({}); // patriotId -> achievementId
  const [feedbackText, setFeedbackText] = useState('Para iniciar, toca uno de los Padres de la Patria y asígnale su verdadero hecho de heroísmo histórico.');

  // Phase 3 (Trabucazo) state
  const [shootTension, setShootTension] = useState(0);

  // Initialize Cipher Phase
  const startCipherPhase = () => {
    playSound.click();
    // Shuffle the letters of "LIBERTAD"
    const shuffled = [...CIPHER_LETTERS].sort(() => Math.random() - 0.5);
    setShuffledLetters(shuffled);
    setUserCipher([]);
    setStage('cipher');
  };

  // Add letter to cipher sequence
  const handleLetterClick = (letter: string, idx: number) => {
    playSound.click();
    const newSeq = [...userCipher, letter];
    setUserCipher(newSeq);
    
    // Remove selected letter from candidates
    const newShuffled = [...shuffledLetters];
    newShuffled.splice(idx, 1);
    setShuffledLetters(newShuffled);

    // Check if fully matched
    if (newSeq.length === CIPHER_LETTERS.length) {
      if (newSeq.join('') === 'LIBERTAD') {
        playSound.success();
        setTimeout(() => {
          setStage('matching');
          playSound.coin();
        }, 1200);
      } else {
        playSound.error();
        // Reset cipher
        setTimeout(() => {
          setUserCipher([]);
          setShuffledLetters([...CIPHER_LETTERS].sort(() => Math.random() - 0.5));
          alert('El código secreto no coincide con el ideal trinitario. ¡Recuerda descifrar la palabra clave: "LIBERTAD"!');
        }, 800);
      }
    }
  };

  // Reset current cipher
  const resetCipher = () => {
    playSound.click();
    setShuffledLetters([...CIPHER_LETTERS].sort(() => Math.random() - 0.5));
    setUserCipher([]);
  };

  // Phase 2: Match Achievement
  const handleAssignAchievement = (patriotId: string, achievementId: string) => {
    if (patriotId === achievementId) {
      // Correct Match
      playSound.coin();
      const newMatches = { ...matchedPairs, [patriotId]: achievementId };
      setMatchedPairs(newMatches);
      const matchedPatriot = PATRIOT_POOL.find(p => p.id === patriotId);
      setFeedbackText(matchedPatriot?.successFeedback || '¡Excelente emparejamiento!');
      setSelectedPatriotId(null);

      // Check if all matched
      if (Object.keys(newMatches).length === PATRIOT_POOL.length) {
        playSound.levelUp();
        setTimeout(() => {
          setStage('trabucazo');
        }, 1800);
      }
    } else {
      // Incorrect Match
      playSound.error();
      setFeedbackText('❌ ¡Inexacto! Ese hecho pertenece a otro prócer de la República Dominicana. Lee detenidamente sus biografías en las pistas.');
    }
  };

  const fireTrabucazo = () => {
    if (shootTension >= 85 && shootTension <= 100) {
      playSound.levelUp();
      setStage('victory');
    } else {
      playSound.error();
      alert('La tensión no está calibrada exactamente en el punto crítico (85-100%). Ajusta el calibrador con cuidado para detonar la revolución criolla histórica.');
    }
  };

  return (
    <div id="adventure-modal-root" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-lg p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#080d1a] border border-[#1b3466] rounded-3xl shadow-2xl flex flex-col my-4 max-h-[95vh] overflow-hidden">
        
        {/* HEADER DESIGN (Professional & Minimal, no clutter/emojis) */}
        <div className="p-4 border-b border-slate-900 bg-slate-950 flex justify-between items-center px-6">
          <div className="flex items-center gap-3">
            <Compass className="w-5 h-5 text-indigo-400 animate-spin-slow" />
            <div>
              <h3 className="font-extrabold text-slate-200 tracking-wider font-sans uppercase text-xs md:text-sm">
                La Gesta Suprema: 1844
              </h3>
              <p className="text-[9px] text-slate-500 font-mono tracking-wider">MODALIDAD DE SIMULACIÓN HISTÓRICA COMPLEJA</p>
            </div>
          </div>
          <button 
            id="adventure-close-btn"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-bold p-1 bg-slate-900 hover:bg-slate-800 rounded-lg transition overflow-hidden w-8 h-8 flex items-center justify-center text-xs"
          >
            ✕
          </button>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="bg-[#050912] px-6 py-2 border-b border-slate-900 flex justify-between items-center text-[10px] font-mono">
          <span className="text-slate-500">FASE ACTUAL:</span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded ${stage === 'intro' ? 'bg-amber-950 text-amber-400 font-bold' : 'text-slate-600'}`}>1. Inicio</span>
            <span className="text-slate-700">➔</span>
            <span className={`px-2 py-0.5 rounded ${stage === 'cipher' ? 'bg-indigo-950 text-indigo-400 font-bold' : 'text-slate-600'}`}>2. Criptografía</span>
            <span className="text-slate-700">➔</span>
            <span className={`px-2 py-0.5 rounded ${stage === 'matching' ? 'bg-emerald-950 text-emerald-400 font-bold' : 'text-slate-600'}`}>3. El Legado</span>
            <span className="text-slate-700">➔</span>
            <span className={`px-2 py-0.5 rounded ${stage === 'trabucazo' ? 'bg-rose-950 text-rose-400 font-bold' : 'text-slate-600'}`}>4. Trabucazo</span>
          </div>
        </div>

        {/* DIALOG BOX WITH HISTORICAL ADVISOR */}
        <div className="bg-[#060a14] p-4 px-6 border-b border-slate-900 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center content-center text-lg shadow-lg">
            📜
          </div>
          <div className="flex-1">
            <div className="text-[10px] font-mono text-indigo-400 font-black uppercase tracking-widest bg-indigo-950/50 border border-indigo-500/20 px-2.5 py-0.5 rounded-full inline-block mb-1">
              Archivo General de la Nación
            </div>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-sans font-medium">
              {stage === 'intro' && 'Bienvenido, historiador en formación. Los trinitarios liderados por Juan Pablo Duarte no usaban armas comunes, sino criptografía, educación clandestina y valentía militar. Ayúdanos a desatar la noche soberana paso a paso.'}
              {stage === 'cipher' && 'En 1838, para burlar las patrullas policiales, Duarte diseñó un abecedario numérico-simbólico secreto. Descifra el mantra sagrado de la sociedad pulsando las runas para reconstruir la palabra clave.'}
              {stage === 'matching' && 'Cada Padre de la Patria aportó un sacrificio definitivo. Asigna con absoluta precisión histórica los hechos gloriosos a sus respectivos retratos pintados por el pueblo dominicano.'}
              {stage === 'trabucazo' && '¡Es la medianoche del 27 de febrero! Los patriotas dudan frente a la Puerta de la Misericordia. Ramón Matías Mella sabe que sólo la detonación unificará el destino. Calibra la aguja en la marca de disparo.'}
              {stage === 'victory' && '¡BOOM! ¡La mecha prende! El cañón improvisado abre las puertas de la eternidad nacional. Las guarniciones enemigas retroceden y Sánchez enarbola con lágrimas el paño tricolor.'}
              {stage === 'success' && '¡Excelente labor intelectual! Has resuelto la gesta de 1844 aprendiendo sobre claves, biografías verídicas y acciones de la independencia dominicana.'}
            </p>
          </div>
        </div>

        {/* CONTAINER VIEWPORTS LIMIT */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-100 flex flex-col justify-between">
          
          {/* STAGE: INTRO */}
          {stage === 'intro' && (
            <div className="text-center py-8 space-y-6 my-auto">
              {/* Grand Banner using actual historical picture */}
              <div className="max-w-md mx-auto aspect-[16/9] rounded-2xl overflow-hidden border-2 border-[#19305c] shadow-2xl relative">
                <img 
                  src="https://i.pinimg.com/736x/4f/a1/eb/4fa1eb89524ebd4d7dfde17df36cf7b6.jpg" 
                  alt="La Puerta del Conde Histórica" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex flex-col justify-end p-4 text-left">
                  <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-md font-mono font-bold w-fit mb-1">La Puerta del Conde</span>
                  <p className="text-xs text-slate-300">Monumento original donde se proclamó el nacimiento dominicano.</p>
                </div>
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <h4 className="text-lg font-black text-slate-200 tracking-tight">LA ACADEMIA SUPREMA DEL CIVISMO</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  No se trata de un juego simplista. Resolverás el cifrado militar secreto trinitario, emparejarás las biografías verídicas de los Tres Próceres usando retratos reales y calibrarás el tiro fundacional histórico.
                </p>
              </div>

              <div>
                <button
                  id="adv-start-cipher"
                  onClick={startCipherPhase}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold rounded-xl hover:scale-102 active:scale-98 transition uppercase text-xs tracking-widest leading-none border border-indigo-400/20 shadow-lg shadow-indigo-950/50"
                >
                  Iniciar Fase 1: Criptografía Patriótica
                </button>
              </div>
            </div>
          )}

          {/* STAGE 1: CRYPTOGRAPHY CIPHER */}
          {stage === 'cipher' && (
            <div className="space-y-6 my-auto max-w-xl mx-auto w-full">
              <div className="text-center space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">Instrucción de Cifrado</span>
                <h4 className="text-base font-black text-slate-100 uppercase tracking-tight">Escribe la Clave Clandestina: <span className="text-indigo-400">"LIBERTAD"</span></h4>
                <p className="text-xs text-slate-400 font-sans max-w-sm mx-auto leading-normal">
                  Los conspiradores usaban palabras clave para verificar la identidad de los trinitarios en las calles oscuras de Santo Domingo.
                </p>
              </div>

              {/* Display Word Screen */}
              <div className="grid grid-cols-8 gap-2 bg-[#040812] border-2 border-[#122247] p-4 rounded-2xl shadow-inner min-h-[70px] justify-center items-center">
                {CIPHER_LETTERS.map((char, index) => {
                  const letterSelected = userCipher[index];
                  return (
                    <div 
                      key={index} 
                      className={`aspect-square sm:h-12 flex items-center justify-center rounded-lg border text-sm sm:text-base font-black font-mono transition-all duration-300 ${
                        letterSelected 
                          ? 'bg-indigo-950 border-indigo-500 text-indigo-300 scale-100 shadow-[0_0_12px_rgba(99,102,241,0.2)]' 
                          : 'bg-slate-950/50 border-slate-900 text-slate-800'
                      }`}
                    >
                      {letterSelected || '?'}
                    </div>
                  );
                })}
              </div>

              {/* Candidate Letter Buttons (Visual Caskets) */}
              {shuffledLetters.length > 0 ? (
                <div className="flex flex-wrap gap-2 justify-center">
                  {shuffledLetters.map((letter, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleLetterClick(letter, idx)}
                      className="w-10 sm:w-12 h-10 sm:h-12 bg-[#0b142b] hover:bg-[#14234c] border-2 border-[#162957] hover:border-indigo-400/60 rounded-xl text-xs sm:text-sm font-black font-mono text-slate-300 hover:text-white transition duration-150 transform hover:-translate-y-0.5"
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-xs font-mono text-emerald-400 animate-pulse font-bold">
                  ¡Código ingresado! Analizando resonancia patriótica...
                </div>
              )}

              {/* Reset action */}
              <div className="flex justify-center pt-2">
                <button
                  onClick={resetCipher}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-400 text-[10px] font-mono font-bold rounded-lg border border-slate-850 transition"
                >
                  Reiniciar Intento
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2: TRUE ACCOMPLISHMENT PORTRAIT MATCHING */}
          {stage === 'matching' && (
            <div className="space-y-6 my-auto">
              {/* Dynamic educational notice */}
              <div className="bg-[#050c18] border border-slate-900 p-3 rounded-2xl flex items-center gap-3 text-xs text-left">
                <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="text-slate-300 font-sans tracking-tight">
                  {feedbackText}
                </span>
              </div>

              {/* Grid combining Portraits and Achievements Match Panels */}
              <div className="grid md:grid-cols-12 gap-5 items-stretch">
                
                {/* 3 Authentic Portrait Cards (Left block - 5 columns) */}
                <div className="md:col-span-6 grid grid-cols-3 md:grid-cols-3 gap-3">
                  {PATRIOT_POOL.map((p) => {
                    const isMatched = !!matchedPairs[p.id];
                    const isSelected = selectedPatriotId === p.id;

                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          if (isMatched) return;
                          playSound.click();
                          setSelectedPatriotId(isSelected ? null : p.id);
                        }}
                        className={`relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-2 flex flex-col justify-end ${
                          isMatched 
                            ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/40 opacity-90' 
                            : isSelected
                              ? 'border-amber-400 scale-[1.03] ring-2 ring-amber-400/30 font-bold'
                              : 'border-slate-800 hover:border-indigo-500 bg-slate-950 hover:scale-[1.02] shadow-lg'
                        }`}
                      >
                        {/* Real Pinterest picture with secure referrerPolicy to avoid blockages */}
                        <img 
                          src={p.imgUrl} 
                          alt={p.name}
                          className="w-full h-full object-cover transition duration-300"
                          referrerPolicy="no-referrer"
                        />

                        {/* Title reveal bottom layer card */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent flex flex-col justify-end p-2 text-center">
                          <h5 className="font-extrabold text-[10px] sm:text-[11px] text-white truncate">{p.name}</h5>
                          <span className="text-[8px] text-slate-400 uppercase tracking-widest truncate">{p.role}</span>
                          
                          {isMatched ? (
                            <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1 py-0.5 rounded mt-1 font-mono font-bold uppercase inline-block mx-auto">
                              Completado
                            </span>
                          ) : isSelected ? (
                            <span className="text-[8px] bg-amber-950 text-amber-400 border border-amber-500/30 px-1 py-0.5 rounded mt-1 font-mono font-bold uppercase inline-block mx-auto animate-pulse">
                              Asignando...
                            </span>
                          ) : (
                            <span className="text-[8px] text-slate-500 mt-1 uppercase font-mono">Seleccionar</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Achievements List (Right block - 6 columns) */}
                <div className="md:col-span-6 flex flex-col justify-center space-y-3">
                  <span className="text-[9px] font-mono text-slate-500 text-left font-bold block uppercase tracking-wider border-b border-slate-900 pb-1">
                    Logros patrióticos para emparejar
                  </span>

                  {PATRIOT_POOL.map((p) => {
                    const isAlreadyMatched = Object.values(matchedPairs).includes(p.id);

                    return (
                      <button
                        key={p.id}
                        disabled={isAlreadyMatched || !selectedPatriotId}
                        onClick={() => {
                          if (selectedPatriotId) {
                            handleAssignAchievement(selectedPatriotId, p.id);
                          }
                        }}
                        className={`w-full p-3 text-left rounded-xl border text-xs leading-normal transition-all duration-150 flex items-start gap-2.5 ${
                          isAlreadyMatched
                            ? 'bg-emerald-950/10 border-emerald-500/20 text-slate-500 cursor-not-allowed font-medium'
                            : selectedPatriotId
                              ? 'bg-[#0f1930] border-[#1f376a] hover:border-amber-400 text-slate-200 transform hover:translate-x-1'
                              : 'bg-slate-950/80 border-slate-900 text-slate-400 opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-bold ${
                          isAlreadyMatched 
                            ? 'bg-emerald-950 border-emerald-500 text-emerald-400' 
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}>
                          {isAlreadyMatched ? '✓' : '•'}
                        </div>
                        <p className="font-sans font-medium">{p.achievement}</p>
                      </button>
                    );
                  })}
                </div>

              </div>
              
              <div className="text-center text-[9px] font-mono text-slate-600">
                Paso metodológico: Primero haz clic sobre una de las fotos históricas de la izquierda, y luego pulsa el logro político de la derecha que le pertenezca legítimamente.
              </div>
            </div>
          )}

          {/* STAGE 3: THE SUPREME TRABUCAZO */}
          {stage === 'trabucazo' && (
            <div className="space-y-6 text-center py-4 my-auto max-w-xl mx-auto w-full">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-rose-500 font-black bg-rose-950/40 px-3 py-1 border border-rose-500/20 rounded-full uppercase tracking-widest inline-block">
                  PRESIÓN DE PÓLVORA DE LOS INDEPENDIENTES
                </span>
                <h4 className="text-base font-black text-slate-200 uppercase tracking-tight">Fusilamiento de la Opresión Extranjera</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto font-sans leading-normal">
                  Alinea la varilla movible exactamente en el sector crítico <span className="text-emerald-400 font-bold font-mono">85% - 100%</span> para forzar el estallido glorioso unificador de Mella.
                </p>
              </div>

              {/* Slider panel design */}
              <div className="p-6 bg-slate-950 rounded-2xl border border-slate-900 space-y-4 shadow-xl">
                <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-400">
                  <span>TENSIÓN: {shootTension}%</span>
                  <span>RANGO CALIBRADO: 85 - 100% (MARCA DE HONOR)</span>
                </div>
                
                <input 
                  id="trabucazo-tension-slider"
                  type="range"
                  min="0"
                  max="115"
                  value={shootTension}
                  onChange={(e) => {
                    playSound.click();
                    setShootTension(parseInt(e.target.value));
                  }}
                  className="w-full accent-red-650 cursor-pointer h-2 bg-slate-900 rounded-lg"
                />

                <div className="flex items-center gap-4 justify-center py-2">
                  <span className={`text-2xl transition-all duration-300 ${shootTension >= 85 && shootTension <= 100 ? 'scale-125 opacity-100 rotate-12 filter drop-shadow-[0_0_10px_#f59e0b]' : 'opacity-25 scale-90'}`}>⚡</span>
                  <span className={`text-3xl transition-all duration-300 ${shootTension >= 85 && shootTension <= 100 ? 'scale-130 opacity-100 animate-pulse text-red-500' : 'opacity-25 scale-90 text-slate-600'}`}>🔥</span>
                  <span className={`text-2xl transition-all duration-300 ${shootTension >= 85 && shootTension <= 100 ? 'scale-125 opacity-100 -rotate-12 filter drop-shadow-[0_0_10px_#eff6ff]' : 'opacity-25 scale-90'}`}>🇩🇴</span>
                </div>

                <button
                  id="fire-gun-btn"
                  onClick={fireTrabucazo}
                  className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black rounded-xl border border-red-500/20 hover:scale-[1.01] active:translate-y-0.5 transition uppercase tracking-wider text-[11px] h-12 flex items-center justify-center gap-2 shadow-lg"
                >
                  <Flame className="w-4 h-4" />
                  ¡DETONAR EL TRABUCAZO HISTÓRICO!
                </button>
              </div>
            </div>
          )}

          {/* STAGE: VICTORY EPIC TRANSITION */}
          {stage === 'victory' && (
            <div className="space-y-6 text-center py-4 my-auto max-w-lg mx-auto">
              <div className="flex justify-center">
                <div className="p-4 bg-gradient-to-br from-[#0c2448] to-[#481c1c] border-2 border-amber-500 rounded-full animate-bounce">
                  <Flag className="w-16 h-16 text-amber-400" />
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-black text-amber-200 uppercase tracking-tight">¡RECONQUISTA DE LA SOBERANÍA!</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans font-medium">
                  Las campanas de las iglesias tañen con infinito fulgor. La Puerta del Conde resguarda victoriosa a los fundadores. Se proclama de manera inquebrantable e indisoluble el Estado dominicano independiente, proclamando con orgullo eterno:
                </p>
                <div className="p-3 bg-[#050e1d] border border-[#1b3261] rounded-xl text-xs sm:text-sm font-mono font-black text-indigo-400 uppercase tracking-widest mt-2">
                  ¡Dios, Patria y Libertad!
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="finish-campaign-rewards"
                  onClick={() => {
                    playSound.success();
                    setStage('success');
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl border border-emerald-500/25 max-w-xs mx-auto block leading-none hover:scale-102 transition"
                >
                  Reclamar Merito de Honor Histórico
                </button>
              </div>
            </div>
          )}

          {/* STAGE: FINAL SUCCESS CREDITS & PAYOUTS */}
          {stage === 'success' && (
            <div className="space-y-6 text-center py-4 my-auto max-w-md mx-auto">
              <div className="flex justify-center">
                <div className="p-5 bg-slate-950 border-2 border-amber-500/60 rounded-full text-5xl text-amber-400 font-bold font-mono flex items-center gap-1 shadow-lg animate-pulse">
                  <span>+150</span>
                  <span className="text-xs text-amber-500">XP</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-base font-black text-slate-100 uppercase tracking-tight">Galardón Supremo de La Trinitaria</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium">
                  Completaste con gloria la reconstrucción científica de 1844, comprendiendo métodos de cifrado originales de la patria y reconociendo a sus defensores con fotos verídicas.
                </p>
              </div>

              <div className="bg-slate-950 p-4 border border-slate-900 rounded-3xl flex justify-around items-center text-xs font-mono font-black max-w-sm mx-auto shadow-inner">
                <div className="text-amber-500">
                  <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">Tesoro Cívico</div>
                  <span>+200 RD$</span>
                </div>
                <div className="text-indigo-400 border-l border-slate-900 pl-4">
                  <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">Rango Social</div>
                  <span>Historiador Élite</span>
                </div>
              </div>

              <div>
                <button
                  id="adventure-yield-payout"
                  onClick={() => {
                    playSound.success();
                    onGainRewards(150, 200);
                    onCompleteEvent();
                    onClose();
                  }}
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-black rounded-xl hover:scale-102 transition text-xs uppercase font-sans border border-amber-500/30 w-full shadow-lg"
                >
                  Regresar a Santo Domingo
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
