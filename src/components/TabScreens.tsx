import React, { useState } from 'react';
import { LEARNING_FACTS, FactItem } from '../data/learningFacts';
import { playSound } from './AudioEngine';
import { 
  BookOpen, Trophy, Compass, Star, CheckCircle, 
  MapPin, Clock, Award, Users, ShieldAlert, BadgeHelp, Play
} from 'lucide-react';
import { UserState } from '../types';

interface TabScreensProps {
  activeTab: 'misiones' | 'aprender' | 'desafios' | 'logros';
  userState: UserState;
  onClose: () => void;
  onGainRewards: (xp: number, coins: number, knowledgeKey?: keyof UserState['knowledge']) => void;
  onStartQuest: (questName: string, category: string) => void;
}

const HERO_POOL_LIST = [
  {
    id: 'duarte',
    name: 'Juan Pablo Duarte',
    role: 'Patricio e Ideólogo Fundador',
    imgUrl: 'https://i.pinimg.com/736x/8e/09/0e/8e090e43fbe73f6d4d93e5c9e817ca3c.jpg',
    description: 'Alma y cerebro ideológico del proyecto soberano dominicano. Fundador de La Trinitaria.'
  },
  {
    id: 'sanchez',
    name: 'Francisco R. Sánchez',
    role: 'Héroe del Baluarte y Militar',
    imgUrl: 'https://i.pinimg.com/736x/3c/54/6f/3c546ffa217d5dda4de001221f133b57.jpg',
    description: 'Pilar operativo de la conspiración, izó la bandera tricolor en el Baluarte del Conde.'
  },
  {
    id: 'mella',
    name: 'M. Ramón Mella',
    role: 'Héroe del Trabucazo Alerta',
    imgUrl: 'https://i.pinimg.com/736x/8c/4f/52/8c4f52e93cb7dd25519b754f81985e08.jpg',
    description: 'Militar sumamente audaz, disparó la señal patriótica en la Puerta de la Misericordia.'
  },
  {
    id: 'luperon',
    name: 'Gral. Gregorio Luperón',
    role: 'Héroe de la Restauración',
    imgUrl: 'https://i.pinimg.com/736x/32/f6/74/32f67456ed1402532328c4e7061b5797.jpg',
    description: 'Militar y líder indiscutible del movimiento restaurador contra la anexión a España.'
  },
  {
    id: 'espaillat',
    name: 'Ulises F. Espaillat',
    role: 'Civilista y Presidente Ejemplar',
    imgUrl: 'https://i.pinimg.com/736x/0d/2b/1b/0d2b1b8e416c799510334ae08eea9060.jpg',
    description: 'Intelectual y gobernante honesto que encarnó el ideal civilista de la administración pública.'
  },
  {
    id: 'polanco',
    name: 'Rosa Duarte',
    role: 'Heroína y Cronista de la Patria',
    imgUrl: 'https://i.pinimg.com/736x/da/50/dd/da50dd0dd7294cee4384dca5dbc27af1.jpg',
    description: 'Hermana del fundador Juan Pablo Duarte que conservó con devoción histórica los apuntes y actas de La Trinitaria.'
  },
  {
    id: 'rodriguez',
    name: 'Gral. Santiago Rodríguez',
    role: 'Héroe del Grito de Capotillo',
    imgUrl: 'https://i.pinimg.com/736x/1b/28/de/1b28de2ec5a531f545a82b65f7d3734d.jpg',
    description: 'Iniciador del glorioso levantamiento en el Cerro de Capotillo iniciando el combate restaurador.'
  },
  {
    id: 'salcedo',
    name: 'Rafael L. Trujillo',
    role: 'Dictador y Presidente de la República',
    imgUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Rafael_Trujillo_en_1930.jpg',
    description: 'Gobernó el país dictatorialmente durante 31 años en un régimen de opresión, control absoluto y represión.'
  },
  {
    id: 'm_trinidad',
    name: 'María Trinidad Sánchez',
    role: 'Confeccionadora de la Bandera',
    imgUrl: 'https://i.pinimg.com/736x/bc/ab/03/bcab0375fa88cfba3bcb0d437bb92982.jpg',
    description: 'Heroína gloriosa que transportó pólvora en sus faldas y confeccionó el lienzo de la bandera.'
  },
  {
    id: 's_ureña',
    name: 'Salomé Ureña de Henríquez',
    role: 'Poetisa de la Patria y Educadora',
    imgUrl: 'https://i.pinimg.com/1200x/2f/39/ea/2f39eac04ad5b2789e7429799891c9b1.jpg',
    description: 'Poeta intelectual líder de la pedagogía femenina y defensora del espíritu republicano.'
  },
  {
    id: 'c_bona',
    name: 'Concepción Bona',
    role: 'Co-creadora de la Bandera Patriota',
    imgUrl: 'https://i.pinimg.com/736x/e2/34/ef/e234ef86a57f382162ced0d7ff974c1c.jpg',
    description: 'Joven idealista del patio del conde que tejió junto a María Trinidad la primera enseña patria.'
  }
];

export const TabScreens: React.FC<TabScreensProps> = ({
  activeTab,
  userState,
  onClose,
  onGainRewards,
  onStartQuest
}) => {
  const [selectedFact, setSelectedFact] = useState<FactItem | null>(null);
  const [completedDrills, setCompletedDrills] = useState<string[]>([]);
  const [aprenderSubTab, setAprenderSubTab] = useState<'encyclopedia' | 'heroes'>('encyclopedia');

  const handleClaimAchievementReward = (id: string, rewardValue: string) => {
    playSound.success();
    // Parse reward (e.g., "+100 XP, +50 Coins")
    let xp = 0;
    let coins = 0;
    if (rewardValue.includes('XP')) {
      const match = rewardValue.match(/\+(\d+)\s*XP/);
      if (match) xp = parseInt(match[1]);
    }
    if (rewardValue.includes('monedas') || rewardValue.includes('Monedas')) {
      const match = rewardValue.match(/\+(\d+)\s*monedas/i);
      if (match) coins = parseInt(match[1]);
    }
    onGainRewards(xp || 50, coins || 100);
    alert(`¡Felicidades! Reclamaste: ${rewardValue}`);
  };

  const executeChallengeDrill = (drillId: string, name: string) => {
    playSound.click();
    if (completedDrills.includes(drillId)) {
      alert(`Ya completaste el desafío "${name}". ¡Puedes volver a jugarlo para practicar!`);
      return;
    }
    setCompletedDrills([...completedDrills, drillId]);
    // Give rewards
    onGainRewards(50, 80);
    playSound.success();
    alert(`¡Estupendo! Has superado con éxito el desafío especial de ${name}.\nGanaste: +50 XP y +80 Monedas.`);
  };

  return (
    <div id={`tab-screen-${activeTab}`} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/30 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-amber-500/20 flex justify-between items-center bg-slate-950/60">
          <div className="flex items-center gap-3">
            {activeTab === 'misiones' && <Compass className="w-6 h-6 text-amber-500" />}
            {activeTab === 'aprender' && <BookOpen className="w-6 h-6 text-emerald-500" />}
            {activeTab === 'desafios' && <Star className="w-6 h-6 text-blue-500" />}
            {activeTab === 'logros' && <Trophy className="w-6 h-6 text-amber-400 animate-bounce" />}
            <h2 className="text-xl font-bold text-amber-100 uppercase tracking-wider font-sans">
              {activeTab === 'misiones' && 'Panel de Misiones'}
              {activeTab === 'aprender' && 'Biblioteca de la Patria (Aprender)'}
              {activeTab === 'desafios' && 'Entrenamiento y Desafíos'}
              {activeTab === 'logros' && 'Salón de Logros y Trofeos'}
            </h2>
          </div>
          <button 
            id="close-tab-screen"
            onClick={() => { playSound.click(); onClose(); }}
            className="px-3 py-1 bg-red-950/50 hover:bg-red-900/40 text-red-300 font-bold border border-red-500/30 rounded transition-colors"
          >
            CERRAR ✕
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-200">
          
          {/* APRENDER TAB */}
          {activeTab === 'aprender' && (
            <div className="space-y-6">
              {/* Sub tabs selector */}
              <div id="aprender-subtabs-selector" className="flex gap-2 sm:gap-4 border-b border-slate-800 pb-3 flex-wrap">
                <button
                  id="tab-btn-encyclopedia"
                  onClick={() => { playSound.click(); setAprenderSubTab('encyclopedia'); }}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 font-bold text-[10px] sm:text-xs tracking-wider uppercase rounded-lg transition-all ${
                    aprenderSubTab === 'encyclopedia'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black'
                      : 'bg-slate-900 border border-transparent text-slate-400 hover:text-white font-bold'
                  }`}
                >
                  📖 Enciclopedia de la Patria
                </button>
                <button
                  id="tab-btn-heroes"
                  onClick={() => { playSound.click(); setAprenderSubTab('heroes'); }}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 font-bold text-[10px] sm:text-xs tracking-wider uppercase rounded-lg transition-all flex items-center gap-2 ${
                    aprenderSubTab === 'heroes'
                      ? 'bg-amber-950 text-amber-400 border border-amber-500/30 font-black'
                      : 'bg-slate-900 border border-transparent text-slate-400 hover:text-white font-bold'
                  }`}
                >
                  🎖️ Galería de Héroes ({userState.unlockedHeroes?.length || 3}/11)
                </button>
              </div>

              {aprenderSubTab === 'encyclopedia' ? (
                <div className="space-y-6">
                  <p className="text-xs sm:text-sm text-slate-400 italic">
                    Selecciona un tomo de nuestra enciclopedia interactiva para descubrir la historia, geografía y tradiciones que sustentan la República Dominicana.
                  </p>
                  
                  {!selectedFact ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {LEARNING_FACTS.map((fact) => (
                        <div 
                          key={fact.id}
                          id={`fact-card-${fact.id}`}
                          onClick={() => { playSound.click(); setSelectedFact(fact); }}
                          className="group cursor-pointer bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-5 transition-all hover:scale-[1.01] hover:shadow-lg relative overflow-hidden"
                        >
                          <div className="flex gap-4 items-start">
                            <div className="text-4xl p-2 bg-slate-800/80 rounded-lg group-hover:bg-emerald-950/30 transition-colors">
                              {fact.emoji}
                            </div>
                            <div className="flex-1">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 uppercase tracking-widest">
                                {fact.category}
                              </span>
                              <h3 className="text-base font-bold text-slate-100 mt-2 group-hover:text-amber-300 transition-colors">
                                {fact.title}
                              </h3>
                              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                                {fact.summary}
                              </p>
                            </div>
                          </div>
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-emerald-500/5 rotate-45 group-hover:to-emerald-500/10 transition-all" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div id="selected-fact-view" className="bg-slate-900/80 border border-emerald-500/20 rounded-xl p-6 relative">
                      <button 
                        id="back-to-library"
                        onClick={() => { playSound.click(); setSelectedFact(null); }}
                        className="absolute top-4 right-4 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline"
                      >
                        ← Volver a la Biblioteca
                      </button>
                      
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-3xl">{selectedFact.emoji}</span>
                        <div>
                          <span className="text-xs text-emerald-400 uppercase font-mono tracking-wider">{selectedFact.category}</span>
                          <h3 className="text-xl font-bold text-amber-200">{selectedFact.title}</h3>
                        </div>
                      </div>

                      <p className="text-sm font-medium text-slate-300 border-l-2 border-emerald-500 pl-3 mb-6 italic">
                        {selectedFact.summary}
                      </p>

                      <div className="space-y-4">
                        {selectedFact.details.map((detail, index) => {
                          const parts = detail.split('**');
                          const boldText = parts[1];
                          const normalText = parts[2];
                          return (
                            <div key={index} className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 hover:border-slate-700 transition-all">
                              <p className="text-sm text-slate-300">
                                {boldText && <strong className="text-emerald-400 font-bold">{boldText}</strong>}
                                {normalText}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-8 flex justify-center">
                        <button
                          id="study-completed-reward"
                          onClick={() => {
                            playSound.success();
                            onGainRewards(20, 30);
                            alert("¡Excelente estudio! Has ganado +20 XP y +30 Monedas por nutrirte con el conocimiento patrio.");
                            setSelectedFact(null);
                          }}
                          className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg shadow-lg border border-emerald-400/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5 text-emerald-100" />
                          MARCAR COMO ESTUDIADO
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* HEROES GALLERY SECTION */
                <div id="heroes-gallery-subcontainer" className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-950/80 border border-amber-900/30 rounded-2xl gap-3">
                    <div className="text-left">
                      <h3 className="font-bold text-amber-300 text-sm">🎖️ Salón Glorioso de Próceres de la Patria</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Has desbloqueado <span className="text-amber-400 font-extrabold">{userState.unlockedHeroes?.length || 3} de 11</span> figuras ilustres de Quisqueya.
                      </p>
                    </div>
                    <div className="text-[11px] font-semibold px-3 py-2 bg-slate-900/80 text-slate-300 border border-slate-800 rounded-lg max-w-sm text-left leading-normal">
                      💡 <span className="text-amber-400">¿Cómo desbloquear?</span> ¡Cada vez que ganas Desafíos, Puzles o Memory Match desbloqueas un prócer con 100% de garantía!
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-4">
                    {HERO_POOL_LIST.map((hero) => {
                      const isUnlocked = userState.unlockedHeroes?.includes(hero.id) || ['duarte', 'sanchez', 'mella'].includes(hero.id);

                      return (
                        <div
                          key={hero.id}
                          id={`gallery-hero-card-${hero.id}`}
                          className={`border rounded-2xl overflow-hidden p-3 transition-all duration-300 flex flex-col justify-between ${
                            isUnlocked
                              ? 'bg-[#0a0f1d] border-amber-500/40 shadow-xl hover:border-amber-400 hover:scale-[1.02]'
                              : 'bg-slate-950/90 border-slate-850 opacity-60'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Portrait image container */}
                            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-slate-950 border border-slate-800/60 relative flex items-center justify-center">
                              {isUnlocked ? (
                                <img
                                  src={hero.imgUrl}
                                  alt={hero.name}
                                  className="w-full h-full object-cover select-none"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-[#030712] flex flex-col items-center justify-center text-center p-3 select-none">
                                  <span className="text-4xl text-slate-800 font-black">?</span>
                                  <span className="text-[9px] text-slate-600 uppercase font-mono tracking-widest mt-2 block">Dato Oculto</span>
                                </div>
                              )}
                            </div>

                            {/* Info block */}
                            <div className="text-center">
                              <h4 className={`text-xs font-black truncate ${isUnlocked ? 'text-slate-150' : 'text-slate-600'}`}>
                                {isUnlocked ? hero.name : 'Dato Oculto'}
                              </h4>
                              <p className={`text-[9px] font-mono uppercase font-bold truncate mt-0.5 ${isUnlocked ? 'text-amber-500' : 'text-slate-700'}`}>
                                {isUnlocked ? hero.role : '🔐 Bloqueado'}
                              </p>
                            </div>
                          </div>

                          {/* Explanation block */}
                          {isUnlocked ? (
                            <p className="text-[10px] text-slate-400 mt-2 text-left leading-relaxed pt-2 border-t border-slate-900 font-medium">
                              {hero.description}
                            </p>
                          ) : (
                            <div className="mt-2 pt-2 border-t border-slate-950 text-center text-[8px] text-slate-650 font-mono">
                              Completa misiones o juegos para revelar
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MISIONES TAB */}
          {activeTab === 'misiones' && (
            <div className="space-y-6">
              <p className="text-sm text-slate-400 italic">
                Desbloquea misiones de campaña épicas basadas en eventos reales y héroes de la República Dominicana.
              </p>

              <div className="space-y-4">
                {/* Campaña 1 */}
                <div className="bg-slate-900/90 border border-amber-500/20 rounded-xl p-5 hover:border-amber-500/40 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4 items-start">
                      <div className="p-3 bg-amber-950/40 border border-amber-500/20 rounded-lg text-amber-500 font-bold font-mono">
                        CAP I
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-100">La Forja de la República (1838 - 1844)</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-xl">
                          Asiste a las reuniones clandestinas de La Trinitaria lideradas por Juan Pablo Duarte. Reune pólvora secreta y planifica la proclamación del 27 de febrero.
                        </p>
                        <div className="flex gap-4 mt-3 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-500" /> Zona Colonial</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-400" /> Nivel 1 requerido</span>
                        </div>
                      </div>
                    </div>
                    <button
                      id="launch-quest-cap1"
                      onClick={() => {
                        playSound.click();
                        onStartQuest('La Forja de la República', 'history');
                        onClose();
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-bold rounded-lg border border-amber-400/20 transition-all text-xs"
                    >
                      COMENZAR AVENTURA
                    </button>
                  </div>
                </div>

                {/* Campaña 2 */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 opacity-90 hover:border-slate-700 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4 items-start">
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-slate-400 font-bold font-mono">
                        CAP II
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-200">El Grito de Capotillo (Restauración)</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-xl">
                          Únete a las tropas del General Gregorio Luperón en el Cibao para restaurar la bandera tricolor que la anexión intentó arrebatarnos.
                        </p>
                        <div className="flex gap-4 mt-3 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-500" /> Fortaleza Ozama</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> Nivel 3 requerido</span>
                        </div>
                      </div>
                    </div>
                    <button
                      id="launch-quest-cap2"
                      onClick={() => {
                        playSound.click();
                        onStartQuest('El Grito de Capotillo', 'history');
                        onClose();
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-lg border border-red-500/20 transition-all text-xs"
                    >
                      JUGAR CAPÍTULO
                    </button>
                  </div>
                </div>

                {/* Campaña 3 */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 opacity-90 hover:border-slate-700 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4 items-start">
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-slate-400 font-bold font-mono">
                        CAP III
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-200">La Carta de los Compromisos (Símbolos)</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-xl">
                          Viaja al Congreso Nacional para redactar artículos dedicados a la soberanía, la Rosa de Bayahíbe e himnos que conmueven al patriotismo.
                        </p>
                        <div className="flex gap-4 mt-3 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-500" /> Congreso Nacional</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> Nivel 5 requerido</span>
                        </div>
                      </div>
                    </div>
                    <button
                      id="launch-quest-cap3"
                      onClick={() => {
                        playSound.click();
                        onStartQuest('La Carta de los Compromisos', 'civics');
                        onClose();
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold rounded-lg border border-blue-500/20 transition-all text-xs"
                    >
                      JUGAR CAPÍTULO
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DESAFÍOS (ENTRENAMIENTO) TAB */}
          {activeTab === 'desafios' && (
            <div className="space-y-6">
              <p className="text-sm text-slate-400 italic">
                Pon a prueba tu rapidez mental para memorizar y registrar hitos dominicanos. Completa estos retos para ganar aumentos drásticos de XP.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Drill 1 */}
                <div className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-blue-400 font-bold tracking-widest bg-blue-950/60 px-2 py-0.5 rounded uppercase">GEOGRAFÍA</span>
                      <span className="text-xs text-amber-400 font-mono font-bold flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> +50 XP</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-200 mt-3">Ruta de las 31 Provincias</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      ¿Puedes nombrar los límites geográficos y capitales de cada provincia dominicana? Completa este simulador de geolocalización.
                    </p>
                  </div>
                  <button
                    id="drill-geography"
                    onClick={() => executeChallengeDrill('d1', 'Ruta de las 31 Provincias')}
                    className="w-full mt-4 py-2 bg-blue-950/40 hover:bg-blue-900/40 text-blue-300 font-bold text-xs rounded border border-blue-500/40 hover:scale-[1.01] active:translate-y-0.5 transition-all text-center uppercase"
                  >
                    {completedDrills.includes('d1') ? '✓ RETO SUPERADO (Volver a jugar)' : 'INICIAR PRÁCTICA DEL RETO'}
                  </button>
                </div>

                {/* Drill 2 */}
                <div className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-indigo-400 font-bold tracking-widest bg-indigo-950/60 px-2 py-0.5 rounded uppercase">HISTORIA</span>
                      <span className="text-xs text-amber-400 font-mono font-bold flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> +50 XP</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-200 mt-3">Prueba de Fuego Trinitaria</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Responde 5 preguntas aleatorias de alta dificultad sobre las proclamaciones de libertad dominicanas desde 1844 hasta la restauración.
                    </p>
                  </div>
                  <button
                    id="drill-trinitaria"
                    onClick={() => executeChallengeDrill('d2', 'Prueba de Fuego Trinitaria')}
                    className="w-full mt-4 py-2 bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 font-bold text-xs rounded border border-indigo-500/40 hover:scale-[1.01] active:translate-y-0.5 transition-all text-center uppercase"
                  >
                    {completedDrills.includes('d2') ? '✓ RETO SUPERADO (Volver a jugar)' : 'INICIAR PRÁCTICA DEL RETO'}
                  </button>
                </div>

                {/* Drill 3 */}
                <div className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-purple-400 font-bold tracking-widest bg-purple-950/60 px-2 py-0.5 rounded uppercase">CULTURA</span>
                      <span className="text-xs text-amber-400 font-mono font-bold flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> +50 XP</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-200 mt-3">Maestro del Ritmo y Folclor</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Relaciona instrumentos tradicionales (tambora, güiro, acordeón) con su compás ideal, identificando letras célebres del folclor cibaeño y sureño.
                    </p>
                  </div>
                  <button
                    id="drill-folclore"
                    onClick={() => executeChallengeDrill('d3', 'Maestro del Ritmo y Folclor')}
                    className="w-full mt-4 py-2 bg-purple-950/40 hover:bg-purple-900/40 text-purple-300 font-bold text-xs rounded border border-purple-500/40 hover:scale-[1.01] active:translate-y-0.5 transition-all text-center uppercase"
                  >
                    {completedDrills.includes('d3') ? '✓ RETO SUPERADO (Volver a jugar)' : 'INICIAR PRÁCTICA DEL RETO'}
                  </button>
                </div>

                {/* Drill 4 */}
                <div className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-pink-400 font-bold tracking-widest bg-pink-950/60 px-2 py-0.5 rounded uppercase">DEPORTE</span>
                      <span className="text-xs text-amber-400 font-mono font-bold flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> +50 XP</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-200 mt-3">Salón de la Fama de Cooperstown</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Trivia exclusiva sobre peloteros inmortales dominicanos (Juan Marichal, Pedro Martínez, Vladimir Guerrero, David Ortiz) y sus hazañas.
                    </p>
                  </div>
                  <button
                    id="drill-baseball"
                    onClick={() => executeChallengeDrill('d4', 'Salón de la Fama de Cooperstown')}
                    className="w-full mt-4 py-2 bg-pink-950/40 hover:bg-pink-900/40 text-pink-300 font-bold text-xs rounded border border-pink-500/40 hover:scale-[1.01] active:translate-y-0.5 transition-all text-center uppercase"
                  >
                    {completedDrills.includes('d4') ? '✓ RETO SUPERADO (Volver a jugar)' : 'INICIAR PRÁCTICA DEL RETO'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LOGROS TAB */}
          {activeTab === 'logros' && (
            <div className="space-y-6">
              <p className="text-sm text-slate-400 italic">
                Sellarás tu patriotismo al desbloquear estos hitos de oro. Reclama tesoros únicos como monedas o gemas.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userState.achievements.map((ach) => (
                  <div 
                    key={ach.id} 
                    id={`achievement-row-${ach.id}`}
                    className={`border rounded-xl p-4 transition-all flex items-center justify-between gap-4 ${
                      ach.unlocked 
                        ? 'bg-slate-900/90 border-amber-500/40 shadow-inner' 
                        : 'bg-slate-950/70 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex gap-4 items-center">
                      <div className={`text-3xl p-3 rounded-lg ${
                        ach.unlocked 
                          ? 'bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 text-amber-300' 
                          : 'bg-slate-900 border border-slate-800 text-slate-500'
                      }`}>
                        {ach.icon}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className={`text-sm font-bold ${ach.unlocked ? 'text-amber-200' : 'text-slate-400'}`}>
                            {ach.title}
                          </h4>
                          {ach.unlocked && (
                            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded-full uppercase">
                              DESBLOQUEADO
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm">
                          {ach.description}
                        </p>
                        <span className="text-[11px] font-mono font-semibold text-emerald-400 mt-1.5 block">
                          Recompensa: {ach.reward}
                        </span>
                      </div>
                    </div>

                    {ach.unlocked ? (
                      <button
                        id={`claim-reward-${ach.id}`}
                        onClick={() => handleClaimAchievementReward(ach.id, ach.reward)}
                        className="px-3 py-1.5 bg-emerald-600/40 hover:bg-emerald-600/60 text-emerald-100 border border-emerald-500/40 hover:border-emerald-500 rounded text-xs transition duration-150 active:scale-95 whitespace-nowrap"
                      >
                        RECLAMAR
                      </button>
                    ) : (
                      <span className="text-xs font-mono text-slate-500 italic whitespace-nowrap">
                        Bloqueado
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-amber-500/20 bg-slate-950/90 flex justify-end">
          <button 
            id="tab-screen-close-bottom"
            onClick={() => { playSound.click(); onClose(); }}
            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold rounded-lg shadow-lg hover:scale-[1.01] active:scale-95 transition-all text-sm uppercase"
          >
            Regresar al Centro de Mando
          </button>
        </div>

      </div>
    </div>
  );
};
