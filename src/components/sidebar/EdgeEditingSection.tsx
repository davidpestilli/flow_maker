// components/sidebar/EdgeEditingSection.tsx
import React from 'react';
import { MarkerType } from "reactflow";
import CustomTemplateSystem from '../CustomTemplateSystem';
import type { Node, Edge } from "reactflow";

interface EdgeEditingSectionProps {
  selectedEdge: Edge;
  selectedNode: Node | null;
  selectedNodes: Node[];
  selectedEdges: Edge[];
  edgeData: any;
  updateEdgeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  currentNodeData: any;
}

const presetColors = [
  "#ffffff", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#374151", "#000000",
  "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"
];

export const EdgeEditingSection: React.FC<EdgeEditingSectionProps> = ({
  selectedEdge,
  selectedNode,
  selectedNodes,
  selectedEdges,
  edgeData,
  updateEdgeData,
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  currentNodeData
}) => (
  <div className="space-y-4">
    {/* Subseção: Sistema de Templates para Edges */}
    <div>
      <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
        🎭 Templates
      </h4>
      <CustomTemplateSystem
        selectedNode={selectedNode}
        selectedEdge={selectedEdge}
        selectedNodes={selectedNodes}
        selectedEdges={selectedEdges}
        globalTemplate={globalTemplate}
        showTemplateSuccess={showTemplateSuccess}
        onCopyNodeTemplate={onCopyNodeTemplate}
        onCopyEdgeTemplate={onCopyEdgeTemplate}
        onApplyNodeTemplate={onApplyNodeTemplate}
        onApplyEdgeTemplate={onApplyEdgeTemplate}
        onClearTemplate={onClearTemplate}
        currentNodeData={currentNodeData}
        currentEdgeData={edgeData}
      />
    </div>

    {/* Subseção: Propriedades da Conexão */}
    <div>
      <h4 className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
        🔗 Propriedades da Conexão
      </h4>
      
      <div className="space-y-4">
        {/* Texto da Conexão */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Texto da Conexão
          </label>
          <input
            type="text"
            value={edgeData.label || ''}
            onChange={(e) => {
              console.log('📝 Alterando texto da conexão:', {
                novoValor: e.target.value,
                valorAtual: edgeData.label,
                tamanho: e.target.value.length
              });
              updateEdgeData({ label: e.target.value });
            }}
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
                value={edgeData.labelColor}
                onChange={(e) => updateEdgeData({ labelColor: e.target.value })}
                className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                />
                <input
                type="text"
                value={edgeData.labelColor}
                onChange={(e) => updateEdgeData({ labelColor: e.target.value })}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                />
            </div>
            
            <div className="grid grid-cols-6 gap-1">
                {presetColors.slice(0, 12).map((color) => (
                <button
                    key={color}
                    onClick={() => updateEdgeData({ labelColor: color })}
                    className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={color}
                />
                ))}
            </div>
            </div>

        {/* Fonte do Texto */}
        <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Tamanho da Fonte: {edgeData.labelFontSize || 14}px
        </label>
            <div className="flex items-center space-x-2">
              <input
              type="number"
              min="10"
              max="20"
              value={edgeData.labelFontSize || 14}
              onChange={(e) => {
              const newSize = parseInt(e.target.value);
              console.log('🔧 Number input fontSize mudou:', { newSize, edgeDataFontSize: edgeData.labelFontSize });
              updateEdgeData({ labelFontSize: newSize });
              }}
              className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
              />
              <input
              type="range"
              min="10"
              max="20"
              value={edgeData.labelFontSize || 14}
              onChange={(e) => {
              const newSize = parseInt(e.target.value);
              console.log('🔧 Slider fontSize mudou:', { newSize, edgeDataFontSize: edgeData.labelFontSize });
              updateEdgeData({ labelFontSize: newSize });
              }}
              onInput={(e) => {
              console.log('🔧 Input event disparado:', e.target.value);
              }}
              onMouseDown={() => console.log('🔧 MouseDown no slider')}
              onMouseUp={() => console.log('🔧 MouseUp no slider')}
              className="flex-1"
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                height: '8px',
                background: '#e5e7eb',
                borderRadius: '4px',
                outline: 'none'
              }}
              />
            </div>
        </div>

        {/* Formatação do Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Formatação do Texto
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => updateEdgeData({ labelBold: !edgeData.labelBold })}
              className={`px-3 py-2 text-sm font-bold border rounded transition-colors ${
                edgeData.labelBold 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
              title="Negrito"
            >
              <strong>B</strong>
            </button>
            <button
              onClick={() => updateEdgeData({ labelItalic: !edgeData.labelItalic })}
              className={`px-3 py-2 text-sm italic border rounded transition-colors ${
                edgeData.labelItalic 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
              title="Itálico"
            >
              <em>I</em>
            </button>
            <button
              onClick={() => updateEdgeData({ labelUnderline: !edgeData.labelUnderline })}
              className={`px-3 py-2 text-sm border rounded transition-colors ${
                edgeData.labelUnderline 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
              title="Sublinhado"
            >
              <span style={{ textDecoration: 'underline' }}>U</span>
            </button>
          </div>
        </div>

        {/* Cor da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cor da Linha
          </label>
          <div className="flex items-center space-x-2 mb-2">
            <input
              type="color"
              value={edgeData.color}
              onChange={(e) => updateEdgeData({ color: e.target.value })}
              className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={edgeData.color}
              onChange={(e) => updateEdgeData({ color: e.target.value })}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
            />
          </div>
          
          <div className="grid grid-cols-6 gap-1">
            {presetColors.slice(0, 12).map((color) => (
              <button
                key={color}
                onClick={() => updateEdgeData({ color })}
                className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Espessura */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Espessura: {edgeData.width}px
          </label>
          <input
            type="range"
            min="1"
            max="8"
            value={edgeData.width}
            onChange={(e) => updateEdgeData({ width: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Estilo da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estilo da Linha
          </label>
          <select
            value={edgeData.style}
            onChange={(e) => updateEdgeData({ style: e.target.value })}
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
            Opacidade: {Math.round(edgeData.opacity * 100)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={edgeData.opacity}
            onChange={(e) => updateEdgeData({ opacity: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Animação da Conexão */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={edgeData.animated}
              onChange={(e) => updateEdgeData({ animated: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Linha animada
            </span>
          </label>
          <p className="text-xs text-gray-500 mt-1 ml-6">
            Adiciona uma animação de movimento na linha da conexão
          </p>
        </div>

        {/* Tipo de Conexão */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Conexão
          </label>
          <select
            value={edgeData.type}
            onChange={(e) => {
              const newType = e.target.value;
              if (newType === 'draggableStep') {
                updateEdgeData({ 
                  type: 'draggableStep',
                  canBeDragged: true,
                  controlPoints: edgeData.controlPoints || [],
                  originalType: edgeData.originalType || edgeData.type || 'smoothstep'
                });
              } else {
                updateEdgeData({ 
                  type: newType,
                  canBeDragged: false,
                  controlPoints: []
                });
              }
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="smoothstep">Suave (SmoothStep)</option>
            <option value="straight">Reta</option>
            <option value="step">Degraus</option>
            <option value="default">Bezier</option>
            <option value="simplebezier">Bezier Simples</option>
            <option value="draggableStep">🎯 SmoothStep Arrastável</option>
          </select>
          
          {edgeData.type === 'draggableStep' && (
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center space-x-2">
                <span className="text-blue-600">✨</span>
                <span className="text-xs text-blue-700 font-medium">
                  Conexão Arrastável Ativa
                </span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                Clique na conexão e arraste o ponto de controle para ajustar sua forma
              </p>
            </div>
          )}
        </div>

        {/* Controles Específicos para Conexão Arrastável */}
        {edgeData.type === 'draggableStep' && (
          <div className="border-t pt-4 mt-4">
            <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              🎯 Controles de Arraste
            </h5>
            
            <div className="space-y-3">
              <div className="bg-gray-50 p-3 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600">
                    Pontos de Controle
                  </span>
                  <span className="text-xs text-gray-500">
                    {edgeData.controlPoints?.length || 0} ativo(s)
                  </span>
                </div>
                
                {edgeData.controlPoints?.length > 0 ? (
                  <div className="text-xs text-green-600">
                    ✓ Forma personalizada aplicada
                  </div>
                ) : (
                  <div className="text-xs text-gray-500">
                    Clique na conexão e arraste para personalizar
                  </div>
                )}
              </div>
              
              {edgeData.controlPoints?.length > 0 && (
                <button
                  onClick={() => updateEdgeData({ controlPoints: [] })}
                  className="w-full px-3 py-2 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                >
                  🔄 Resetar Forma
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tipo de Seta */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Seta
          </label>
          <select
            value={edgeData.arrowType}
            onChange={(e) => {
              const newType = e.target.value as MarkerType | "none";
              updateEdgeData({ 
                arrowType: newType,
                hasStartArrow: newType === "none" ? false : edgeData.hasStartArrow
              });
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value={MarkerType.ArrowClosed}>Seta Fechada</option>
            <option value="none">Sem Seta</option>
          </select>
        </div>

        {/* Tamanho da Seta */}
        {edgeData.arrowType !== "none" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tamanho da Seta: {edgeData.arrowSize}px
            </label>
            <input
              type="range"
              min="10"
              max="40"
              value={edgeData.arrowSize}
              onChange={(e) => updateEdgeData({ arrowSize: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}

        {/* Seta Dupla */}
        {edgeData.arrowType !== "none" && (
          <div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={edgeData.hasStartArrow}
                onChange={(e) => {
                  if (edgeData.arrowType === "none") return;
                  updateEdgeData({ hasStartArrow: e.target.checked });
                }}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm font-medium text-gray-700">
                Seta dupla (início e fim)
              </span>
            </label>
          </div>
        )}

        {/* Preview da Linha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preview
          </label>
          <div className="bg-white p-4 border rounded-md">
            <svg width="100%" height="60">
              <defs>
                {edgeData.arrowType === MarkerType.ArrowClosed && (
                  <marker
                    id="arrowEnd"
                    markerWidth={edgeData.arrowSize}
                    markerHeight={edgeData.arrowSize}
                    refX={edgeData.arrowSize - 2}
                    refY={edgeData.arrowSize / 2}
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon
                      points={`0,0 0,${edgeData.arrowSize} ${edgeData.arrowSize},${edgeData.arrowSize / 2}`}
                      fill={edgeData.color}
                      fillOpacity={edgeData.opacity}
                    />
                  </marker>
                )}
                {edgeData.hasStartArrow && edgeData.arrowType === MarkerType.ArrowClosed && (
                  <marker
                    id="arrowStart"
                    markerWidth={edgeData.arrowSize}
                    markerHeight={edgeData.arrowSize}
                    refX="2"
                    refY={edgeData.arrowSize / 2}
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon
                      points={`${edgeData.arrowSize},0 ${edgeData.arrowSize},${edgeData.arrowSize} 0,${edgeData.arrowSize / 2}`}
                      fill={edgeData.color}
                      fillOpacity={edgeData.opacity}
                    />
                  </marker>
                )}
              </defs>
              
              <line
                x1="15"
                y1="30"
                x2="85%"
                y2="30"
                stroke={edgeData.color}
                strokeWidth={edgeData.width}
                strokeOpacity={edgeData.opacity}
                strokeDasharray={
                  edgeData.style === "dashed" ? "5,5" : 
                  edgeData.style === "dotted" ? "2,2" : "none"
                }
                markerEnd={edgeData.arrowType !== "none" ? "url(#arrowEnd)" : "none"}
                markerStart={edgeData.hasStartArrow && edgeData.arrowType !== "none" ? "url(#arrowStart)" : "none"}
              />
              
              {edgeData.label && (
                <text
                x="50%"
                y="30" // 👈 Ajustar se necessário
                textAnchor="middle" // 👈 Centralização horizontal
                dominantBaseline="middle" // 👈 Centralização vertical
                fontSize={edgeData.labelFontSize || 14}
                fill={edgeData.labelColor}
                fillOpacity={edgeData.opacity}
                fontWeight={edgeData.labelBold ? 'bold' : 'normal'}
                fontStyle={edgeData.labelItalic ? 'italic' : 'normal'}
                textDecoration={edgeData.labelUnderline ? 'underline' : 'none'}
                >
                {edgeData.label}
                </text>
              )}
              
              {edgeData.animated && (
                <circle
                  cx="15"
                  cy="30"
                  r="2"
                  fill={edgeData.color}
                  fillOpacity={edgeData.opacity}
                >
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,0; 75,0; 0,0"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </svg>
            
            <div className="text-xs text-gray-500 mt-2 text-center">
              {edgeData.type === "smoothstep" && "Linha com curvas suaves"}
              {edgeData.type === "straight" && "Linha reta"}
              {edgeData.type === "step" && "Linha em degraus"}
              {edgeData.type === "default" && "Curva Bezier"}
              {edgeData.type === "simplebezier" && "Curva Bezier simples"}
              {edgeData.type === "draggableStep" && "Linha arrastável com curvas suaves"}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Subseção: Informações da Conexão */}
    <div>
      <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
        ℹ️ Informações
      </h4>
      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded space-y-1">
        <p><strong>ID:</strong> {selectedEdge.id}</p>
        <p><strong>De:</strong> {selectedEdge.source} → <strong>Para:</strong> {selectedEdge.target}</p>
        <p><strong>Tipo:</strong> {selectedEdge.type || "smoothstep"}</p>
      </div>
    </div>
  </div>
);
