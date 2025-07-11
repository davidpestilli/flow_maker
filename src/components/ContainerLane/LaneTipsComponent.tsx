// ===== ARQUIVO 6: PainelResumo/LaneTipsComponent.tsx =====
// Seção de dicas e orientações
import React from 'react';

export const LaneTipsSection: React.FC = () => {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <h4 className="text-sm font-semibold text-yellow-800 mb-2">💡 Dicas</h4>
      <div className="text-xs text-yellow-700 space-y-1">
        <div>• Clique em uma lane acima para editá-la</div>
        <div>• Use cores contrastantes para facilitar a leitura</div>
        <div>• Templates aplicam cores automaticamente a todas as lanes</div>
        <div>• Reordene as lanes usando os botões ↑ ↓</div>
        <div>• Mínimo de 2 lanes, máximo de 5 lanes por container</div>
      </div>
    </div>
  );
};