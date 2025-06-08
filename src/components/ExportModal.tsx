import React, { useState, useRef, useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { toPng, toJpeg, toSvg } from 'html-to-image';
import ExportFlowViewer from './ExportFlowViewer';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  flow: {
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  }>;
}

interface ExportOptions {
  format: 'png' | 'jpeg' | 'svg';
  quality: number;
  scale: number;
  backgroundColor: string;
  includeWatermark: boolean;
  width?: number;
  height?: number;
}

const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  flow,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'png',
    quality: 1.0,
    scale: 2,
    backgroundColor: '#ffffff',
    includeWatermark: true,
    width: 1920,
    height: 1080
  });
  const [exportError, setExportError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLDivElement>(null);

  // CORREÇÃO: Verificar se flow existe e tem dados válidos
  const hasValidFlow = flow && flow.nodes && flow.edges && flow.nodes.length > 0;

  // Fechar modal com ESC
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && !isExporting) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, isExporting, onClose]);

  // CORREÇÃO: Função principal de exportação melhorada
  const handleExport = useCallback(async () => {
    if (!canvasRef.current) {
      setExportError('Elemento de canvas não encontrado');
      return;
    }

    if (!hasValidFlow) {
      setExportError('Dados do fluxograma inválidos');
      return;
    }

    setIsExporting(true);
    setExportError(null);

    try {
      const element = canvasRef.current;
      
      // CORREÇÃO: Aguardar um tempo para garantir que o ReactFlow renderizou
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Configurações da exportação
      const config = {
        quality: exportOptions.quality,
        width: exportOptions.width,
        height: exportOptions.height,
        backgroundColor: exportOptions.backgroundColor,
        pixelRatio: exportOptions.scale,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        },
        filter: (node: HTMLElement) => {
          // Filtrar elementos que não devem aparecer na exportação
          if (node.classList?.contains('react-flow__controls')) return false;
          if (node.classList?.contains('react-flow__minimap')) return false;
          if (node.classList?.contains('export-exclude')) return false;
          return true;
        }
      };

      let dataUrl: string;
      
      // Exportar de acordo com o formato selecionado
      switch (exportOptions.format) {
        case 'png':
          dataUrl = await toPng(element, config);
          break;
        case 'jpeg':
          dataUrl = await toJpeg(element, config);
          break;
        case 'svg':
          dataUrl = await toSvg(element, config);
          break;
        default:
          throw new Error('Formato não suportado');
      }

      // Gerar preview
      setPreviewUrl(dataUrl);

      // Download automático
      const link = document.createElement('a');
      link.download = `${flow.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${exportOptions.format}`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error('Erro durante exportação:', error);
      setExportError(error instanceof Error ? error.message : 'Erro desconhecido na exportação');
    } finally {
      setIsExporting(false);
    }
  }, [exportOptions, flow.title, hasValidFlow]);

  // Atualizar opções de exportação
  const updateOption = <K extends keyof ExportOptions>(key: K, value: ExportOptions[K]) => {
    setExportOptions(prev => ({ ...prev, [key]: value }));
    setPreviewUrl(null); // Limpar preview quando mudar opções
  };

  // CORREÇÃO: Não renderizar se não estiver aberto
  if (!isOpen) return null;

  // CORREÇÃO: Mostrar erro se flow inválido
  if (!hasValidFlow) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-semibold text-red-600 mb-4">Erro na Exportação</h3>
          <p className="text-gray-700 mb-4">
            Dados do fluxograma inválidos ou fluxograma vazio.
          </p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
          >
            Fechar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
            <span>📸</span>
            <span>Exportar Fluxograma</span>
          </h3>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
            title="Fechar (ESC)"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-1 max-h-[calc(90vh-160px)]">
          
          {/* Painel de Configurações */}
          <div className="w-80 p-6 border-r border-gray-200 overflow-y-auto">
            <div className="space-y-6">
              
              {/* Informações do Fluxo */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Fluxograma</h4>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <h5 className="font-medium text-blue-800 text-sm">{flow.title}</h5>
                  <p className="text-xs text-blue-600 mt-1">
                    {flow.nodes.length} nós • {flow.edges.length} conexões
                  </p>
                </div>
              </div>

              {/* Formato */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formato de Exportação
                </label>
                <select
                  value={exportOptions.format}
                  onChange={(e) => updateOption('format', e.target.value as ExportOptions['format'])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="png">PNG (Recomendado)</option>
                  <option value="jpeg">JPEG</option>
                  <option value="svg">SVG (Vetorial)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {exportOptions.format === 'png' && 'Alta qualidade com transparência'}
                  {exportOptions.format === 'jpeg' && 'Menor tamanho, sem transparência'}
                  {exportOptions.format === 'svg' && 'Formato vetorial escalável'}
                </p>
              </div>

              {/* Qualidade */}
              {exportOptions.format !== 'svg' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Qualidade: {Math.round(exportOptions.quality * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={exportOptions.quality}
                    onChange={(e) => updateOption('quality', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Baixa</span>
                    <span>Alta</span>
                  </div>
                </div>
              )}

              {/* Escala */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Escala: {exportOptions.scale}x
                </label>
                <select
                  value={exportOptions.scale}
                  onChange={(e) => updateOption('scale', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="1">1x (Normal)</option>
                  <option value="2">2x (Retina)</option>
                  <option value="3">3x (Ultra HD)</option>
                  <option value="4">4x (Impressão)</option>
                </select>
              </div>

              {/* Dimensões */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dimensões (px)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Largura</label>
                    <input
                      type="number"
                      value={exportOptions.width}
                      onChange={(e) => updateOption('width', parseInt(e.target.value) || 1920)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      min="100"
                      max="4000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Altura</label>
                    <input
                      type="number"
                      value={exportOptions.height}
                      onChange={(e) => updateOption('height', parseInt(e.target.value) || 1080)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      min="100"
                      max="4000"
                    />
                  </div>
                </div>
                
                {/* Presets de resolução */}
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-1">Presets:</p>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { name: 'HD', w: 1280, h: 720 },
                      { name: 'FHD', w: 1920, h: 1080 },
                      { name: '4K', w: 3840, h: 2160 },
                      { name: 'A4', w: 2480, h: 3508 }
                    ].map(preset => (
                      <button
                        key={preset.name}
                        onClick={() => {
                          updateOption('width', preset.w);
                          updateOption('height', preset.h);
                        }}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cor de Fundo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor de Fundo
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={exportOptions.backgroundColor}
                    onChange={(e) => updateOption('backgroundColor', e.target.value)}
                    className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={exportOptions.backgroundColor}
                    onChange={(e) => updateOption('backgroundColor', e.target.value)}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm font-mono"
                    placeholder="#ffffff"
                  />
                </div>
                
                {/* Presets de cores */}
                <div className="flex space-x-1 mt-2">
                  {['#ffffff', '#f8fafc', '#000000', '#1f2937', '#3b82f6'].map(color => (
                    <button
                      key={color}
                      onClick={() => updateOption('backgroundColor', color)}
                      className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Marca d'água */}
              <div>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.includeWatermark}
                    onChange={(e) => updateOption('includeWatermark', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Incluir marca d'água</span>
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  "Criado com Flow Creator" no canto inferior direito
                </p>
              </div>

            </div>
          </div>

          {/* Área de Preview e Canvas */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4">
              
              {/* CORREÇÃO: Preview Canvas com dados válidos */}
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                <div 
                  style={{ 
                    backgroundColor: exportOptions.backgroundColor,
                    minHeight: '400px',
                    width: '100%'
                  }}
                >
                  {/* CORREÇÃO: React Flow Viewer para preview com dados do flow */}
                  <ExportFlowViewer
                    ref={canvasRef}
                    nodes={flow.nodes}
                    edges={flow.edges}
                    backgroundColor={exportOptions.backgroundColor}
                    includeWatermark={exportOptions.includeWatermark}
                    width={Math.min(exportOptions.width || 1920, 800)} // Limitar largura do preview
                    height={400} // Altura fixa para preview
                  />
                </div>
              </div>

              {/* Preview da imagem exportada */}
              {previewUrl && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Preview da Exportação</h4>
                  <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <img 
                      src={previewUrl} 
                      alt="Preview da exportação"
                      className="max-w-full h-auto rounded shadow-sm"
                      style={{ maxHeight: '300px' }}
                    />
                  </div>
                </div>
              )}

              {/* Mensagem de erro */}
              {exportError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-red-500 text-lg">❌</span>
                    <div>
                      <h6 className="font-medium text-red-800 mb-1">Erro na Exportação</h6>
                      <p className="text-sm text-red-700">{exportError}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Informações técnicas */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h6 className="font-medium text-blue-800 mb-2">Informações da Exportação</h6>
                <div className="text-sm text-blue-700 space-y-1">
                  <div>📐 Resolução: {exportOptions.width}x{exportOptions.height}px</div>
                  <div>🔍 Escala: {exportOptions.scale}x ({(exportOptions.width || 1920) * exportOptions.scale}x{(exportOptions.height || 1080) * exportOptions.scale}px final)</div>
                  <div>📁 Formato: {exportOptions.format.toUpperCase()}</div>
                  {exportOptions.format !== 'svg' && (
                    <div>⭐ Qualidade: {Math.round(exportOptions.quality * 100)}%</div>
                  )}
                  <div>🎨 Fundo: {exportOptions.backgroundColor}</div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* CORREÇÃO: Footer com botão de exportar sempre visível */}
        <div className="bg-gray-50 px-6 py-4 border-t flex items-center justify-between">
          <div className="text-sm text-gray-500">
            💡 Dica: Use escala 2x ou superior para melhor qualidade de impressão
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              disabled={isExporting}
              className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            {/* CORREÇÃO: Botão de exportar sempre presente */}
            <button
              onClick={handleExport}
              disabled={isExporting || !hasValidFlow}
              className="px-6 py-2 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Exportando...</span>
                </>
              ) : (
                <>
                  <span>📸</span>
                  <span>Exportar {exportOptions.format.toUpperCase()}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading Overlay */}
        {isExporting && (
          <div className="absolute inset-0 bg-white bg-opacity-95 flex items-center justify-center backdrop-blur-sm">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                📸 Exportando fluxograma...
              </h3>
              <p className="text-sm text-gray-600">
                Gerando imagem em {exportOptions.format.toUpperCase()} • {exportOptions.width}x{exportOptions.height}px
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportModal;