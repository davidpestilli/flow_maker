// PainelResumo/sidebarState.ts - Gerenciamento de Estado do Sidebar
import React, { useState } from "react";
import type { Node, Edge } from "reactflow";

// Tipos para estados de expansão
export interface ExpandedSections {
  files: boolean;
  shapes: boolean;
  editing: boolean;
}

export interface ExpandedNodeGroups {
  templates: boolean;
  textTypography: boolean;
  appearance: boolean;
  dimensions: boolean;
  effects: boolean;
  actions: boolean;
}

export interface ExpandedContainerGroups {
  style: boolean;
  lanes: boolean;
  content: boolean;
  templates: boolean;
}

export interface ExpandedEdgeGroups {
  templates: boolean;
  text: boolean;
  appearance: boolean;
  behavior: boolean;
  actions: boolean;
}

// Hook personalizado para gerenciar todos os estados do sidebar
export const useSidebarState = (selectedNode: Node | null, selectedEdge: Edge | null) => {
  // Estados para controlar seções expandidas
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    files: false,     // Arquivos fechado por padrão
    shapes: false,   // Formas fechado por padrão
    editing: false   // Edição fechado por padrão
  });

  // Estados para grupos de edição de nós normais
  const [expandedNodeGroups, setExpandedNodeGroups] = useState<ExpandedNodeGroups>({
    templates: false,
    textTypography: false,
    appearance: false,
    dimensions: false,
    effects: false,
    actions: false
  });

  // Estados para grupos de edição de containers
  const [expandedContainerGroups, setExpandedContainerGroups] = useState<ExpandedContainerGroups>({
    style: false,
    lanes: false,
    content: false,
    templates: false
  });

  // Estados para grupos de edição de conexões
  const [expandedEdgeGroups, setExpandedEdgeGroups] = useState<ExpandedEdgeGroups>({
    templates: false,
    text: false,
    appearance: false,
    behavior: false,
    actions: false
  });

  // Função para toggle de seções principais
  const toggleSection = (section: keyof ExpandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Função para toggle de grupos de nós
  const toggleNodeGroup = (group: keyof ExpandedNodeGroups) => {
    setExpandedNodeGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Função para toggle de grupos de containers
  const toggleContainerGroup = (group: keyof ExpandedContainerGroups) => {
    setExpandedContainerGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Função para toggle de grupos de conexões
  const toggleEdgeGroup = (group: keyof ExpandedEdgeGroups) => {
    setExpandedEdgeGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Auto-expandir edição quando algo for selecionado
  React.useEffect(() => {
    if (selectedNode || selectedEdge) {
      setExpandedSections(prev => ({
        ...prev,
        editing: true
      }));
    }
  }, [selectedNode, selectedEdge]);

  // Fechar todas as seções de edição quando um novo elemento for selecionado
  React.useEffect(() => {
    if (selectedNode) {
      // Reset todos os grupos de nó para fechado
      setExpandedNodeGroups({
        templates: false,
        textTypography: false,
        appearance: false,
        dimensions: false,
        effects: false,
        actions: false
      });
      // Reset grupos de container também
      setExpandedContainerGroups({
        style: false,
        lanes: false,
        content: false,
        templates: false
      });
    }
    
    if (selectedEdge) {
      // Reset todos os grupos de edge para fechado
      setExpandedEdgeGroups({
        templates: false,
        text: false,
        appearance: false,
        behavior: false,
        actions: false
      });
    }
  }, [selectedNode?.id, selectedEdge?.id]); // Usar IDs para detectar mudanças de seleção

  return {
    expandedSections,
    expandedNodeGroups,
    expandedContainerGroups,
    expandedEdgeGroups,
    toggleSection,
    toggleNodeGroup,
    toggleContainerGroup,
    toggleEdgeGroup
  };
};