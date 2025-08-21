// components/ModernContentEditor.tsx
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, FileText, Image, Video, Maximize2, Minimize2, Palette, Zap } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';

interface CustomContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

interface ModernContentEditorProps {
  initialContent: CustomContent;
  onSave: (content: CustomContent) => void;
  onCancel: () => void;
}

type TabType = 'text' | 'image' | 'video';

export const ModernContentEditor = ({ initialContent, onSave, onCancel }: ModernContentEditorProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const [content, setContent] = useState<CustomContent>(initialContent);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  // Prevenir scroll do body quando modal está aberto
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Fechar modal com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCancel();
      }
      
      // Atalho para salvar (Ctrl+S)
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        handleSave();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [content]);

  const updateContent = (field: keyof CustomContent, value: string) => {
    setContent(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const handleSave = () => {
    onSave(content);
    setHasUnsavedChanges(false);
    setLastSaved(new Date());
  };

  // Auto-save functionality
  useEffect(() => {
    if (!autoSaveEnabled || !hasUnsavedChanges) return;

    const autoSaveTimer = setTimeout(() => {
      handleSave();
    }, 30000); // Auto-save após 30 segundos

    return () => clearTimeout(autoSaveTimer);
  }, [content, hasUnsavedChanges, autoSaveEnabled]);

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        'Você tem alterações não salvas. Deseja sair sem salvar?'
      );
      if (!confirmLeave) return;
    }
    onCancel();
  };

  const tabs = [
    { 
      id: 'text' as TabType, 
      label: 'Editor de Texto', 
      icon: <FileText size={18} />,
      description: 'Editor de texto rico com formatação avançada'
    },
    { 
      id: 'image' as TabType, 
      label: 'Imagens', 
      icon: <Image size={18} />,
      description: 'Adicione imagens com URLs ou upload'
    },
    { 
      id: 'video' as TabType, 
      label: 'Vídeos', 
      icon: <Video size={18} />,
      description: 'Incorpore vídeos do YouTube, Vimeo e outros'
    }
  ];

  const currentTab = tabs.find(tab => tab.id === activeTab);

  if (isMinimized) {
    return createPortal(
      <div className="fixed bottom-4 right-4 z-[9999]">
        <button
          onClick={() => setIsMinimized(false)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200"
        >
          <Maximize2 size={16} />
          Editor de Conteúdo
          {hasUnsavedChanges && (
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
          )}
        </button>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center" style={{ left: 0, top: 0, right: 0, bottom: 0 }}>
      {/* Main Container - Fullscreen */}
      <div className="w-full h-full bg-white flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg">
              <Palette size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold">Editor de Conteúdo Personalizado</h1>
              <p className="text-blue-100 text-sm">
                {currentTab?.description}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Status de alterações */}
            {hasUnsavedChanges && (
              <div className="flex items-center gap-2 bg-yellow-500 bg-opacity-20 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse" />
                <span className="text-xs">
                  {autoSaveEnabled ? 'Auto-salva em 30s' : 'Não salvo'}
                </span>
              </div>
            )}
            
            {/* Status de última salvada */}
            {lastSaved && !hasUnsavedChanges && (
              <div className="flex items-center gap-2 bg-green-500 bg-opacity-20 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full" />
                <span className="text-xs">
                  Salvo {lastSaved.toLocaleTimeString()}
                </span>
              </div>
            )}
            
            {/* Botões de controle */}
            <button
              onClick={() => setIsMinimized(true)}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              title="Minimizar"
            >
              <Minimize2 size={18} />
            </button>
            
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              title="Fechar (ESC)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-gray-50 border-b border-gray-200 px-4">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 bg-white shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.icon}
                {tab.label}
                
                {/* Indicador de conteúdo */}
                {((tab.id === 'text' && content.text) ||
                  (tab.id === 'image' && content.imageUrl) ||
                  (tab.id === 'video' && content.videoUrl)) && (
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-auto bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <FileText size={24} />
                    Editor de Texto Rico
                  </h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Zap size={16} />
                    <span>Formatação avançada disponível</span>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <RichTextEditor
                    value={content.text || ''}
                    onChange={(value) => updateContent('text', value)}
                    placeholder="Comece a escrever seu conteúdo aqui... Use a barra de ferramentas para formatar o texto."
                    className="border-0"
                  />
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                    💡 Dicas do Editor
                  </h3>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Use <kbd className="bg-blue-100 px-1 rounded">Ctrl+B</kbd>, <kbd className="bg-blue-100 px-1 rounded">Ctrl+I</kbd>, <kbd className="bg-blue-100 px-1 rounded">Ctrl+U</kbd> para formatação rápida</li>
                    <li>• Clique no ícone 👁️ para ver o preview em tempo real</li>
                    <li>• Use as opções de cor para destacar partes importantes do texto</li>
                    <li>• Experimente diferentes fontes e tamanhos para criar hierarquia visual</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'image' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4">
                    <Image size={24} />
                    Adicionar Imagem
                  </h2>
                  
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      URL da Imagem
                    </label>
                    <input
                      type="url"
                      value={content.imageUrl || ''}
                      onChange={(e) => updateContent('imageUrl', e.target.value)}
                      placeholder="https://exemplo.com/imagem.jpg"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    
                    <p className="text-xs text-gray-500 mt-2">
                      Formatos suportados: JPG, PNG, GIF, SVG, WebP
                    </p>
                  </div>

                  {/* Preview da imagem */}
                  {content.imageUrl && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Preview</h3>
                      <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50">
                        <img
                          src={content.imageUrl}
                          alt="Preview"
                          className="max-w-full h-auto max-h-96 mx-auto rounded-lg shadow-sm"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          onLoad={(e) => {
                            e.currentTarget.style.display = 'block';
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'video' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4">
                    <Video size={24} />
                    Adicionar Vídeo
                  </h2>
                  
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      URL do Vídeo
                    </label>
                    <input
                      type="url"
                      value={content.videoUrl || ''}
                      onChange={(e) => updateContent('videoUrl', e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... ou https://vimeo.com/..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">Plataformas Suportadas:</h4>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• <strong>YouTube:</strong> https://www.youtube.com/watch?v=ID</li>
                        <li>• <strong>Vimeo:</strong> https://vimeo.com/ID</li>
                        <li>• <strong>Arquivo direto:</strong> https://exemplo.com/video.mp4</li>
                      </ul>
                    </div>
                  </div>

                  {content.videoUrl && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Preview</h3>
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200 rounded-lg p-8 text-center">
                        <div className="text-6xl mb-4">🎥</div>
                        <p className="text-lg font-medium text-gray-700 mb-2">
                          Vídeo será incorporado no modal
                        </p>
                        <p className="text-sm text-gray-500 break-all">
                          {content.videoUrl}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>💾 Ctrl+S para salvar</span>
              <span>•</span>
              <span>ESC para fechar</span>
            </div>
            
            {/* Toggle Auto-save */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSaveEnabled}
                  onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600">Auto-save</span>
              </label>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleCancel}
              className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors shadow-sm"
            >
              <Save size={16} />
              Salvar Conteúdo
              {hasUnsavedChanges && (
                <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};