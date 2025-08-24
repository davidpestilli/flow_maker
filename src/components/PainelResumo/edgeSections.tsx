// PainelResumo/edgeSections.tsx - Renderização de seções de conexões
import { SectionHeader } from '../sidebar/SectionHeader';
import CustomTemplateSystem from '../CustomTemplateSystem';

// Importar interface do arquivo de tipos
import type { SectionProps } from './types';
import { ReconnectionMode } from '../../types/detachableConnections';

// Renderizar seção de templates para conexões
export const renderEdgeTemplatesSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Templates"
      icon="🎭"
      isExpanded={props.expandedEdgeGroups.templates}
      onClick={() => props.toggleEdgeGroup('templates')}
    />
    {props.expandedEdgeGroups.templates && (
      <div className="mt-2 pl-2">
        <CustomTemplateSystem
          selectedNode={props.selectedNode}
          selectedEdge={props.selectedEdge}
          selectedNodes={props.selectedNodes}
          selectedEdges={props.selectedEdges}
          globalTemplate={props.globalTemplate}
          showTemplateSuccess={props.showTemplateSuccess}
          onCopyNodeTemplate={props.onCopyNodeTemplate}
          onCopyEdgeTemplate={props.onCopyEdgeTemplate}
          onApplyNodeTemplate={props.onApplyNodeTemplate}
          onApplyEdgeTemplate={props.onApplyEdgeTemplate}
          onClearTemplate={props.onClearTemplate}
          currentNodeData={props.nodeData}
          currentEdgeData={props.edgeData}
        />
      </div>
    )}
  </div>
);

// Renderizar seção de texto da conexão
export const renderEdgeTextSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Texto da Conexão"
      icon="📝"
      isExpanded={props.expandedEdgeGroups.text}
      onClick={() => props.toggleEdgeGroup('text')}
    />
    {props.expandedEdgeGroups.text && (
      <div className="mt-2 pl-2 space-y-4">
        {/* Texto da Conexão */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Texto da Conexão
          </label>
          <input
            type="text"
            value={props.edgeData.label || ''}
            onChange={(e) => props.updateEdgeData({ label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Digite o texto..."
          />
        </div>

        {/* Cor do Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cor do Texto
          </label>
          <div className="flex items-center space-x-2 mb-2">
            <input
              type="color"
              value={props.edgeData.labelColor}
              onChange={(e) => props.updateEdgeData({ labelColor: e.target.value })}
              className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={props.edgeData.labelColor}
              onChange={(e) => props.updateEdgeData({ labelColor: e.target.value })}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
            />
          </div>
        </div>

        {/* Tamanho do Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tamanho: {props.edgeData.labelFontSize || 14}px
          </label>
          <input
            type="range"
            min="10"
            max="20"
            value={props.edgeData.labelFontSize || 14}
            onChange={(e) => {
              const newSize = parseInt(e.target.value);
              props.updateEdgeData({ labelFontSize: newSize });
            }}
            className="w-full slider"
          />
        </div>

        {/* Estilo do Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estilo do Texto
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => props.updateEdgeData({ labelBold: !props.edgeData.labelBold })}
              className={`px-2 py-1 text-xs rounded font-bold ${
                props.edgeData.labelBold ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              B
            </button>
            <button
              onClick={() => props.updateEdgeData({ labelItalic: !props.edgeData.labelItalic })}
              className={`px-2 py-1 text-xs rounded italic ${
                props.edgeData.labelItalic ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              I
            </button>
            <button
              onClick={() => props.updateEdgeData({ labelUnderline: !props.edgeData.labelUnderline })}
              className={`px-2 py-1 text-xs rounded underline ${
                props.edgeData.labelUnderline ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              U
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

// Renderizar seção de aparência da conexão
export const renderEdgeAppearanceSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Aparência da Conexão"
      icon="🎨"
      isExpanded={props.expandedEdgeGroups.appearance}
      onClick={() => props.toggleEdgeGroup('appearance')}
    />
    {props.expandedEdgeGroups.appearance && (
      <div className="mt-2 pl-2 space-y-4">
        {/* Cor da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cor da Linha
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={props.edgeData.color}
              onChange={(e) => props.updateEdgeData({ color: e.target.value })}
              className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={props.edgeData.color}
              onChange={(e) => props.updateEdgeData({ color: e.target.value })}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
            />
          </div>
        </div>

        {/* Espessura da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Espessura: {props.edgeData.width}px
          </label>
          <input
            type="range"
            min="1"
            max="8"
            value={props.edgeData.width}
            onChange={(e) => props.updateEdgeData({ width: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Estilo da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estilo da Linha
          </label>
          <select
            value={props.edgeData.style}
            onChange={(e) => props.updateEdgeData({ style: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="solid">Sólida</option>
            <option value="dashed">Tracejada</option>
            <option value="dotted">Pontilhada</option>
          </select>
        </div>

        {/* Opacidade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Opacidade: {Math.round(props.edgeData.opacity * 100)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={props.edgeData.opacity}
            onChange={(e) => props.updateEdgeData({ opacity: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Animação da Conexão */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={props.edgeData.animated}
              onChange={(e) => props.updateEdgeData({ animated: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            />
            <span className="text-sm text-gray-700">Animação da conexão</span>
          </label>
        </div>

        {/* Tipo de Conexão */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Conexão
          </label>
          <select
            value={props.edgeData.type || "smoothstep"}
            onChange={(e) => props.updateEdgeData({ type: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="smoothstep">Curva Suave</option>
            <option value="straight">Linha Reta</option>
            <option value="step">Degraus</option>
            <option value="default">Curva Bezier</option>
            <option value="simplebezier">Bezier Simples</option>
          </select>
        </div>

        {/* Marcadores */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Marcadores
          </label>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={props.edgeData.markerStart}
                onChange={(e) => props.updateEdgeData({ markerStart: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Seta no início</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={props.edgeData.markerEnd}
                onChange={(e) => props.updateEdgeData({ markerEnd: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Seta no final</span>
            </label>
          </div>
        </div>
      </div>
    )}
  </div>
);

// Renderizar seção de ações
export const renderEdgeActionsSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Ações"
      icon="⚡"
      isExpanded={props.expandedEdgeGroups.actions}
      onClick={() => props.toggleEdgeGroup('actions')}
    />
    {props.expandedEdgeGroups.actions && (
      <div className="mt-2 pl-2 space-y-2">
        {/* Controles de Arrastar */}
        {props.edgeData.type !== "draggableStep" ? (
          <button
            onClick={() => props.updateEdgeData({ type: "draggableStep" })}
            className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
          >
            ⚡ Tornar Arrastável
          </button>
        ) : (
          <button
            onClick={() => props.updateEdgeData({ type: "smoothstep" })}
            className="w-full px-3 py-2 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
          >
            📌 Tornar Estática
          </button>
        )}

        {/* Botões de Reconexão com Ícones Direcionais */}
        {props.setDetachableMode && (
          <div className="space-y-2">
            <button
              onClick={() => {
                if (props.detachableMode) {
                  props.setDetachableMode!(false);
                  if (props.onCancelDetachableOperation) {
                    props.onCancelDetachableOperation();
                  }
                } else if (props.activateReconnectionMode && props.selectedEdge) {
                  props.activateReconnectionMode(ReconnectionMode.SOURCE, props.selectedEdge.id);
                }
              }}
              className={`w-full px-3 py-2 text-white text-sm rounded ${
                props.detachableMode 
                  ? 'bg-green-500 hover:bg-green-600' 
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              ⬅️ Reconectar Origem
            </button>
            <button
              onClick={() => {
                if (props.detachableMode) {
                  props.setDetachableMode!(false);
                  if (props.onCancelDetachableOperation) {
                    props.onCancelDetachableOperation();
                  }
                } else if (props.activateReconnectionMode && props.selectedEdge) {
                  props.activateReconnectionMode(ReconnectionMode.TARGET, props.selectedEdge.id);
                }
              }}
              className={`w-full px-3 py-2 text-white text-sm rounded ${
                props.detachableMode 
                  ? 'bg-green-500 hover:bg-green-600' 
                  : 'bg-purple-500 hover:bg-purple-600'
              }`}
            >
              ➡️ Reconectar Destino
            </button>
          </div>
        )}
      </div>
    )}
  </div>
);