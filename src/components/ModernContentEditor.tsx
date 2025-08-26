// components/ModernContentEditor.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, FileText, Image, Video, Maximize2, Minimize2, Palette, Zap, Upload, Trash2, Clipboard, ExternalLink } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';
import { FlowService } from '../services/flowService';

interface CustomContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
}

interface ModernContentEditorProps {
  initialContent: CustomContent;
  onSave: (content: CustomContent) => void;
  onCancel: () => void;
  nodeId: string; // ID do nó para associar o vídeo
}

type TabType = 'text' | 'image' | 'video' | 'link';

export const ModernContentEditor = ({ initialContent, onSave, onCancel, nodeId }: ModernContentEditorProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const [content, setContent] = useState<CustomContent>(initialContent);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  
  // Estados para upload de vídeo
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Estados para upload de imagem
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState(0);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [pasteAreaActive, setPasteAreaActive] = useState(false);
  const imageFileInputRef = useRef<HTMLInputElement>(null);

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

  // Função para upload de vídeo
  const handleVideoUpload = async (file: File) => {
    setIsUploadingVideo(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      console.log('🎬 Iniciando upload de vídeo:', file.name);
      
      // Simular progresso de upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const result = await FlowService.uploadVideo(file, nodeId);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.videoUrl) {
        updateContent('videoUrl', result.videoUrl);
        console.log('✅ Upload de vídeo concluído:', result.videoUrl);
        
        // Limpar progresso após um breve delay
        setTimeout(() => {
          setIsUploadingVideo(false);
          setUploadProgress(0);
        }, 1000);
      } else {
        throw new Error(result.error || 'Erro no upload');
      }

    } catch (error) {
      console.error('❌ Erro no upload de vídeo:', error);
      setUploadError(error instanceof Error ? error.message : 'Erro desconhecido');
      setIsUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  // Função para remover vídeo
  const handleVideoRemove = async () => {
    if (!content.videoUrl) return;

    const confirmDelete = window.confirm(
      'Tem certeza que deseja remover este vídeo? Esta ação não pode ser desfeita.'
    );

    if (!confirmDelete) return;

    try {
      console.log('🗑️ Removendo vídeo:', content.videoUrl);
      
      const result = await FlowService.deleteVideo(content.videoUrl);
      
      if (result.success) {
        updateContent('videoUrl', '');
        console.log('✅ Vídeo removido com sucesso');
      } else {
        console.warn('⚠️ Erro ao remover vídeo do storage:', result.error);
        // Mesmo com erro no storage, remove da interface
        updateContent('videoUrl', '');
      }
    } catch (error) {
      console.error('❌ Erro ao remover vídeo:', error);
      // Mesmo com erro, remove da interface
      updateContent('videoUrl', '');
    }
  };

  // Handler para seleção de arquivo
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleVideoUpload(file);
    }
    // Limpar input para permitir re-seleção do mesmo arquivo
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ===============================================
  // FUNÇÕES PARA IMAGENS
  // ===============================================

  // Função para upload de imagem
  const handleImageUpload = async (file: File) => {
    setIsUploadingImage(true);
    setImageUploadProgress(0);
    setImageUploadError(null);

    try {
      console.log('🖼️ Iniciando upload de imagem:', file.name);
      
      // Simular progresso de upload
      const progressInterval = setInterval(() => {
        setImageUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const result = await FlowService.uploadImage(file, nodeId);
      
      clearInterval(progressInterval);
      setImageUploadProgress(100);

      if (result.success && result.imageUrl) {
        updateContent('imageUrl', result.imageUrl);
        console.log('✅ Upload de imagem concluído:', {
          url: result.imageUrl,
          compressed: result.compressed,
          originalSize: result.originalSize,
          finalSize: result.fileSize
        });
        
        // Limpar progresso após um breve delay
        setTimeout(() => {
          setIsUploadingImage(false);
          setImageUploadProgress(0);
        }, 1000);
      } else {
        throw new Error(result.error || 'Erro no upload');
      }

    } catch (error) {
      console.error('❌ Erro no upload de imagem:', error);
      setImageUploadError(error instanceof Error ? error.message : 'Erro desconhecido');
      setIsUploadingImage(false);
      setImageUploadProgress(0);
    }
  };

  // Função para processar colagem de imagem
  const handleImagePaste = async (event: ClipboardEvent) => {
    event.preventDefault();
    
    if (!event.clipboardData?.items) {
      console.log('⚠️ Clipboard não contém dados');
      setImageUploadError('Clipboard vazio ou não acessível');
      return;
    }

    setIsUploadingImage(true);
    setImageUploadError(null);

    try {
      console.log('📋 Processando colagem de imagem...');
      
      // Procurar por item de imagem no clipboard
      const items = Array.from(event.clipboardData.items);
      console.log('📋 Items encontrados:', items.map(item => ({ kind: item.kind, type: item.type })));
      
      const imageItem = items.find(item => item.kind === 'file' && item.type.startsWith('image/'));
      
      if (!imageItem) {
        throw new Error('Nenhuma imagem encontrada no clipboard');
      }

      const file = imageItem.getAsFile();
      if (!file) {
        throw new Error('Não foi possível obter arquivo da imagem');
      }

      console.log('📋 Arquivo de imagem obtido:', {
        name: file.name,
        size: file.size,
        type: file.type
      });

      // Usar a função de upload diretamente
      const result = await FlowService.uploadImage(file, nodeId);

      if (result.success && result.imageUrl) {
        updateContent('imageUrl', result.imageUrl);
        console.log('✅ Imagem colada com sucesso:', {
          url: result.imageUrl,
          compressed: result.compressed,
          originalSize: result.originalSize,
          finalSize: result.fileSize
        });
      } else {
        throw new Error(result.error || 'Erro no upload da imagem');
      }

    } catch (error) {
      console.error('❌ Erro ao colar imagem:', error);
      setImageUploadError(error instanceof Error ? error.message : 'Erro ao colar imagem');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Função para remover imagem
  const handleImageRemove = async () => {
    if (!content.imageUrl) return;

    const confirmDelete = window.confirm(
      'Tem certeza que deseja remover esta imagem? Esta ação não pode ser desfeita.'
    );

    if (!confirmDelete) return;

    try {
      console.log('🗑️ Removendo imagem:', content.imageUrl);
      
      const result = await FlowService.deleteImage(content.imageUrl);
      
      if (result.success) {
        updateContent('imageUrl', '');
        console.log('✅ Imagem removida com sucesso');
      } else {
        console.warn('⚠️ Erro ao remover imagem do storage:', result.error);
        // Mesmo com erro no storage, remove da interface
        updateContent('imageUrl', '');
      }
    } catch (error) {
      console.error('❌ Erro ao remover imagem:', error);
      // Mesmo com erro, remove da interface
      updateContent('imageUrl', '');
    }
  };

  // Handler para seleção de arquivo de imagem
  const handleImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
    // Limpar input para permitir re-seleção do mesmo arquivo
    if (imageFileInputRef.current) {
      imageFileInputRef.current.value = '';
    }
  };

  const handleSave = useCallback(() => {
    onSave(content);
    setHasUnsavedChanges(false);
    setLastSaved(new Date());
  }, [content, onSave]);

  // Auto-save functionality
  useEffect(() => {
    let autoSaveTimer: NodeJS.Timeout | null = null;
    
    if (autoSaveEnabled && hasUnsavedChanges) {
      autoSaveTimer = setTimeout(() => {
        handleSave();
      }, 30000); // Auto-save após 30 segundos
    }

    return () => {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
    };
  }, [content, hasUnsavedChanges, autoSaveEnabled, handleSave]);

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
      description: 'Upload de vídeos ou incorpore vídeos externos'
    },
    { 
      id: 'link' as TabType, 
      label: 'Link', 
      icon: <ExternalLink size={18} />,
      description: 'Adicione um link para redirecionar em nova aba'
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
                  
                  {/* Área de colagem de imagens */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Clipboard size={20} />
                      Colar Imagem
                    </h3>
                    
                    <div 
                      className={`p-6 border-2 border-dashed rounded-lg transition-all duration-200 ${
                        pasteAreaActive 
                          ? 'border-blue-400 bg-blue-50' 
                          : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                      } ${isUploadingImage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      onPaste={handleImagePaste as any}
                      onFocus={() => setPasteAreaActive(true)}
                      onBlur={() => setPasteAreaActive(false)}
                      onClick={async () => {
                        if ('clipboard' in navigator && 'read' in navigator.clipboard) {
                          try {
                            const clipboardItems = await navigator.clipboard.read();
                            const event = new ClipboardEvent('paste', {
                              clipboardData: new DataTransfer()
                            });
                            
                            // Criar um evento simulado com os itens do clipboard
                            for (const item of clipboardItems) {
                              for (const type of item.types) {
                                if (type.startsWith('image/')) {
                                  const blob = await item.getType(type);
                                  const file = new File([blob], `pasted-image-${Date.now()}.${type.split('/')[1]}`, {
                                    type: type
                                  });
                                  
                                  // Processar diretamente o arquivo
                                  setIsUploadingImage(true);
                                  setImageUploadError(null);
                                  
                                  const result = await FlowService.uploadImage(file, nodeId);
                                  
                                  if (result.success && result.imageUrl) {
                                    updateContent('imageUrl', result.imageUrl);
                                    console.log('✅ Imagem colada com sucesso:', result.imageUrl);
                                  } else {
                                    setImageUploadError(result.error || 'Erro no upload da imagem');
                                  }
                                  
                                  setIsUploadingImage(false);
                                  return;
                                }
                              }
                            }
                            
                            setImageUploadError('Nenhuma imagem encontrada no clipboard');
                          } catch (error) {
                            console.log('💡 Clipboard API não disponível, use Ctrl+V');
                          }
                        }
                      }}
                      tabIndex={0}
                    >
                      <div className="text-center">
                        <Clipboard size={32} className={`mx-auto mb-3 ${pasteAreaActive ? 'text-blue-500' : 'text-gray-400'}`} />
                        <p className="text-lg font-medium text-gray-700 mb-2">
                          {isUploadingImage ? 'Processando imagem...' : 'Clique aqui e cole uma imagem (Ctrl+V)'}
                        </p>
                        <p className="text-sm text-gray-500">
                          Copie uma imagem e cole aqui ou clique para acessar clipboard
                        </p>
                      </div>
                      
                      {/* Barra de progresso para colagem */}
                      {isUploadingImage && (
                        <div className="mt-4">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }} />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Erro de upload */}
                    {imageUploadError && (
                      <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm">
                          <strong>Erro:</strong> {imageUploadError}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* OU separador */}
                  <div className="flex items-center justify-center my-6">
                    <div className="flex-1 border-t border-gray-300"></div>
                    <span className="px-4 text-gray-500 text-sm font-medium">OU</span>
                    <div className="flex-1 border-t border-gray-300"></div>
                  </div>

                  {/* Upload de arquivo */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Upload size={20} />
                      Upload de Arquivo
                    </h3>
                    
                    <input
                      ref={imageFileInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml,image/bmp"
                      onChange={handleImageFileSelect}
                      className="hidden"
                    />
                    
                    <div className="space-y-4">
                      <button
                        onClick={() => imageFileInputRef.current?.click()}
                        disabled={isUploadingImage}
                        className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex flex-col items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Upload size={32} className="text-gray-400" />
                        <div className="text-center">
                          <p className="text-lg font-medium text-gray-700">
                            {isUploadingImage ? 'Fazendo upload...' : 'Clique para fazer upload'}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            JPG, PNG, GIF, WebP, SVG, BMP (máx. 10MB)
                          </p>
                        </div>
                      </button>
                      
                      {/* Barra de progresso do upload */}
                      {isUploadingImage && imageUploadProgress > 0 && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Progresso do upload</span>
                            <span>{imageUploadProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${imageUploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* OU separador */}
                  <div className="flex items-center justify-center my-6">
                    <div className="flex-1 border-t border-gray-300"></div>
                    <span className="px-4 text-gray-500 text-sm font-medium">OU</span>
                    <div className="flex-1 border-t border-gray-300"></div>
                  </div>
                  
                  {/* URL externa */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">URL Externa</h3>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      URL da Imagem
                    </label>
                    <input
                      type="url"
                      value={content.imageUrl || ''}
                      onChange={(e) => updateContent('imageUrl', e.target.value)}
                      placeholder="https://exemplo.com/imagem.jpg"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isUploadingImage}
                    />
                    
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">💡 Dica:</h4>
                      <p className="text-sm text-blue-700">
                        Para melhor performance, use a função de colar ou upload. 
                        As imagens serão automaticamente otimizadas e comprimidas.
                      </p>
                    </div>
                  </div>

                  {/* Preview da imagem */}
                  {content.imageUrl && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-800">Preview</h3>
                        {content.imageUrl.includes('supabase') && (
                          <button
                            onClick={handleImageRemove}
                            className="flex items-center gap-2 px-3 py-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors text-sm"
                          >
                            <Trash2 size={16} />
                            Remover
                          </button>
                        )}
                      </div>
                      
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
                        
                        {content.imageUrl.includes('supabase') && (
                          <div className="mt-3 text-center">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              Hospedado no Supabase Storage
                            </div>
                          </div>
                        )}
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
                  
                  {/* Upload de arquivo */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Upload size={20} />
                      Upload de Vídeo
                    </h3>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    
                    <div className="space-y-4">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingVideo}
                        className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex flex-col items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Upload size={32} className="text-gray-400" />
                        <div className="text-center">
                          <p className="text-lg font-medium text-gray-700">
                            {isUploadingVideo ? 'Fazendo upload...' : 'Clique para fazer upload'}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Suporta MP4, WebM, MOV, AVI (máx. 100MB)
                          </p>
                        </div>
                      </button>
                      
                      {/* Barra de progresso */}
                      {isUploadingVideo && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Progresso do upload</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                      
                      {/* Erro de upload */}
                      {uploadError && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-red-700 text-sm">
                            <strong>Erro no upload:</strong> {uploadError}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* OU separador */}
                  <div className="flex items-center justify-center my-6">
                    <div className="flex-1 border-t border-gray-300"></div>
                    <span className="px-4 text-gray-500 text-sm font-medium">OU</span>
                    <div className="flex-1 border-t border-gray-300"></div>
                  </div>
                  
                  {/* URL externa */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">URL Externa</h3>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      URL do Vídeo
                    </label>
                    <input
                      type="url"
                      value={content.videoUrl || ''}
                      onChange={(e) => updateContent('videoUrl', e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... ou https://vimeo.com/..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isUploadingVideo}
                    />
                    
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">Plataformas Suportadas:</h4>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• <strong>YouTube:</strong> https://www.youtube.com/watch?v=ID</li>
                        <li>• <strong>Vimeo:</strong> https://vimeo.com/ID</li>
                        <li>• <strong>Arquivo direto:</strong> https://exemplo.com/video.mp4</li>
                        <li>• <strong>Upload próprio:</strong> Arquivos enviados para o Supabase Storage</li>
                      </ul>
                    </div>
                  </div>

                  {/* Preview do vídeo */}
                  {content.videoUrl && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-800">Preview</h3>
                        {content.videoUrl.includes('supabase') && (
                          <button
                            onClick={handleVideoRemove}
                            className="flex items-center gap-2 px-3 py-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors text-sm"
                          >
                            <Trash2 size={16} />
                            Remover
                          </button>
                        )}
                      </div>
                      
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200 rounded-lg p-8 text-center">
                        <div className="text-6xl mb-4">🎥</div>
                        <p className="text-lg font-medium text-gray-700 mb-2">
                          Vídeo será reproduzido no modal de visualização
                        </p>
                        <p className="text-sm text-gray-500 break-all max-w-full">
                          {content.videoUrl}
                        </p>
                        {content.videoUrl.includes('supabase') && (
                          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            Hospedado no Supabase Storage
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'link' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4">
                    <ExternalLink size={24} />
                    Adicionar Link de Redirecionamento
                  </h2>
                  
                  {/* Configuração do Link */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <ExternalLink size={20} />
                      URL do Link
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="linkUrl" className="block text-sm font-medium text-gray-700 mb-2">
                          URL de Destino
                        </label>
                        <input
                          id="linkUrl"
                          type="url"
                          value={content.linkUrl || ''}
                          onChange={(e) => updateContent('linkUrl', e.target.value)}
                          placeholder="https://exemplo.com"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                        <p className="text-sm text-gray-500 mt-2">
                          Insira a URL completa que será aberta em uma nova aba quando o usuário clicar no nó no modo interativo.
                        </p>
                      </div>

                      {/* Validação da URL */}
                      {content.linkUrl && (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                            <ExternalLink size={16} />
                            Preview do Link
                          </h4>
                          <div className="flex items-center gap-3">
                            <p className="text-sm text-blue-700 break-all flex-1">
                              {content.linkUrl}
                            </p>
                            <button
                              onClick={() => window.open(content.linkUrl, '_blank')}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors flex items-center gap-1"
                            >
                              <ExternalLink size={14} />
                              Testar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Instruções */}
                  <div className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center gap-2">
                      <Zap size={20} />
                      Como Funciona
                    </h3>
                    <div className="space-y-3 text-sm text-green-700">
                      <p>
                        <strong>No Modo Interativo:</strong> Quando um usuário clicar neste nó, será redirecionado 
                        automaticamente para o link configurado em uma nova aba do navegador.
                      </p>
                      <p>
                        <strong>Formatos Aceitos:</strong>
                      </p>
                      <ul className="ml-4 space-y-1 text-green-600">
                        <li>• <strong>Websites:</strong> https://exemplo.com</li>
                        <li>• <strong>E-mail:</strong> mailto:contato@exemplo.com</li>
                        <li>• <strong>Telefone:</strong> tel:+5511999999999</li>
                        <li>• <strong>WhatsApp:</strong> https://wa.me/5511999999999</li>
                        <li>• <strong>Arquivos:</strong> https://exemplo.com/arquivo.pdf</li>
                      </ul>
                    </div>
                  </div>

                  {/* Status do Link */}
                  {content.linkUrl && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Status da Configuração</h3>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium text-green-700">Link configurado com sucesso</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          <span className="text-sm text-gray-700">
                            Será aberto em nova aba no modo interativo
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <span className="text-sm text-gray-700">
                            Disponível apenas para visualizadores
                          </span>
                        </div>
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