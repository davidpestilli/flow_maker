import React from 'react';

export type AssistantTab = 'text' | 'mermaid-gen' | 'mermaid';

interface ModalTabSelectorProps {
  activeTab: AssistantTab;
  onTabChange: (tab: AssistantTab) => void;
  disabled?: boolean;
}

export const ModalTabSelector: React.FC<ModalTabSelectorProps> = ({
  activeTab,
  onTabChange,
  disabled = false,
}) => {
  const tabs: { id: AssistantTab; label: string }[] = [
    { id: 'text', label: 'Texto + IA' },
    { id: 'mermaid-gen', label: 'Gerar Mermaid' },
    { id: 'mermaid', label: 'Mermaid' },
  ];

  return (
    <div className="flex border-b border-gray-200 mb-4">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          disabled={disabled}
          onClick={() => onTabChange(tab.id)}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === tab.id
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};
