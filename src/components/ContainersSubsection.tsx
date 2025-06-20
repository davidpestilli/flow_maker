// ContainersSubsection.tsx - Subseção de containers para a ShapesSection
import React from 'react';
import type { ContainerType } from '../types/containers';

interface ContainersSubsectionProps {
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

export const ContainersSubsection: React.FC<ContainersSubsectionProps> = ({ onDragStart }) => {
  
  // Configuração dos containers com suas visualizações
  const containerConfigs = [
    {
      type: 'containerSimple' as ContainerType,
      name: 'Container Simples',
      description: 'Container básico para agrupar formas',
      color: '#64748b',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-slate-600">
          {/* Borda externa */}
          <rect x="1" y="1" width="22" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Título */}
          <rect x="1" y="1" width="22" height="6" fill="currentColor" opacity="0.1" rx="2"/>
          <line x1="1" y1="7" x2="23" y2="7" stroke="currentColor" strokeWidth="1"/>
          {/* Texto do título */}
          <text x="12" y="5" fontSize="4" textAnchor="middle" fill="currentColor" opacity="0.8">Container</text>
          {/* Placeholder */}
          <circle cx="12" cy="13" r="2" fill="currentColor" opacity="0.3"/>
        </svg>
      )
    },
    {
      type: 'poolHorizontal3' as ContainerType,
      name: 'Pool Horizontal',
      description: '3 lanes horizontais para processos',
      color: '#3b82f6',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-blue-600">
          {/* Borda externa */}
          <rect x="3" y="1" width="20" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Label Pool (vertical) */}
          <text x="1" y="10" fontSize="3" textAnchor="middle" fill="currentColor" transform="rotate(-90 1 10)">Pool</text>
          {/* Lane 1 */}
          <rect x="3" y="1" width="20" height="6" fill="currentColor" opacity="0.1"/>
          <text x="5" y="4.5" fontSize="3" fill="currentColor" opacity="0.8">Lane 1</text>
          {/* Lane 2 */}
          <rect x="3" y="7" width="20" height="6" fill="currentColor" opacity="0.05"/>
          <line x1="3" y1="7" x2="23" y2="7" stroke="currentColor" strokeWidth="0.5"/>
          <text x="5" y="10.5" fontSize="3" fill="currentColor" opacity="0.8">Lane 2</text>
          {/* Lane 3 */}
          <rect x="3" y="13" width="20" height="6" fill="currentColor" opacity="0.1"/>
          <line x1="3" y1="13" x2="23" y2="13" stroke="currentColor" strokeWidth="0.5"/>
          <text x="5" y="16.5" fontSize="3" fill="currentColor" opacity="0.8">Lane 3</text>
        </svg>
      )
    },
    {
      type: 'poolHorizontalAlt' as ContainerType,
      name: 'Pool Horizontal Alt',
      description: '3 lanes coloridas horizontais',
      color: '#f59e0b',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-amber-600">
          {/* Borda externa */}
          <rect x="3" y="1" width="20" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Label Pool */}
          <text x="1" y="10" fontSize="3" textAnchor="middle" fill="currentColor" transform="rotate(-90 1 10)">Pool</text>
          {/* Lane 1 - Amarela */}
          <rect x="3" y="1" width="20" height="6" fill="#fef3c7" stroke="#d97706" strokeWidth="0.5"/>
          <text x="5" y="4.5" fontSize="3" fill="#92400e">Lane 1</text>
          {/* Lane 2 - Azul */}
          <rect x="3" y="7" width="20" height="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="0.5"/>
          <text x="5" y="10.5" fontSize="3" fill="#1d4ed8">Lane 2</text>
          {/* Lane 3 - Verde */}
          <rect x="3" y="13" width="20" height="6" fill="#dcfce7" stroke="#16a34a" strokeWidth="0.5"/>
          <text x="5" y="16.5" fontSize="3" fill="#15803d">Lane 3</text>
        </svg>
      )
    },
    {
      type: 'poolVertical3' as ContainerType,
      name: 'Pool Vertical',
      description: '3 lanes verticais para processos',
      color: '#8b5cf6',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-violet-600">
          {/* Título Pool */}
          <text x="12" y="2" fontSize="3" textAnchor="middle" fill="currentColor">Pool</text>
          {/* Borda externa */}
          <rect x="1" y="3" width="22" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Lane 1 */}
          <rect x="1" y="3" width="7" height="16" fill="currentColor" opacity="0.1"/>
          <rect x="1" y="3" width="7" height="4" fill="currentColor" opacity="0.1"/>
          <line x1="1" y1="7" x2="8" y2="7" stroke="currentColor" strokeWidth="0.5"/>
          <text x="4.5" y="5.5" fontSize="3" textAnchor="middle" fill="currentColor" opacity="0.8">Lane 1</text>
          {/* Lane 2 */}
          <rect x="8" y="3" width="7" height="16" fill="currentColor" opacity="0.05"/>
          <rect x="8" y="3" width="7" height="4" fill="currentColor" opacity="0.05"/>
          <line x1="8" y1="3" x2="8" y2="19" stroke="currentColor" strokeWidth="0.5"/>
          <line x1="8" y1="7" x2="15" y2="7" stroke="currentColor" strokeWidth="0.5"/>
          <text x="11.5" y="5.5" fontSize="3" textAnchor="middle" fill="currentColor" opacity="0.8">Lane 2</text>
          {/* Lane 3 */}
          <rect x="15" y="3" width="8" height="16" fill="currentColor" opacity="0.1"/>
          <rect x="15" y="3" width="8" height="4" fill="currentColor" opacity="0.1"/>
          <line x1="15" y1="3" x2="15" y2="19" stroke="currentColor" strokeWidth="0.5"/>
          <line x1="15" y1="7" x2="23" y2="7" stroke="currentColor" strokeWidth="0.5"/>
          <text x="19" y="5.5" fontSize="3" textAnchor="middle" fill="currentColor" opacity="0.8">Lane 3</text>
        </svg>
      )
    },
    {
      type: 'poolVerticalAlt' as ContainerType,
      name: 'Pool Vertical Alt',
      description: '3 lanes coloridas verticais',
      color: '#10b981',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-emerald-600">
          {/* Título Pool */}
          <text x="12" y="2" fontSize="3" textAnchor="middle" fill="currentColor">Pool</text>
          {/* Borda externa */}
          <rect x="1" y="3" width="22" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Lane 1 - Amarela */}
          <rect x="1" y="3" width="7" height="16" fill="#fef3c7" stroke="#d97706" strokeWidth="0.5"/>
          <rect x="1" y="3" width="7" height="4" fill="#f59e0b" opacity="0.3"/>
          <line x1="1" y1="7" x2="8" y2="7" stroke="#d97706" strokeWidth="0.5"/>
          <text x="4.5" y="5.5" fontSize="3" textAnchor="middle" fill="#92400e">Lane 1</text>
          {/* Lane 2 - Azul */}
          <rect x="8" y="3" width="7" height="16" fill="#dbeafe" stroke="#2563eb" strokeWidth="0.5"/>
          <rect x="8" y="3" width="7" height="4" fill="#3b82f6" opacity="0.3"/>
          <line x1="8" y1="7" x2="15" y2="7" stroke="#2563eb" strokeWidth="0.5"/>
          <text x="11.5" y="5.5" fontSize="3" textAnchor="middle" fill="#1d4ed8">Lane 2</text>
          {/* Lane 3 - Verde */}
          <rect x="15" y="3" width="8" height="16" fill="#dcfce7" stroke="#16a34a" strokeWidth="0.5"/>
          <rect x="15" y="3" width="8" height="4" fill="#10b981" opacity="0.3"/>
          <line x1="15" y1="7" x2="23" y2="7" stroke="#16a34a" strokeWidth="0.5"/>
          <text x="19" y="5.5" fontSize="3" textAnchor="middle" fill="#15803d">Lane 3</text>
        </svg>
      )
    },
    {
      type: 'listContainer' as ContainerType,
      name: 'Lista',
      description: 'Container para listas com bullets',
      color: '#ef4444',
      icon: (
        <svg width="24" height="20" viewBox="0 0 24 20" className="text-red-600">
          {/* Borda externa */}
          <rect x="1" y="1" width="22" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" rx="2"/>
          {/* Título */}
          <rect x="1" y="1" width="22" height="5" fill="currentColor" opacity="0.1" rx="2"/>
          <line x1="1" y1="6" x2="23" y2="6" stroke="currentColor" strokeWidth="1"/>
          <text x="12" y="4.5" fontSize="4" textAnchor="middle" fill="currentColor" opacity="0.8">Lista</text>
          {/* Item 1 */}
          <circle cx="4" cy="9" r="0.8" fill="currentColor" opacity="0.6"/>
          <text x="6" y="9.5" fontSize="3" fill="currentColor" opacity="0.7">Item 1</text>
          {/* Item 2 */}
          <circle cx="4" cy="12" r="0.8" fill="currentColor" opacity="0.6"/>
          <text x="6" y="12.5" fontSize="3" fill="currentColor" opacity="0.7">Item 2</text>
          {/* Item 3 */}
          <circle cx="4" cy="15" r="0.8" fill="currentColor" opacity="0.6"/>
          <text x="6" y="15.5" fontSize="3" fill="currentColor" opacity="0.7">Item 3</text>
        </svg>
      )
    }
  ];

  return (
    <div>
      <h4 className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
        📦 Containers
      </h4>
      
      {/* Grid de Containers */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {containerConfigs.map((config) => (
          <div
            key={config.type}
            className="p-3 bg-white border rounded-lg text-center cursor-move hover:bg-gray-50 transition-all duration-200 hover:border-gray-300 hover:shadow-sm text-xs flex flex-col items-center space-y-2"
            onDragStart={(e) => onDragStart(e, config.type)}
            draggable
            title={config.description}
          >
            {/* Ícone do container */}
            <div className="w-6 h-5 flex items-center justify-center">
              {config.icon}
            </div>
            
            {/* Nome do container */}
            <span className="text-gray-700 font-medium leading-tight">
              {config.name}
            </span>
          </div>
        ))}
      </div>

      {/* Seção de Informações */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
        <h5 className="text-xs font-semibold text-blue-800 mb-2">💡 Como Usar Containers</h5>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• <strong>Arraste</strong> containers para o canvas</li>
          <li>• <strong>Double-click</strong> nos textos para editar</li>
          <li>• <strong>Solte formas</strong> sobre containers para encaixar</li>
          <li>• <strong>Pools</strong> permitem organizar por lanes</li>
          <li>• <strong>Listas</strong> são ideais para checklists</li>
        </ul>
      </div>

      {/* Dicas Específicas */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <h5 className="text-xs font-semibold text-gray-700 mb-2">⚡ Dicas</h5>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Containers ficam <strong>atrás</strong> das formas</li>
          <li>• Redimensione após criar no canvas</li>
          <li>• Cada lane pode ter <strong>cor própria</strong></li>
          <li>• Use para <strong>agrupar processos</strong> relacionados</li>
        </ul>
      </div>
    </div>
  );
};

export default ContainersSubsection;