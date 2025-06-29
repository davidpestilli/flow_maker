// ai-assistant/components/TemplateSelector.tsx
import React from 'react';
import { ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { civilTemplates } from '../templates/civilTemplates';
import { criminalTemplates } from '../templates/criminalTemplates';
import type { TemplateState } from '../types/aiAssistantTypes';

interface TemplateSelectorProps {
  isGenerating: boolean;
  templateState: TemplateState;
  onPromptClick: (promptText: string) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  isGenerating,
  templateState,
  onPromptClick
}) => {
  if (isGenerating) return null;

  const currentTemplates = templateState.activeTemplateType === 'civil' ? civilTemplates : criminalTemplates;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-700">📚 Templates Jurídicos</h4>
        <button
          onClick={() => templateState.setShowTemplates(!templateState.showTemplates)}
          className="text-green-600 hover:text-green-800 transition-colors"
        >
          {templateState.showTemplates ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {templateState.showTemplates && (
        <div className="space-y-3">
          {/* Tabs Civil/Criminal */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => templateState.setActiveTemplateType('civil')}
              className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                templateState.activeTemplateType === 'civil'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ⚖️ Civil
            </button>
            <button
              onClick={() => templateState.setActiveTemplateType('criminal')}
              className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                templateState.activeTemplateType === 'criminal'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🔒 Criminal
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {Object.entries(currentTemplates).map(([categoryKey, category]) => (
              <div key={categoryKey} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => templateState.handleToggleCategory(categoryKey)}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <span>{category.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{category.name}</span>
                  </div>
                  {templateState.expandedCategories.includes(categoryKey) ? 
                    <ChevronDown size={16} /> : <ChevronRight size={16} />
                  }
                </button>

                {templateState.expandedCategories.includes(categoryKey) && (
                  <div className="border-t border-gray-200 p-2 space-y-1">
                    {category.prompts.map((promptText, index) => (
                      <button
                        key={index}
                        onClick={() => onPromptClick(promptText)}
                        className="w-full text-left p-2 text-xs text-gray-600 hover:bg-green-50 hover:text-green-700 rounded transition-colors group"
                      >
                        <div className="flex items-start justify-between">
                          <span className="flex-1">{promptText}</span>
                          <Copy size={12} className="opacity-0 group-hover:opacity-100 ml-2 mt-0.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};