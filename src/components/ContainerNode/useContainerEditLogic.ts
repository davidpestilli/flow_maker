// PainelResumo/useContainerEditLogic.ts - Hook para lógica de edição de containers
import { useState, useCallback, useRef, useEffect } from 'react';
import type { ContainerData } from '../../types/containers';

interface ContainerEditLogicProps {
  id: string;
  data: {
    containerData: ContainerData;
    _isInteractiveMode?: boolean;
    _isExportMode?: boolean;
  };
  onContainerDataUpdate?: (nodeId: string, newContainerData: ContainerData) => void;
}

export const useContainerEditLogic = ({ id, data, onContainerDataUpdate }: ContainerEditLogicProps) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingLane, setIsEditingLane] = useState<string | null>(null);
  const [isEditingListItem, setIsEditingListItem] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  
  const titleInputRef = useRef<HTMLInputElement>(null);
  const laneInputRef = useRef<HTMLInputElement>(null);
  const listInputRef = useRef<HTMLInputElement>(null);

  const { containerData } = data;
  const isReadOnly = Boolean(data._isInteractiveMode || data._isExportMode);

  // Auto-focus quando entra em modo de edição
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isEditingLane && laneInputRef.current) {
      laneInputRef.current.focus();
      laneInputRef.current.select();
    }
  }, [isEditingLane]);

  useEffect(() => {
    if (isEditingListItem && listInputRef.current) {
      listInputRef.current.focus();
      listInputRef.current.select();
    }
  }, [isEditingListItem]);

  // Handlers para entrada em modo de edição
  const handleTitleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadOnly || !containerData.titleEditable) return;
    setEditingText(containerData.title);
    setIsEditingTitle(true);
  }, [containerData.title, containerData.titleEditable, isReadOnly]);

  const handleLaneDoubleClick = useCallback((e: React.MouseEvent, laneId: string) => {
    e.stopPropagation();
    if (isReadOnly) return;
    const lane = containerData.lanes?.find(l => l.id === laneId);
    if (lane) {
      setEditingText(lane.label);
      setIsEditingLane(laneId);
    }
  }, [containerData.lanes, isReadOnly]);

  const handleListItemDoubleClick = useCallback((e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    if (isReadOnly) return;
    const item = containerData.listItems?.find(i => i.id === itemId);
    if (item) {
      setEditingText(item.text);
      setIsEditingListItem(itemId);
    }
  }, [containerData.listItems, isReadOnly]);

  // Handlers para salvar edições
  const handleTitleSubmit = useCallback(() => {
    if (onContainerDataUpdate && editingText.trim()) {
      const updatedContainerData = {
        ...containerData,
        title: editingText.trim()
      };
      onContainerDataUpdate(id, updatedContainerData);
    }
    setIsEditingTitle(false);
    setEditingText('');
  }, [editingText, id, onContainerDataUpdate, containerData]);

  const handleLaneSubmit = useCallback(() => {
    if (onContainerDataUpdate && editingText.trim() && isEditingLane) {
      const updatedLanes = containerData.lanes?.map(lane => 
        lane.id === isEditingLane 
          ? { ...lane, label: editingText.trim() }
          : lane
      ) || [];
      
      const updatedContainerData = {
        ...containerData,
        lanes: updatedLanes
      };
      
      onContainerDataUpdate(id, updatedContainerData);
    }
    setIsEditingLane(null);
    setEditingText('');
  }, [editingText, id, onContainerDataUpdate, containerData, isEditingLane]);

  const handleListItemSubmit = useCallback(() => {
    if (onContainerDataUpdate && editingText.trim() && isEditingListItem) {
      const updatedListItems = containerData.listItems?.map(item => 
        item.id === isEditingListItem 
          ? { ...item, text: editingText.trim() }
          : item
      ) || [];
      
      const updatedContainerData = {
        ...containerData,
        listItems: updatedListItems
      };
      
      onContainerDataUpdate(id, updatedContainerData);
    }
    setIsEditingListItem(null);
    setEditingText('');
  }, [editingText, id, onContainerDataUpdate, containerData, isEditingListItem]);

  const handleAddListItem = useCallback(() => {
    if (isReadOnly || !onContainerDataUpdate) return;
      const newItem = {
        id: `item-${Date.now()}`,
        text: 'Novo item',
        completed: false,
        bulletStyle: containerData.listBulletStyle || 'dot'
      };
      
      const updatedListItems = [...(containerData.listItems || []), newItem];
      
      const updatedContainerData = {
        ...containerData,
        listItems: updatedListItems
      };
      
      onContainerDataUpdate(id, updatedContainerData);
  }, [id, onContainerDataUpdate, containerData, isReadOnly]);

  // Handlers para teclado
  const handleTitleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSubmit();
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false);
      setEditingText('');
    }
  }, [handleTitleSubmit]);

  const handleLaneKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLaneSubmit();
    } else if (e.key === 'Escape') {
      setIsEditingLane(null);
      setEditingText('');
    }
  }, [handleLaneSubmit]);

  const handleListItemKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleListItemSubmit();
    } else if (e.key === 'Escape') {
      setIsEditingListItem(null);
      setEditingText('');
    }
  }, [handleListItemSubmit]);

  return {
    // Estados
    isEditingTitle,
    isEditingLane,
    isEditingListItem,
    editingText,
    setEditingText,
    
    // Refs
    titleInputRef,
    laneInputRef,
    listInputRef,
    
    // Handlers para clique duplo
    handleTitleDoubleClick,
    handleLaneDoubleClick,
    handleListItemDoubleClick,
    
    // Handlers para submissão
    handleTitleSubmit,
    handleLaneSubmit,
    handleListItemSubmit,
    handleAddListItem,
    
    // Handlers para teclado
    handleTitleKeyDown,
    handleLaneKeyDown,
    handleListItemKeyDown,
  };
};