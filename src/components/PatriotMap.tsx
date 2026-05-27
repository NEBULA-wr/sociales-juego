import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { playSound } from './AudioEngine';
import { MapPin, Info, Sparkles, AlertCircle, Compass, CheckCircle2 } from 'lucide-react';

interface PatriotMapProps {
  visitedSpots: string[];
  onVisitSpot: (id: string) => void;
}

interface LandmarkSpot {
  id: string;
  title: string;
  desc: string;
  lat: number;
  lng: number;
  coordFallback: string; // for vector SVG fallback coordinates
  cacique: string;
}

const LANDMARKS: LandmarkSpot[] = [
  { 
    id: 'marien', 
    title: 'Cacicazgo de Marién', 
    desc: 'Ubicado en el noroeste de la isla, gobernado por el dócil Cacique Guacanagarix. Fue la primera región donde desembarcó Cristóbal Colón y donde erigió el Fuerte de la Navidad usando madera de la encallada carabela Santa María.', 
    lat: 19.6000, 
    lng: -72.2000,
    coordFallback: 'top-[16%] left-[18%]',
    cacique: 'Cacique Guacanagarix'
  },
  { 
    id: 'magua', 
    title: 'Cacicazgo de Maguá', 
    desc: 'Ubicado en el noreste (región fructífera de la Vega Real de El Cibao) y liderado por el noble Cacique Guarionex. Un reino próspero, célebre por sus fértiles valles y generosos yacimientos de oro natural.', 
    lat: 19.3000, 
    lng: -70.1000,
    coordFallback: 'top-[22%] left-[68%]',
    cacique: 'Cacique Guarionex'
  },
  { 
    id: 'maguana', 
    title: 'Cacicazgo de Maguana', 
    desc: 'Ubicado en el valle central de la isla, gobernado por el valiente guerrero Caonabo. Fue el bastión militar impenetrable del pueblo combatiente y centro de gran resistencia contra los conquistadores.', 
    lat: 18.9000, 
    lng: -71.1000,
    coordFallback: 'top-[44%] left-[48%]',
    cacique: 'Cacique Caonabo'
  },
  { 
    id: 'jaragua', 
    title: 'Cacicazgo de Jaragua', 
    desc: 'Ubicado en el suroeste de la isla de Quisqueya, liderado por el sabio Cacique Bohechío y posteriormente por su hermana, la célebre poetisa y heroína Anacaona. Centro indiscutible de la sofisticación cultural, el folclor, areítos y danzas ancestrales.', 
    lat: 18.5000, 
    lng: -72.6000,
    coordFallback: 'bottom-[18%] left-[18%]',
    cacique: 'Cacica Anacaona y Bohechío'
  },
  { 
    id: 'higuey', 
    title: 'Cacicazgo de Higüey', 
    desc: 'Ubicado en el extremo oriental de la de Quisqueya, regido por el implacable Cacique Cayacoa. Espléndido territorio indómito dominado por acantilados, y el último de los reinos tradicionales en oponer una feroz defensa armada frente a la conquista.', 
    lat: 18.6000, 
    lng: -68.8000,
    coordFallback: 'bottom-[35%] right-[12%]',
    cacique: 'Cacique Cayacoa y Cotubanamá'
  }
];

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.length > 10;

export const PatriotMap: React.FC<PatriotMapProps> = ({ visitedSpots, onVisitSpot }) => {
  const [selectedSpot, setSelectedSpot] = useState<LandmarkSpot | null>(null);

  const handleSpotSelect = (spot: LandmarkSpot) => {
    playSound.coin();
    setSelectedSpot(spot);
    onVisitSpot(spot.id);
  };

  // 1. STANDARD GOOGLE MAP IMPLEMENTATION (When API Key is Provided)
  if (hasValidKey) {
    return (
      <div id="google-maps" className="w-full h-full relative flex flex-col">
        {/* Real Google Map Frame Container */}
        <div id="gmp-map-shell" className="w-full h-[320px] rounded-2xl overflow-hidden border-2 border-slate-800 shadow-inner">
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              defaultCenter={{ lat: 18.4728, lng: -69.8856 }}
              defaultZoom={15}
              mapId="DR_COLONIAL_GAME_MAP"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
              gestureHandling={'cooperative'}
            >
              {LANDMARKS.map((spot) => {
                const visited = visitedSpots.includes(spot.id);
                return (
                  <AdvancedMarker
                    key={spot.id}
                    position={{ lat: spot.lat, lng: spot.lng }}
                    title={spot.title}
                    onClick={() => handleSpotSelect(spot)}
                  >
                    <Pin 
                      background={visited ? '#10b981' : '#f59e0b'} 
                      borderColor={visited ? '#047857' : '#b45309'}
                      glyphColor="#fff"
                      scale={1.1}
                    />
                  </AdvancedMarker>
                );
              })}
            </Map>
          </APIProvider>
        </div>

        {/* Selected Spot Details Indicator inside Map Modal */}
        {selectedSpot ? (
          <div id="google-spot-card" className="mt-3 p-3.5 bg-slate-950 border border-emerald-500/20 rounded-xl animate-fade-in flex items-start gap-2.5">
            <div className="text-xl shrink-0 mt-0.5">🌟</div>
            <div>
              <h5 className="font-bold text-amber-300 text-xs flex flex-wrap items-center gap-1.5 leading-none">
                {selectedSpot.title}
                {visitedSpots.includes(selectedSpot.id) && (
                  <span className="bg-emerald-950 text-emerald-400 border border-emerald-550/30 px-1.5 py-0.5 rounded-full text-[8px] font-mono leading-none tracking-widest font-black uppercase">
                    Visitado
                  </span>
                )}
                <span className="bg-[#1e1b4b] text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded-full text-[8px] font-mono leading-none font-bold uppercase">
                  Líder: {selectedSpot.cacique}
                </span>
              </h5>
              <p className="text-[11px] text-slate-300 leading-normal mt-1.5">
                {selectedSpot.desc}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-2 text-center text-[10px] text-slate-500 italic py-1 border-t border-slate-900 flex items-center justify-center gap-1">
            <Info className="w-3.5 h-3.5" /> Haz click en los marcadores del mapa satelital satelital de la Zona Colonial para explorarlos.
          </div>
        )}
      </div>
    );
  }

  // 2. STUNNING HIGH RESOLUTION VECTOR MAP FALLBACK (When No Key is Saved Yet)
  return (
    <div id="vector-map-fallback" className="w-full h-full relative flex flex-col">
      
      {/* Visual responsive map canvas with authentic high resolution physical map background */}
      <div className="relative w-full rounded-2xl border-4 border-[#122347] bg-[#02050c] overflow-hidden flex flex-col justify-between p-4 min-h-[460px] md:min-h-[550px] shadow-2xl">
        {/* Authentic high-res map of Dominican Republic (Taino kingdoms) */}
        <img 
          src="https://i.pinimg.com/1200x/e0/65/52/e065527c4307773b6b158902836ad8a5.jpg" 
          alt="Mapa Físico Histórico Taino" 
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover z-0 brightness-[0.72] contrast-[1.10]"
        />

        {/* Retro Grid Background overlay */}
        <div className="absolute inset-0 bg-sonar-grid opacity-15 pointer-events-none z-1" />
        
        {/* Ocean compass drawing */}
        <Compass className="absolute top-1/3 left-1/4 transform -translate-x-1/2 -translate-y-1/2 text-white/10 w-24 h-24 pointer-events-none select-none z-1" />

        {/* Map Header details */}
        <div className="z-10 bg-[#060c18]/95 px-4 py-2.5 rounded-xl border border-[#1d3d7a]/60 max-w-[250px] backdrop-blur-md shadow-lg">
          <span className="text-[9px] font-mono text-emerald-400 font-extrabold tracking-widest uppercase block leading-none">GEOGRAFÍA PRECOLOMBINA</span>
          <h5 className="text-[12px] font-black text-slate-100 uppercase tracking-wide mt-1 leading-tight">LOS 5 CACICAZGOS TAÍNOS</h5>
          <p className="text-[8px] text-slate-400 font-medium leading-none mt-1">Isla de Quisqueya / La Española</p>
        </div>

        {/* Pins markers layout on the Taino Map Kingdoms */}
        {LANDMARKS.map((spot) => {
          const visited = visitedSpots.includes(spot.id);
          const isSelected = selectedSpot?.id === spot.id;
          return (
            <button
              key={spot.id}
              id={`patriot-pin-${spot.id}`}
              onClick={() => handleSpotSelect(spot)}
              className={`absolute z-10 ${spot.coordFallback} p-2 px-3 rounded-full border shadow-2xl flex items-center gap-2 transition-all text-[11px] uppercase font-black tracking-wider hover:scale-110 active:scale-95 ${
                visited
                  ? 'bg-emerald-950/95 border-emerald-400 text-emerald-250 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : 'bg-amber-950/95 border-amber-400 text-amber-300 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.4)]'
              } ${
                isSelected ? 'ring-2 ring-white bg-slate-900 text-white scale-115 z-20' : ''
              }`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${visited ? 'bg-emerald-400' : 'bg-amber-400'} shrink-0`} />
              <span className="truncate max-w-[125px] font-sans font-extrabold">{spot.title.replace('Cacicazgo de ', '')}</span>
            </button>
          );
        })}

        {/* Legend Panel */}
        <div className="z-10 bg-[#060c18]/90 border border-slate-800/80 p-2.5 rounded-xl backdrop-blur-md max-w-[210px] shadow-lg self-end mt-auto text-left">
          <div className="flex gap-1.5 items-start">
            <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h6 className="text-[9px] font-black text-slate-200 leading-none">Ruta de Exploración</h6>
              <p className="text-[8px] text-slate-400 leading-normal mt-1">
                Haz click en las 5 cabeceras para dominar la historia indígena precolonial y ganarte la medalla de Quisqueya.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Selected spot details in the vector fallback */}
      {selectedSpot ? (
        <div id="fallback-spot-card" className="mt-3 p-3.5 bg-slate-950 border border-slate-920 rounded-xl animate-fade-in">
          <h5 className="font-bold text-amber-300 text-xs flex flex-wrap items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {selectedSpot.title}
            {visitedSpots.includes(selectedSpot.id) && (
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full text-[8.5px] font-mono leading-none font-bold uppercase shrink-0">
                ¡Visto!
              </span>
            )}
            <span className="bg-[#1e1b4b] text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded-full text-[8.5px] font-mono leading-none font-bold uppercase">
              Líder: {selectedSpot.cacique}
            </span>
          </h5>
          <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
            {selectedSpot.desc}
          </p>
        </div>
      ) : (
        <div className="mt-2 text-center text-[10px] text-slate-500 italic py-1 border-t border-slate-900 flex items-center justify-center gap-1 leading-none">
          <Info className="w-3.5 h-3.5" /> Elige un punto parpadeante arriba para iniciar la exploración histórica de la era colonial.
        </div>
      )}
    </div>
  );
};
