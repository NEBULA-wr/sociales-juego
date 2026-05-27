import React from 'react';
import { playSound } from './AudioEngine';
import { ShoppingBag, Coins, Gem, Sparkles, Check, Flame } from 'lucide-react';
import { UserState } from '../types';

interface TiendaModalProps {
  userState: UserState;
  onClose: () => void;
  onBuyItem: (itemId: string, costType: 'coins' | 'gems', costValue: number, skinName?: string) => void;
}

export const TiendaModal: React.FC<TiendaModalProps> = ({
  userState,
  onClose,
  onBuyItem
}) => {
  const shopItems = [
    {
      id: 'gorra_trinitaria',
      name: 'Gorra Trinitaria Patriótica',
      desc: 'Una elegante gorra militar azul adornada con una escarapela tricolor dominicana.',
      costType: 'coins' as const,
      costValue: 400,
      icon: '🧢',
      category: 'Skin',
      skinId: 'gorra_trinitaria'
    },
    {
      id: 'mochila_larimar',
      name: 'Mochila de Coral y Larimar',
      desc: 'Un morral decorado con destellos de Larimar, la gema endémica exclusiva del sur del país.',
      costType: 'coins' as const,
      costValue: 700,
      icon: '🎒',
      category: 'Skin',
      skinId: 'mochila_larimar'
    },
    {
      id: 'amuleto_luperon',
      name: 'Amuleto de Gregorio Luperón',
      desc: 'Reliquia militar. Proporciona de forma permanente un +25% de XP extra para todas las trivias resueltas.',
      costType: 'gems' as const,
      costValue: 60,
      icon: '🎖️',
      category: 'Multiplicador',
      skinId: ''
    },
    {
      id: 'termo_cafe',
      name: 'Termo de Café Santo Domingo',
      desc: 'Un trago energizante del mejor café montañés criollo para agilizar el cerebro durante las trivias históricas.',
      costType: 'coins' as const,
      costValue: 150,
      icon: '☕',
      category: 'Consumible',
      skinId: ''
    }
  ];

  const handlePurchase = (item: typeof shopItems[0]) => {
    playSound.click();
    
    // Check funds
    if (item.costType === 'coins' && userState.coins < item.costValue) {
      playSound.error();
      alert(`¡No tienes suficientes monedas! Necesitas ${item.costValue} monedas (tienes ${userState.coins}). Resuelve desafíos rápidos para ganar más.`);
      return;
    }
    if (item.costType === 'gems' && userState.gems < item.costValue) {
      playSound.error();
      alert(`¡No tienes suficientes gemas! Necesitas ${item.costValue} gemas (tienes ${userState.gems}). Completa misiones de campaña para ganar gemas.`);
      return;
    }

    // Check duplicate skin
    if (item.category === 'Skin' && item.skinId && userState.unlockedSkins.includes(item.skinId)) {
      alert(`Ya posees el aspecto "${item.name}". ¡Vístelo desde el panel principal!`);
      return;
    }

    // Process purchase
    playSound.coin();
    onBuyItem(item.id, item.costType, item.costValue, item.skinId || undefined);
    alert(`¡Compra exitosa! Has adquirido: ${item.name}.`);
  };

  return (
    <div id="shop-modal-root" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border-2 border-emerald-500/40 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-emerald-500/20 bg-slate-950 flex justify-between items-center">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShoppingBag className="w-5 h-5" />
            <h3 className="font-extrabold text-slate-100 tracking-wider font-sans uppercase text-sm md:text-base">
              Mercaditos de Santo Domingo (Tienda)
            </h3>
          </div>
          <button 
            id="shop-close-btn"
            onClick={() => { playSound.click(); onClose(); }}
            className="text-slate-400 hover:text-white font-bold p-1 hover:bg-slate-800 rounded transition"
          >
            ✕
          </button>
        </div>

        {/* User Balance Bar */}
        <div className="bg-slate-950/90 p-3 border-b border-slate-850 px-6 flex justify-between items-center text-xs font-mono">
          <span className="text-slate-400 font-semibold uppercase">Saldo actual de EstudianteTop:</span>
          <div className="flex gap-4 items-center">
            <span id="shop-coin-balance" className="text-amber-400 flex items-center gap-1 font-bold">
              <Coins className="w-4 h-4 text-amber-400" /> {userState.coins} RD$
            </span>
            <span id="shop-gem-balance" className="text-teal-400 flex items-center gap-1 font-bold">
              <Gem className="w-4 h-4 text-teal-400" /> {userState.gems} 💎
            </span>
          </div>
        </div>

        {/* Shop Catalog List */}
        <div className="flex-1 overflow-y-auto p-6 md:grid md:grid-cols-2 md:gap-4 space-y-4 md:space-y-0 text-slate-100">
          {shopItems.map((item) => {
            const isSkinUnlocked = item.category === 'Skin' && item.skinId && userState.unlockedSkins.includes(item.skinId);
            const isSkinActive = isSkinUnlocked && userState.activeSkin === item.skinId;

            return (
              <div 
                key={item.id}
                id={`shop-item-card-${item.id}`}
                className={`p-4 border rounded-xl flex flex-col justify-between ${
                  isSkinActive 
                    ? 'bg-emerald-950/20 border-emerald-500/40' 
                    : isSkinUnlocked 
                      ? 'bg-slate-900/60 border-slate-800/80' 
                      : 'bg-slate-900 border-slate-800 hover:border-emerald-500/20'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-500 uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span className="text-3xl p-1.5 bg-slate-950 rounded-lg">{item.icon}</span>
                  </div>

                  <h4 className="font-bold text-sm text-slate-100 mt-2">{item.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-slate-850/60 mt-3">
                  <div className="text-xs font-mono font-bold">
                    {item.costType === 'coins' ? (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" /> {item.costValue} RD$
                      </span>
                    ) : (
                      <span className="text-teal-400 flex items-center gap-1">
                        <Gem className="w-3.5 h-3.5" /> {item.costValue} 💎
                      </span>
                    )}
                  </div>

                  {isSkinUnlocked ? (
                    isSkinActive ? (
                      <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded font-bold uppercase flex items-center gap-1">
                        <Check className="w-3 h-3" /> Vestido
                      </span>
                    ) : (
                      <button
                        id={`wear-skin-${item.id}`}
                        onClick={() => {
                          playSound.click();
                          onBuyItem(item.id, item.costType, 0, item.skinId); // Cost 0 triggers active toggle
                          alert(`¡Has vestido el aspecto: ${item.name}!`);
                        }}
                        className="px-2.5 py-1 text-[10px] bg-slate-800 hover:bg-slate-705 border border-slate-700 hover:border-emerald-500/30 text-slate-200 rounded font-semibold transition uppercase"
                      >
                        Vestir
                      </button>
                    )
                  ) : (
                    <button
                      id={`buy-btn-${item.id}`}
                      onClick={() => handlePurchase(item)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg leading-none transition-all uppercase text-[10px] tracking-wider"
                    >
                      Comprar
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
