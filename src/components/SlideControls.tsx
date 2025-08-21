// components/SlideControls.tsx
import React from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown, 
  Maximize2, 
  Minimize2,
  RotateCcw
} from 'lucide-react';

interface SlideControlsProps {
  sidebarCollapsed: boolean;
  headerCollapsed: boolean;
  onToggleSidebar: () => void;
  onToggleHeader: () => void;
  onToggleFullExpansion: () => void;
  onResetToDefault: () => void;
}

export const SlideControls: React.FC<SlideControlsProps> = ({
  sidebarCollapsed,
  headerCollapsed,
  onToggleSidebar,
  onToggleHeader,
  onToggleFullExpansion,
  onResetToDefault
}) => {
  return (
    <>
      {/* Controle do Sidebar - Aba lateral para expandir */}
      <div 
        className={`fixed left-0 top-1/2 transform -translate-y-1/2 z-50 transition-all duration-300 ${
          sidebarCollapsed ? 'translate-x-0' : '-translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={onToggleSidebar}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-r-lg shadow-lg transition-colors"
          title="Expandir Sidebar (Alt+S)"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Controle do Header - Aba superior para expandir */}
      <div 
        className={`fixed top-0 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
          headerCollapsed ? 'translate-y-0' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={onToggleHeader}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-b-lg shadow-lg transition-colors"
          title="Expandir Header (Alt+H)"
        >
          <ChevronDown size={20} />
        </button>
      </div>

      {/* Botão para ocultar Sidebar - Na borda direita do sidebar quando visível */}
      <div 
        className={`fixed left-80 top-1/2 transform -translate-y-1/2 z-50 transition-all duration-300 ${
          !sidebarCollapsed ? 'translate-x-0' : '-translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={onToggleSidebar}
          className="bg-gray-600 hover:bg-gray-700 text-white p-2 rounded-r-lg shadow-lg transition-colors"
          title="Ocultar Sidebar (Alt+S)"
        >
          <ChevronLeft size={20} />
        </button>
      </div>

      {/* Botão para ocultar Header - Na borda inferior do navbar completo quando visível */}
      <div 
        className={`fixed left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
          !headerCollapsed ? 'translate-y-0' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
        style={{ top: '118px' }}
      >
        <button
          onClick={onToggleHeader}
          className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-b-lg shadow-lg transition-colors"
          title="Ocultar Header (Alt+H)"
        >
          <ChevronUp size={20} />
        </button>
      </div>

      {/* Overlay de Keyboard Shortcuts - Agora no canto inferior direito */}
      <div className="fixed bottom-4 right-4 z-40">
        {(sidebarCollapsed || headerCollapsed) && (
          <div className="bg-gray-900/90 text-white px-3 py-2 rounded-lg text-xs font-medium">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-4">
                <span><kbd className="bg-gray-700 px-1 rounded">Alt+S</kbd> Sidebar</span>
                <span><kbd className="bg-gray-700 px-1 rounded">Alt+H</kbd> Header</span>
              </div>
              <div className="flex items-center gap-4">
                <span><kbd className="bg-gray-700 px-1 rounded">Alt+F</kbd> Expansão</span>
                <span><kbd className="bg-gray-700 px-1 rounded">Alt+R</kbd> Reset</span>
              </div>
            </div>
          </div>
        )}
      </div>

    </>
  );
};