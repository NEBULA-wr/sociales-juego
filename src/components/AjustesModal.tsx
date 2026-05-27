import React, { useState } from 'react';
import { playSound, toggleMute, getMuteState } from './AudioEngine';
import { Settings, Volume2, VolumeX, RotateCcw, Award, Shield, User } from 'lucide-react';
import { UserState } from '../types';

interface AjustesModalProps {
  userState: UserState;
  onClose: () => void;
  onUpdateName: (newName: string) => void;
  onResetProgress: () => void;
}

export const AjustesModal: React.FC<AjustesModalProps> = ({
  userState,
  onClose,
  onUpdateName,
  onResetProgress
}) => {
  const [tempName, setTempName] = useState(userState.name);
  const [muted, setMuted] = useState(getMuteState());

  const handleSaveName = () => {
    playSound.click();
    if (!tempName.trim()) {
      alert('Por favor introduce un nombre válido.');
      return;
    }
    onUpdateName(tempName.trim());
    alert('¡Nombre de usuario actualizado con éxito!');
  };

  const handleMuteToggle = () => {
    const isMutedNow = toggleMute();
    setMuted(isMutedNow);
    if (!isMutedNow) {
      playSound.click();
    }
  };

  return (
    <div id="settings-modal-root" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border-2 border-slate-700/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-300">
            <Settings className="w-5 h-5" />
            <h3 className="font-extrabold text-slate-100 tracking-wider font-sans uppercase text-sm md:text-base">
              Ajustes de Estudiante
            </h3>
          </div>
          <button 
            id="settings-close-btn"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-bold p-1 hover:bg-slate-800 rounded transition"
          >
            ✕
          </button>
        </div>

        {/* Configurations Body */}
        <div className="p-6 space-y-6 text-slate-200">
          
          {/* User Profile configure */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-500" /> Nombre de Patriota:
            </label>
            <div className="flex gap-2">
              <input
                id="settings-username-input"
                type="text"
                maxLength={18}
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded px-3 py-1.5 text-sm text-slate-200 font-sans font-medium"
                placeholder="Nombre de estudiante..."
              />
              <button
                id="save-username-btn"
                onClick={handleSaveName}
                className="px-4 py-1.5 bg-amber-500 text-amber-950 font-bold rounded text-xs hover:bg-amber-400 active:scale-95 transition-all uppercase"
              >
                Guardar
              </button>
            </div>
          </div>

          {/* Sound Synthesizer control */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold text-slate-100">Efectos de Sonido</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">Habilita chirridos y sintetizadores retro de victoria.</p>
            </div>
            
            <button
              id="sound-toggle-btn"
              onClick={handleMuteToggle}
              className={`p-3 rounded-xl border flex items-center justify-center transition-all ${
                muted 
                  ? 'bg-red-950/40 border-red-500/20 text-red-400' 
                  : 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
              }`}
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Credits info */}
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850 text-[11px] text-slate-400 leading-relaxed space-y-2">
            <h5 className="font-bold text-slate-300 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-blue-500" /> Quisqueya S. XIX
            </h5>
            <p>
              Este juego rinde homenaje a los héroes nacionales de la República Dominicana, ofreciendo una simulación asíncrona de trivia, exploración geográfica y debate parlamentario.
            </p>
            <p className="font-mono text-[9px] text-slate-500 italic uppercase">
              Desarrollado en la República Dominicana — 2026
            </p>
          </div>

          {/* Reset progress */}
          <div className="pt-4 border-t border-slate-850">
            <button
              id="reset-progress-btn"
              onClick={() => {
                playSound.error();
                if (window.confirm('¿Seguro que deseas reiniciar tu progreso? Se perderá todo tu arsenal, monedas, gemas, niveles de XP y aspectos.')) {
                  onResetProgress();
                  alert('Progreso reiniciado.');
                  onClose();
                }
              }}
              className="w-full py-2.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-300 font-bold border border-red-500/20 hover:border-red-500/40 rounded-lg text-xs transition duration-150 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              REINICIAR TODA LA PARTIDA
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
