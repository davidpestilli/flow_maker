// MediaControlsPanel.tsx - Painel de controles para mídia no HtmlDocument
import React from 'react';
import { 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Edit3,
  Image,
  Video,
  Type,
  Sliders
} from 'lucide-react';

interface MediaControlsPanelProps {
  isVisible: boolean;
  onClose?: () => void;
}

const MediaControlsPanel: React.FC<MediaControlsPanelProps> = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sliders size={20} className="text-blue-600" />
          <h3 className="font-semibold text-gray-800">Controles Avançados de Mídia</h3>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg p-4 border">
        <div className="flex items-center gap-2 mb-4">
          <Image size={20} className="text-blue-600" />
          <Video size={20} className="text-red-600" />
          <h4 className="font-medium text-gray-800">Controles Simplificados</h4>
        </div>
        
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex items-start gap-3">
            <AlignCenter size={16} className="text-blue-500 mt-0.5" />
            <div>
              <p className="font-medium">Alinhamento</p>
              <p className="text-gray-600 text-xs">Controles para alinhar à esquerda, centro, direita ou flutuar com texto ao redor</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Edit3 size={16} className="text-orange-500 mt-0.5" />
            <div>
              <p className="font-medium">Legendas</p>
              <p className="text-gray-600 text-xs">Passe o mouse sobre a mídia e clique no ícone ✏️</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dicas de Uso */}
      <div className="mt-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg">
        <div className="flex items-start gap-2">
          <Type size={16} className="text-amber-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-amber-800 mb-1">💡 Dicas de Uso:</p>
            <ul className="text-amber-700 space-y-1 text-xs">
              <li>• **Alinhamento básico** - esquerda, centro, direita</li>
              <li>• **Float com texto** - ←T e T→ fazem o texto fluir ao redor</li>
              <li>• **Controles visuais** - aparecem ao passar o mouse na mídia</li>
              <li>• **Legendas editáveis** - clique no ✏️ ao passar o mouse</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaControlsPanel;