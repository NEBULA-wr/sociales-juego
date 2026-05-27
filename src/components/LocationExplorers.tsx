import React, { useState, useEffect } from 'react';
import { playSound } from './AudioEngine';
import { PatriotMap } from './PatriotMap';
import { 
  ShieldAlert, Sparkles, CheckCircle2, AlertTriangle, 
  MapPin, HelpCircle, Eye, Compass, TreePine, 
  Award, Building2, FlameKindling, Info
} from 'lucide-react';

interface LocationExplorerProps {
  locationId: 'zona_colonial' | 'fortaleza' | 'parque_nacional' | 'congreso_nacional';
  locationName: string;
  onClose: () => void;
  onGainRewards: (xp: number, coins: number, knowledgeKey?: 'history' | 'geography' | 'civics' | 'economy' | 'culture') => void;
  onCompleteMission: (type: 'visits' | 'challenges' | 'events') => void;
}

export const LocationExplorers: React.FC<LocationExplorerProps> = ({
  locationId,
  locationName,
  onClose,
  onGainRewards,
  onCompleteMission
}) => {
  const [gameState, setGameState] = useState<'intro' | 'active' | 'success' | 'failed'>('intro');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // 1. ZONA COLONIAL (Taino Cacicazgos map category): Hidden Spot Tour
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  const [visitedSpots, setVisitedSpots] = useState<string[]>([]);
  const spots = [
    { id: 'marien', title: 'Cacicazgo de Marién' },
    { id: 'magua', title: 'Cacicazgo de Maguá' },
    { id: 'maguana', title: 'Cacicazgo de Maguana' },
    { id: 'jaragua', title: 'Cacicazgo de Jaragua' },
    { id: 'higuey', title: 'Cacicazgo de Higüey' }
  ];

  const handleVisitSpot = (id: string) => {
    playSound.coin();
    setSelectedSpot(id);
    if (!visitedSpots.includes(id)) {
      const updated = [...visitedSpots, id];
      setVisitedSpots(updated);
      onGainRewards(20, 25, 'geography');
      if (updated.length === spots.length) {
        setGameState('success');
        onCompleteMission('visits');
      }
    }
  };

  // 2. FORTALEZA: Cannon quiz defender against pirate corsairs
  const [cannonHealth, setCannonHealth] = useState(3);
  const [pirateHealth, setPirateHealth] = useState(3);
  const [currentRound, setCurrentRound] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const fortressTrivias = [
    { q: '¿Cuál pirata asaltó la ciudad colonial en 1586, incendiando parte de la catedral y archivos?', a: ['Francis Drake', 'Henry Morgan', 'Blackbeard', 'William Kidd'], correct: 0 },
    { q: '¿En qué año se construyó la Torre del Homenaje en la Fortaleza Ozama?', a: ['1503', '1580', '1650', '1710'], correct: 0 },
    { q: '¿Contra cuál poderosa flota defendieron Santo Domingo en la famosa invasión de Penn y Venables de 1655 con milicias rurales?', a: ['La Flota Inglesa', 'La Flota Francesa', 'La Escuadra Holandesa', 'Corsarios Argelinos'], correct: 0 }
  ];

  const handleFortressAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    const isCorrect = idx === fortressTrivias[currentRound].correct;
    if (isCorrect) {
      playSound.success();
      setPirateHealth(prev => prev - 1);
      setFeedbackMsg('🎯 ¡IMPACTO DIRECTO! Tu bala de cañón de bronce ha destrozado el casco del barco corsario.');
    } else {
      playSound.error();
      setCannonHealth(prev => prev - 1);
      setFeedbackMsg('❌ ¡FALLO! El cañonazo salió desviado. Los cañones de asalto pirata nos han debilitado el muro defensivo.');
    }

    setTimeout(() => {
      setSelectedAnswer(null);
      if (pirateHealth - (isCorrect ? 1 : 0) <= 0) {
        setGameState('success');
        onGainRewards(100, 150, 'history');
        onCompleteMission('challenges');
      } else if (cannonHealth - (isCorrect ? 0 : 1) <= 0) {
        setGameState('failed');
      } else {
        setCurrentRound(prev => prev + 1);
        setFeedbackMsg('');
      }
    }, 2800);
  };

  const resetFortressGame = () => {
    setCannonHealth(3);
    setPirateHealth(3);
    setCurrentRound(0);
    setFeedbackMsg('');
    setGameState('active');
  };

  // 3. PARQUE NACIONAL: Eco-Quiz Species Matcher
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [selectedCard, setSelectedCard] = useState<{ id: string; type: 'name' | 'desc' } | null>(null);

  const speciesNameCards = [
    { id: 'sol', name: 'Solenodonte' },
    { id: 'ci', name: 'Cigua Palmera' },
    { id: 'ros', name: 'Rosa de Bayahíbe' },
    { id: 'man', name: 'Manatí Antillano' }
  ];

  const speciesDescCards = [
    { id: 'man', desc: 'Mamífero marino dócil que vive en las aguas costeras y estuarios cálidos del Atlántico, amenazado por botes.' },
    { id: 'sol', desc: 'Fósil viviente endémico venenoso e insectívoro, de hocico largo y hábitos puramente nocturnos.' },
    { id: 'ros', desc: 'Arbusto de flores de pétalos rosas. Una de las pocas cactáceas con hojas, única de la flora criolla.' },
    { id: 'ci', desc: 'Ave constructora social de grandes nidos multifamiliares de ramas, habitando bosques y palmerales.' }
  ];

  const handleSpeciesCardClick = (id: string, type: 'name' | 'desc') => {
    playSound.click();
    if (!selectedCard) {
      setSelectedCard({ id, type });
    } else {
      if (selectedCard.type !== type && selectedCard.id === id) {
        // MATCH!
        playSound.success();
        setMatchedPairs([...matchedPairs, id]);
        onGainRewards(20, 30, 'geography');
        setSelectedCard(null);
        if (matchedPairs.length + 1 === speciesNameCards.length) {
          setGameState('success');
          onCompleteMission('visits');
        }
      } else {
        // Fail mismatch
        playSound.error();
        const prevCard = selectedCard;
        setSelectedCard({ id, type });
        // briefly highlight error and clear
      }
    }
  };

  // 4. CONGRESO NACIONAL: Legislative simulation
  const [socialMood, setSocialMood] = useState(60);
  const [ecoBalance, setEcoBalance] = useState(60);
  const [nationalPride, setNationalPride] = useState(60);
  const [congressRound, setCongressRound] = useState(0);

  const congressDilemmas = [
    {
      title: 'Preservación de Parques Nacionales',
      text: 'Se propone prohibir toda concesión minera o construcción de hoteles masivos cerca del Parque Nacional Cotubanamá, destinando fondos severos para guardabosques.',
      optA: {
        text: 'Aprobar protección masiva (Gasto público + cuidado ecológico)',
        feedback: '¡Excelente! Los ciudadanos vitorean la protección ambiental, aunque frena inversiones inmediatas.',
        stats: { mood: 15, eco: -10, pride: 20 }
      },
      optB: {
        text: 'Fomentar la explotación controlada (Inversión privada inmediata)',
        feedback: 'Se estimula el empleo y el tesoro estatal, pero las ONG y activistas protestan fuertemente.',
        stats: { mood: -20, eco: 25, pride: -10 }
      }
    },
    {
      title: 'Educación Cívica y Constitucional Obligatoria',
      text: '¿Deberíamos lanzar un programa de computadoras con guías interactivas del escudo y valores patrióticos trinitarios obligatorios en escuelas rurales?',
      optA: {
        text: 'Lanzar programa nacional de inmediato (Presupuesto escolar ampliado)',
        feedback: '¡Formidable! El civismo florece drásticamente de norte a sur y empodera a los estudiantes.',
        stats: { mood: 20, eco: -15, pride: 25 }
      },
      optB: {
        text: 'Postergar para ahorrar fondos en infraestructura física',
        feedback: 'Usa el capital en carreteras, pero el nivel del entendimiento cívico y soberano se estanca.',
        stats: { mood: -10, eco: 10, pride: -15 }
      }
    },
    {
      title: 'Subsidio a Músicos tradicionales de Merengue y Bachata',
      text: 'El gremio artístico demanda subsidios para escuelas rurales de guitarras, güiras y tamboras cociendo talleres de folclor criollo gratuitos.',
      optA: {
        text: 'Subvencionar el folclor tradicional (Subsidio cultural)',
        feedback: '¡Grandioso! Las plazas públicas se llenan de sones, bailes y ritmos tradicionales fortaleciendo la identidad nacional.',
        stats: { mood: 15, eco: -5, pride: 25 }
      },
      optB: {
        text: 'Rechazar la propuesta y cobrar impuestos por shows',
        feedback: 'Sube la recaudación, pero los músicos y el patrimonio cultural tradicional sufren un golpe de decaimiento.',
        stats: { mood: -15, eco: 15, pride: -20 }
      }
    }
  ];

  const handleCongressDecision = (option: 'A' | 'B') => {
    playSound.coin();
    const roundData = congressDilemmas[congressRound];
    const chosen = option === 'A' ? roundData.optA : roundData.optB;
    
    setSocialMood(prev => Math.max(10, Math.min(100, prev + chosen.stats.mood)));
    setEcoBalance(prev => Math.max(10, Math.min(100, prev + chosen.stats.eco)));
    setNationalPride(prev => Math.max(10, Math.min(100, prev + chosen.stats.pride)));
    setFeedbackMsg(chosen.feedback);

    setTimeout(() => {
      setFeedbackMsg('');
      if (congressRound + 1 >= congressDilemmas.length) {
        // Assess results
        if (socialMood + chosen.stats.mood >= 40 && ecoBalance + chosen.stats.eco >= 30 && nationalPride + chosen.stats.pride >= 45) {
          setGameState('success');
          onGainRewards(120, 180, 'civics');
          onCompleteMission('events');
        } else {
          setGameState('failed');
        }
      } else {
        setCongressRound(prev => prev + 1);
      }
    }, 3800);
  };

  const resetCongress = () => {
    setSocialMood(60);
    setEcoBalance(60);
    setNationalPride(60);
    setCongressRound(0);
    setFeedbackMsg('');
    setGameState('active');
  };

  return (
    <div id={`location-modal-${locationId}`} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="w-full max-w-5xl bg-[#091122]/98 border-2 border-amber-500/50 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col max-h-[95vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-amber-500/20 bg-slate-950 flex justify-between items-center px-6">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-500 animate-pulse" />
            <h3 className="font-extrabold text-amber-200 tracking-widest font-sans uppercase text-sm">
              {locationId === 'zona_colonial' ? 'QUISQUEYA: TERRITORIOS TAÍNOS' : locationName} {locationId === 'fortaleza' && '— ¡ALMUDENA DEFENDER!'}
            </h3>
          </div>
          <button 
            id="close-location-modal"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-black p-1 hover:bg-slate-800 rounded-lg transition-colors w-8 h-8 flex items-center justify-center"
          >
            ✕
          </button>
        </div>
 
        {/* Outer body wrapper */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-100">
 
          {/* Intro Screen */}
          {gameState === 'intro' && (
            <div id="intro-card" className="space-y-6 text-center py-8">
              <div className="flex justify-center">
                {locationId === 'zona_colonial' && <div className="text-6xl p-5 bg-amber-950/30 border border-amber-500/20 rounded-full">🏹</div>}
                {locationId === 'fortaleza' && <div className="text-6xl p-5 bg-red-950/50 border border-red-500/20 rounded-full text-red-400 animate-pulse">⚔️</div>}
                {locationId === 'parque_nacional' && <div className="text-6xl p-5 bg-emerald-950/40 border border-emerald-500/20 rounded-full text-emerald-400">🌲</div>}
                {locationId === 'congreso_nacional' && <div className="text-6xl p-5 bg-blue-950/40 border border-blue-500/20 rounded-full text-blue-400">⚖️</div>}
              </div>
 
              <div className="space-y-2">
                <h4 className="text-2xl font-black text-amber-100 uppercase tracking-tight">
                  {locationId === 'zona_colonial' ? 'Los 5 Cacicazgos y la Resistencia Taína' : ''}
                  {locationId === 'fortaleza' && 'Batalla Naval del Ozama'}
                  {locationId === 'parque_nacional' && 'Bosque de las Especies Nativas'}
                  {locationId === 'congreso_nacional' && 'Pleno del Congreso: Simulador Legislativo'}
                </h4>
                <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
                  {locationId === 'zona_colonial' && 'Adéntrate en la geografía precolombina de la isla de Quisqueya (actual Santo Domingo / La Española). Toca e interactúa con cada uno de los 5 cacicazgos confederados para descubrir su herencia cultural, sus legendarios caciques y la valiente lucha por la autodeterminación indígena.'}
                  {locationId === 'fortaleza' && '¡Acercamiento corsario detectado! Utiliza la artillería real de la Fortaleza de Santo Domingo. Responde trivias históricas en ráfaga para calibrar y disparar tus baterías de bronce.'}
                  {locationId === 'parque_nacional' && 'Asocia correctamente los nombres de la fauna silvestre y flora criolla con sus características ecológicas en este rompecabezas botánico dominicano.'}
                  {locationId === 'congreso_nacional' && 'Toma decisiones patrióticas cívicas sobre presupuestos, parques, escuelas y folclor. Mantén el equilibrio social y económico de la nación para alcanzar una constitución ideal.'}
                </p>
              </div>

              <div className="pt-4">
                <button
                  id="start-location-game"
                  onClick={() => { playSound.click(); setGameState('active'); }}
                  className="px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold rounded-xl shadow-lg hover:scale-105 transition-all text-sm uppercase tracking-widest"
                >
                  ¡ACEPTAR DESAFÍO!
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE GAME SCREENS */}
          {gameState === 'active' && (
            <div>

              {/* 1. ZONA COLONIAL ACTIVE */}
              {locationId === 'zona_colonial' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/60 p-3 rounded border border-slate-800">
                    <span id="visited-progress-label" className="text-xs text-slate-400 font-mono">Progreso: {visitedSpots.length}/{spots.length} hitos explorados</span>
                    <span className="text-xs text-amber-400 font-mono">Recompensas: +15 XP / monumento</span>
                  </div>

                  {/* High fidelity Google Maps with Fallback integration */}
                  <div className="w-full">
                    <PatriotMap 
                      visitedSpots={visitedSpots} 
                      onVisitSpot={(id) => handleVisitSpot(id)} 
                    />
                  </div>
                </div>
              )}

              {/* 2. FORTALEZA ACTIVE: Battle Simulator */}
              {locationId === 'fortaleza' && (
                <div className="space-y-6">
                  {/* Visual battlefield status */}
                  <div className="grid grid-cols-2 gap-4 text-sm font-mono text-center">
                    <div className="p-3 bg-blue-950/40 rounded border border-blue-500/30">
                      <h5 className="font-bold text-blue-200 uppercase">🛡️ Fortaleza Ozama</h5>
                      <div className="flex justify-center gap-1.5 text-lg mt-1 font-sans">
                        {[...Array(3)].map((_, i) => (
                          <span key={i} className={i < cannonHealth ? 'text-blue-400' : 'text-slate-700'}>⬢</span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="p-3 bg-red-950/40 rounded border border-red-500/30">
                      <h5 className="font-bold text-red-200 uppercase">⛵ Corsarios Extranjeros</h5>
                      <div className="flex justify-center gap-1.5 text-lg mt-1 font-sans">
                        {[...Array(3)].map((_, i) => (
                          <span key={i} className={i < pirateHealth ? 'text-red-500' : 'text-slate-700'}>⬢</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Battle FX feedback */}
                  {feedbackMsg && (
                    <div id="battle-audio-msg animate-bounce" className={`p-3 text-center text-sm font-semibold rounded border transition-all ${
                      feedbackMsg.includes('FALLO') 
                        ? 'bg-red-950/30 border-red-500/20 text-red-300' 
                        : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300'
                    }`}>
                      {feedbackMsg}
                    </div>
                  )}

                  {/* Quiz Trigger Option panel */}
                  {currentRound < fortressTrivias.length && (
                    <div id="fortress-riddle-card" className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
                      <span className="text-[10px] font-mono font-bold tracking-widest px-2.5 py-1 bg-red-900/30 text-red-400 border border-red-500/20 rounded-full">
                        AMENAZA OLA {currentRound + 1}
                      </span>
                      <h5 className="text-base font-bold text-slate-100 mt-2">
                        {fortressTrivias[currentRound].q}
                      </h5>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                        {fortressTrivias[currentRound].a.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            id={`fortress-choice-${oIdx}`}
                            disabled={selectedAnswer !== null}
                            onClick={() => handleFortressAnswer(oIdx)}
                            className={`p-3 font-semibold rounded-lg border text-left text-xs transition duration-150 ${
                              selectedAnswer === null
                                ? 'bg-slate-900 border-slate-800 hover:border-amber-500 hover:bg-slate-800/40 text-slate-200'
                                : selectedAnswer === oIdx
                                  ? oIdx === fortressTrivias[currentRound].correct
                                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-lg'
                                    : 'bg-red-950 border-red-500 text-red-300 shadow-lg'
                                  : oIdx === fortressTrivias[currentRound].correct
                                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                                    : 'bg-slate-950 border-slate-900 opacity-60'
                            }`}
                          >
                            <span className="font-mono text-amber-500 font-bold mr-2">
                              {['A', 'B', 'C', 'D'][oIdx]}
                            </span>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. PARQUE NACIONAL ACTIVE: Biology Species Matching game */}
              {locationId === 'parque_nacional' && (
                <div className="space-y-6">
                  <div className="bg-slate-950/60 p-3 rounded border border-emerald-500/20 flex justify-between items-center text-xs">
                    <span className="text-emerald-400 font-semibold uppercase flex items-center gap-1"><TreePine className="w-3.5 h-3.5" /> Herbario Botánico</span>
                    <span className="text-slate-400 font-mono">Parejas unidas: {matchedPairs.length}/{speciesNameCards.length}</span>
                  </div>

                  <p className="text-xs text-slate-400 italic">
                    Toca una carta de nombre en el lado izquierdo y vincúlala con su ficha descriptiva en el lado derecho.
                  </p>

                  <div className="grid grid-cols-2 gap-6 mt-4">
                    {/* Left Column: Names */}
                    <div className="space-y-3">
                      <h5 className="text-xs text-slate-400 font-bold tracking-widest uppercase border-b border-slate-800 pb-2">Especie Criolla</h5>
                      {speciesNameCards.map((spec) => {
                        const isMatched = matchedPairs.includes(spec.id);
                        const isSelected = selectedCard?.id === spec.id && selectedCard?.type === 'name';
                        return (
                          <button
                            key={spec.id}
                            id={`eco-name-${spec.id}`}
                            disabled={isMatched}
                            onClick={() => handleSpeciesCardClick(spec.id, 'name')}
                            className={`w-full p-4 rounded-xl border font-bold text-sm text-left transition duration-150 ${
                              isMatched
                                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-500 line-through opacity-70'
                                : isSelected
                                  ? 'bg-amber-950/50 border-amber-500 text-amber-300'
                                  : 'bg-slate-900 border-slate-800 hover:border-emerald-500/40 text-slate-200 hover:bg-slate-800/30'
                            }`}
                          >
                            {spec.name} {isMatched && '✓'}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Column: Descriptions */}
                    <div className="space-y-3">
                      <h5 className="text-xs text-slate-400 font-bold tracking-widest uppercase border-b border-slate-800 pb-2">Descripción Biológica</h5>
                      {speciesDescCards.map((desc) => {
                        const isMatched = matchedPairs.includes(desc.id);
                        const isSelected = selectedCard?.id === desc.id && selectedCard?.type === 'desc';
                        return (
                          <button
                            key={desc.id}
                            id={`eco-desc-${desc.id}`}
                            disabled={isMatched}
                            onClick={() => handleSpeciesCardClick(desc.id, 'desc')}
                            className={`w-full p-3 rounded-xl border text-xs text-left transition duration-150 leading-relaxed ${
                              isMatched
                                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-500 opacity-60 line-through'
                                : isSelected
                                  ? 'bg-amber-950/50 border-amber-500 text-amber-300'
                                  : 'bg-slate-900 border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:bg-slate-800/30'
                            }`}
                          >
                            {desc.desc}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. CONGRESO NACIONAL ACTIVE: Legislative Game */}
              {locationId === 'congreso_nacional' && (
                <div className="space-y-6">
                  {/* National Gauges */}
                  <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
                    <div className="p-2.5 bg-slate-950 border border-slate-800 rounded">
                      <div className="text-slate-400 font-bold uppercase">😀 Opinión Social</div>
                      <div className="text-base font-bold text-pink-400 mt-1">{socialMood}%</div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-pink-500 h-full transition-all" style={{ width: `${socialMood}%` }} />
                      </div>
                    </div>
                    
                    <div className="p-2.5 bg-slate-950 border border-slate-800 rounded">
                      <div className="text-slate-400 font-bold uppercase">🪙 Balance Fiscal</div>
                      <div className="text-base font-bold text-amber-400 mt-1">{ecoBalance}%</div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-amber-500 h-full transition-all" style={{ width: `${ecoBalance}%` }} />
                      </div>
                    </div>

                    <div className="p-2.5 bg-slate-950 border border-slate-800 rounded">
                      <div className="text-slate-400 font-bold uppercase">⚔️ Orgullo Patrio</div>
                      <div className="text-base font-bold text-blue-400 mt-1">{nationalPride}%</div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-blue-500 h-full transition-all" style={{ width: `${nationalPride}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Dilemma Prompt card */}
                  {feedbackMsg ? (
                    <div id="congress-feedback" className="bg-slate-950 border border-amber-500/20 p-6 rounded-xl text-center space-y-3">
                      <Sparkles className="w-8 h-8 text-amber-400 mx-auto animate-spin" />
                      <h5 className="font-bold text-amber-200">Decreto Emitido y Votado</h5>
                      <p className="text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                        {feedbackMsg}
                      </p>
                    </div>
                  ) : (
                    <div id="congress-dilemma-card" className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                        <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">Propuesta de Ley {congressRound + 1}/3</span>
                        <span className="text-xs text-slate-400 font-bold flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-blue-400" /> Cámara del Senado</span>
                      </div>

                      <h4 className="text-base font-bold text-amber-200">
                        {congressDilemmas[congressRound].title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {congressDilemmas[congressRound].text}
                      </p>

                      <div className="space-y-3 pt-3">
                        <button
                          id="congress-option-a"
                          onClick={() => handleCongressDecision('A')}
                          className="w-full p-4 bg-slate-900 hover:bg-slate-800/60 border border-slate-800 hover:border-blue-500/40 text-left text-xs font-semibold rounded-lg text-slate-100 transition duration-150"
                        >
                          <span className="text-emerald-400 font-bold block mr-2 mb-1 font-mono">OPCIÓN DESEADA A:</span>
                          {congressDilemmas[congressRound].optA.text}
                        </button>

                        <button
                          id="congress-option-b"
                          onClick={() => handleCongressDecision('B')}
                          className="w-full p-4 bg-slate-900 hover:bg-slate-800/60 border border-slate-800 hover:border-red-500/40 text-left text-xs font-semibold rounded-lg text-slate-100 transition duration-150"
                        >
                          <span className="text-red-400 font-bold block mr-2 mb-1 font-mono">OPCIÓN SOBERANA B:</span>
                          {congressDilemmas[congressRound].optB.text}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* SUCCESS MODAL CARD SCREEN */}
          {gameState === 'success' && (
            <div id="location-success" className="text-center py-8 space-y-6">
              <div className="flex justify-center">
                <div className="text-6xl p-5 bg-gradient-to-br from-amber-400/20 to-amber-600/10 border-2 border-amber-500 rounded-full text-amber-400 animate-bounce">
                  🏆
                </div>
              </div>

              <div>
                <h4 className="text-2xl font-black text-amber-200 uppercase tracking-wider">¡MISIÓN COMPLETADA!</h4>
                <p className="text-sm text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                  Has dominado la expedición cívica y preservado la herencia histórica de {locationName} con rotunda sabiduría.
                </p>
              </div>

              {/* Reward items container */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-w-sm mx-auto flex justify-around items-center text-sm font-mono font-bold">
                <div className="text-amber-400">
                  <div className="text-[10px] text-slate-500">ORO</div>
                  <span>+120 RD$</span>
                </div>
                <div className="text-emerald-400">
                  <div className="text-[10px] text-slate-500">EXPERIENCIA</div>
                  <span>+100 XP</span>
                </div>
                <div className="text-blue-400">
                  <div className="text-[10px] text-slate-500">ESTADÍSTICA</div>
                  <span>+20%</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  id="claim-success-rewards"
                  onClick={() => {
                    playSound.success();
                    // Award standard success yields
                    onGainRewards(100, 120);
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all text-xs tracking-wider uppercase"
                >
                  RECLAMAR RECOMPENSAS Y VOLVER
                </button>
              </div>
            </div>
          )}

          {/* FAILURE SCREEN */}
          {gameState === 'failed' && (
            <div id="location-failed" className="text-center py-8 space-y-6">
              <div className="flex justify-center">
                <div className="text-6xl p-5 bg-red-950/40 border-2 border-red-500/30 rounded-full text-red-500 animate-pulse">
                  <AlertTriangle className="w-16 h-16 mx-auto" />
                </div>
              </div>

              <div>
                <h4 className="text-xl font-bold text-red-400 uppercase tracking-widest">EXPEDICIÓN FRACASADA</h4>
                <p className="text-sm text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                  {locationId === 'fortaleza' && 'Nuestros bastiones de defensa cayeron frente al asedio del corsario enemigo. ¡Necesitamos afinar el timonel histórico!'}
                  {locationId === 'congreso_nacional' && 'Las variables legislativas colapsaron. El descontento popular legislado frena el crecimiento del Estado.'}
                </p>
              </div>

              <div className="flex justify-center gap-4">
                <button
                  id="failed-retry"
                  onClick={() => {
                    playSound.click();
                    if (locationId === 'fortaleza') resetFortressGame();
                    if (locationId === 'congreso_nacional') resetCongress();
                  }}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-700 font-bold rounded-lg border border-slate-700 hover:border-slate-500 text-xs text-slate-200 transition-colors uppercase"
                >
                  REINTENTAR RETO
                </button>
                <button
                  id="failed-close"
                  onClick={() => { playSound.click(); onClose(); }}
                  className="px-5 py-2 bg-red-950/50 hover:bg-red-900/40 text-red-300 font-bold rounded-lg border border-red-500/30 text-xs transition-colors uppercase"
                >
                  CERRAR
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
