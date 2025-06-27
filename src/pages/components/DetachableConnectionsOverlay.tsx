
interface DetachableConnectionsOverlayProps {
  detachableMode: boolean;
  draggedEdge: string | null;
  hoveredNode: string | null;
  mousePosition: { x: number; y: number };
}

export const DetachableConnectionsOverlay = ({ 
  detachableMode, 
  draggedEdge, 
  hoveredNode,
  mousePosition 
}: DetachableConnectionsOverlayProps) => {
  if (!detachableMode && !draggedEdge) return null;
  
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1000 }}>
      {/* Indicador de modo ativo */}
      {detachableMode && !draggedEdge && (
        <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
          🔗 Modo Reconexão Ativo
        </div>
      )}
      
      {/* Feedback durante drag */}
      {draggedEdge && (
        <>
          {/* Indicador de instrução */}
          <div className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg">
            🎯 Aproxime de um nó para reconectar • ESC para cancelar
          </div>
          
          {/* Cursor personalizado */}
          <div 
            className="absolute w-4 h-4 bg-yellow-500 border-2 border-white rounded-full shadow-lg transform -translate-x-2 -translate-y-2 pointer-events-none"
            style={{
              left: mousePosition.x,
              top: mousePosition.y,
              transition: 'left 0.1s ease, top 0.1s ease'
            }}
          />
          
          {/* Indicador de target válido */}
          {hoveredNode && (
            <div className="absolute top-16 left-4 bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
              ✅ Clique para reconectar aqui
            </div>
          )}
        </>
      )}
    </div>
  );
};