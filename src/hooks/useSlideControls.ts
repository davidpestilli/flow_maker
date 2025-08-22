// hooks/useSlideControls.ts
import { useState, useCallback, useEffect } from 'react';

interface SlideState {
  sidebarCollapsed: boolean;
  headerCollapsed: boolean;
  animating: boolean;
}

interface SlideControls {
  // Estado
  sidebarCollapsed: boolean;
  headerCollapsed: boolean;
  isAnimating: boolean;
  
  // Controles do Sidebar
  toggleSidebar: () => void;
  collapseSidebar: () => void;
  expandSidebar: () => void;
  
  // Controles do Header
  toggleHeader: () => void;
  collapseHeader: () => void;
  expandHeader: () => void;
  
  // Controles Combinados
  toggleFullExpansion: () => void;
  resetToDefault: () => void;
  
  // Utilitários
  getCanvasStyle: () => React.CSSProperties;
  getSidebarStyle: () => React.CSSProperties;
  getHeaderStyle: () => React.CSSProperties;
}

const ANIMATION_DURATION = 300; // ms
const SIDEBAR_WIDTH = 320; // 80 * 4 = 320px (w-80)
const HEADER_HEIGHT = 118; // altura total do navbar (header + tabs + bordas)

export const useSlideControls = (): SlideControls => {
  const [state, setState] = useState<SlideState>({
    sidebarCollapsed: false,
    headerCollapsed: false,
    animating: false
  });

  // Controles do Sidebar
  const toggleSidebar = useCallback(() => {
    setState(prev => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
      animating: true
    }));
  }, []);

  const collapseSidebar = useCallback(() => {
    setState(prev => ({
      ...prev,
      sidebarCollapsed: true,
      animating: true
    }));
  }, []);

  const expandSidebar = useCallback(() => {
    setState(prev => ({
      ...prev,
      sidebarCollapsed: false,
      animating: true
    }));
  }, []);

  // Controles do Header
  const toggleHeader = useCallback(() => {
    setState(prev => ({
      ...prev,
      headerCollapsed: !prev.headerCollapsed,
      animating: true
    }));
  }, []);

  const collapseHeader = useCallback(() => {
    setState(prev => ({
      ...prev,
      headerCollapsed: true,
      animating: true
    }));
  }, []);

  const expandHeader = useCallback(() => {
    setState(prev => ({
      ...prev,
      headerCollapsed: false,
      animating: true
    }));
  }, []);

  // Controles Combinados
  const toggleFullExpansion = useCallback(() => {
    const shouldCollapse = !state.sidebarCollapsed || !state.headerCollapsed;
    setState(prev => ({
      ...prev,
      sidebarCollapsed: shouldCollapse,
      headerCollapsed: shouldCollapse,
      animating: true
    }));
  }, [state.sidebarCollapsed, state.headerCollapsed]);

  const resetToDefault = useCallback(() => {
    setState(prev => ({
      ...prev,
      sidebarCollapsed: false,
      headerCollapsed: false,
      animating: true
    }));
  }, []);

  // Remover flag de animação após duração
  useEffect(() => {
    if (state.animating) {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, animating: false }));
      }, ANIMATION_DURATION);
      
      return () => clearTimeout(timer);
    }
  }, [state.animating]);

  // Estilos dinâmicos
  const getSidebarStyle = useCallback((): React.CSSProperties => {
    if (state.headerCollapsed && !state.sidebarCollapsed) {
      // Quando header está oculto e sidebar visível, usar posicionamento fixo
      return {
        position: 'fixed',
        top: '0',
        left: '0',
        width: `${SIDEBAR_WIDTH}px`,
        height: '100vh',
        zIndex: 30,
        transition: `all ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`
      };
    }
    
    // Comportamento normal
    return {
      transform: state.sidebarCollapsed ? `translateX(-${SIDEBAR_WIDTH}px)` : 'translateX(0)',
      transition: `all ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`,
      width: `${SIDEBAR_WIDTH}px`,
      position: 'relative',
      zIndex: 10
    };
  }, [state.sidebarCollapsed, state.headerCollapsed]);

  const getHeaderStyle = useCallback((): React.CSSProperties => ({
    transform: state.headerCollapsed ? `translateY(-${HEADER_HEIGHT}px)` : 'translateY(0)',
    transition: `transform ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`,
    position: state.headerCollapsed ? 'absolute' : 'relative',
    zIndex: 20,
    width: '100%',
    top: state.headerCollapsed ? '0' : 'auto'
  }), [state.headerCollapsed]);

  const getCanvasStyle = useCallback((): React.CSSProperties => {
    // Quando header está oculto e sidebar visível (modo fixo), ajustar margin
    if (state.headerCollapsed && !state.sidebarCollapsed) {
      return {
        marginLeft: `${SIDEBAR_WIDTH}px`,
        marginTop: `0px`,
        width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
        height: '100vh',
        transition: `all ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`
      };
    }
    
    // Quando ambos estão colapsados, ajustar para compensar sidebar oculto
    if (state.headerCollapsed && state.sidebarCollapsed) {
      return {
        marginLeft: `-${SIDEBAR_WIDTH}px`,
        marginTop: '0px',
        width: `calc(100% + ${SIDEBAR_WIDTH}px)`,
        height: '100vh',
        transition: `all ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`
      };
    }
    
    const marginLeft = state.sidebarCollapsed ? -SIDEBAR_WIDTH : 0;
    const marginTop = state.headerCollapsed ? -HEADER_HEIGHT : 0;
    
    return {
      marginLeft: `${marginLeft}px`,
      marginTop: `${marginTop}px`,
      width: state.sidebarCollapsed ? `calc(100% + ${SIDEBAR_WIDTH}px)` : '100%',
      height: state.headerCollapsed ? `calc(100vh + ${HEADER_HEIGHT}px)` : '100vh',
      transition: `all ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`
    };
  }, [state.sidebarCollapsed, state.headerCollapsed]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Alt + S para toggle sidebar
      if (e.altKey && e.key === 's') {
        e.preventDefault();
        toggleSidebar();
      }
      
      // Alt + H para toggle header
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        toggleHeader();
      }
      
      // Alt + F para toggle expansão completa
      if (e.altKey && e.key === 'f') {
        e.preventDefault();
        toggleFullExpansion();
      }
      
      // Alt + R para resetar
      if (e.altKey && e.key === 'r') {
        e.preventDefault();
        resetToDefault();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar, toggleHeader, toggleFullExpansion, resetToDefault]);

  return {
    // Estado
    sidebarCollapsed: state.sidebarCollapsed,
    headerCollapsed: state.headerCollapsed,
    isAnimating: state.animating,
    
    // Controles
    toggleSidebar,
    collapseSidebar,
    expandSidebar,
    toggleHeader,
    collapseHeader,
    expandHeader,
    toggleFullExpansion,
    resetToDefault,
    
    // Estilos
    getCanvasStyle,
    getSidebarStyle,
    getHeaderStyle
  };
};