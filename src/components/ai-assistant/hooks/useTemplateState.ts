// ai-assistant/hooks/useTemplateState.ts
import { useState } from 'react';
import type { TemplateState } from '../types/aiAssistantTypes';

export const useTemplateState = (): TemplateState => {
  const [activeTemplateType, setActiveTemplateType] = useState<'civil' | 'criminal'>('civil');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);

  const handleToggleCategory = (categoryKey: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryKey) 
        ? prev.filter(key => key !== categoryKey)
        : [...prev, categoryKey]
    );
  };

  return {
    activeTemplateType,
    expandedCategories,
    showTemplates,
    setActiveTemplateType,
    setExpandedCategories,
    setShowTemplates,
    handleToggleCategory
  };
};