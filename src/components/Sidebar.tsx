// Sidebar.tsx - Arquivo Orquestrador
import React from "react";
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import SidebarContent from './SidebarContent';
import { 
  useSidebarStates,
  useSidebarHandlers,
  useSidebarDataSync,
  type SidebarProps 
} from './SidebarFiles/sidebarLogic';

const Sidebar = (props: SidebarProps) => {
  // Estados centralizados
  const states = useSidebarStates(props.selectedNode, props.selectedEdge, props.flowTitle);
  
  // Handlers de atualização
  const handlers = useSidebarHandlers(props, states);
  
  // Sincronização de dados
  const { nodeData, edgeData, fileData } = useSidebarDataSync(states, handlers, props);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      width: '100%'
    }}>
      {/* Cabeçalho fixo com indicador de edição */}
      <div style={{ 
        flexShrink: 0,
        padding: '12px',
        borderBottom: '1px solid #d1d5db',
        backgroundColor: props.editingFlowId ? '#fef3c7' : '#f3f4f6'
      }}>
        {props.editingFlowId ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-amber-800 flex items-center space-x-2">
                <span>✏️</span>
                <span>Editando Fluxograma</span>
              </p>
              {props.onCancelEdit && (
                <button
                  onClick={props.onCancelEdit}
                  className="text-amber-600 hover:text-amber-800 text-sm underline"
                  title="Cancelar edição e criar novo fluxograma"
                >
                  Cancelar
                </button>
              )}
            </div>
            <p className="text-xs text-amber-700">
              Modificando: <strong>{states.localFlowTitle}</strong>
            </p>
            <p className="text-xs text-amber-600 mt-1">
              💡 Suas alterações serão salvas quando publicar
            </p>
          </div>
        ) : (
          <p className="font-semibold text-gray-800">Ferramentas</p>
        )}
      </div>

      {/* Área de scroll */}
      <div style={{ 
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        {/* Conteúdo da Sidebar */}
        <SidebarContent
          selectedNode={props.selectedNode}
          selectedEdge={props.selectedEdge}
          selectedNodes={props.selectedNodes || []}
          selectedEdges={props.selectedEdges || []}
          nodeData={nodeData}
          edgeData={edgeData}
          updateNodeData={handlers.updateNodeData}
          updateEdgeData={handlers.updateEdgeData}
          globalTemplate={props.globalTemplate}
          showTemplateSuccess={props.showTemplateSuccess}
          onCopyNodeTemplate={props.onCopyNodeTemplate}
          onCopyEdgeTemplate={props.onCopyEdgeTemplate}
          onApplyNodeTemplate={props.onApplyNodeTemplate}
          onApplyEdgeTemplate={props.onApplyEdgeTemplate}
          onClearTemplate={props.onClearTemplate}
          fileData={fileData}
          publishedFlows={props.publishedFlows || []}
          detachableMode={props.detachableMode}
          setDetachableMode={props.setDetachableMode}
          onCancelDetachableOperation={props.onCancelDetachableOperation}
          activateReconnectionMode={props.activateReconnectionMode}
          onAddShape={props.onAddShape} // NOVO
        />
      </div>
    </div>
  );
};

export default Sidebar;