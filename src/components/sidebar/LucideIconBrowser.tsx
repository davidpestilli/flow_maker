import React, { useState, useMemo } from 'react';
import * as LucideIcons from 'lucide-react';

interface LucideIconBrowserProps {
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

// Categorias de ícones com seus respectivos ícones
const iconCategories = {
  '🤖 Tecnologia': [
    'Bot', 'Cpu', 'HardDrive', 'Smartphone', 'Laptop', 'Monitor', 'Wifi', 'Bluetooth',
    'Usb', 'Battery', 'Zap', 'Settings', 'Database', 'Server', 'Globe', 'Router'
  ],
  '🚀 Ciência': [
    'Rocket', 'Satellite', 'Atom', 'Microscope', 'TestTube', 'Dna', 'Brain',
    'Telescope', 'Beaker', 'FlaskConical', 'FlaskRound', 'Magnet'
  ],
  '📱 Interface': [
    'Menu', 'X', 'Plus', 'Minus', 'Check', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown',
    'ChevronRight', 'ChevronLeft', 'ChevronUp', 'ChevronDown', 'MoreHorizontal', 'MoreVertical'
  ],
  '💼 Negócios': [
    'Briefcase', 'Building', 'Building2', 'Factory', 'Store', 'TrendingUp', 'TrendingDown',
    'BarChart', 'PieChart', 'LineChart', 'DollarSign', 'CreditCard', 'Banknote'
  ],
  '🎨 Design': [
    'Palette', 'Brush', 'Pen', 'PenTool', 'Edit', 'Edit2', 'Edit3', 'Eraser',
    'Highlighter', 'Pipette', 'Scissors', 'Ruler', 'Move', 'RotateCw'
  ],
  '👤 Pessoas': [
    'User', 'Users', 'UserPlus', 'UserMinus', 'UserCheck', 'UserX', 'Crown',
    'Baby', 'Glasses', 'Accessibility', 'Heart', 'Smile', 'Frown'
  ],
  '🌟 Populares': [
    'Star', 'Heart', 'ThumbsUp', 'ThumbsDown', 'Bookmark', 'Flag', 'Gift',
    'Award', 'Trophy', 'Medal', 'Target', 'Sparkles', 'Flame'
  ]
};

// Função para obter todos os nomes de ícones disponíveis
const getAllIconNames = (): string[] => {
  return Object.keys(LucideIcons).filter(
    key => key !== 'createLucideIcon' && key !== 'default' && typeof LucideIcons[key as keyof typeof LucideIcons] === 'function'
  );
};

export const LucideIconBrowser: React.FC<LucideIconBrowserProps> = ({ onDragStart }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('🌟 Populares');
  const [showAllIcons, setShowAllIcons] = useState(false);

  const allIconNames = useMemo(() => getAllIconNames(), []);

  // Filtrar ícones baseado na busca e categoria
  const filteredIcons = useMemo(() => {
    let iconsToShow: string[] = [];

    if (showAllIcons) {
      iconsToShow = allIconNames;
    } else {
      iconsToShow = iconCategories[selectedCategory as keyof typeof iconCategories] || [];
    }

    if (searchTerm) {
      iconsToShow = iconsToShow.filter(iconName =>
        iconName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return iconsToShow.slice(0, 20); // Limitar a 20 ícones para performance
  }, [searchTerm, selectedCategory, showAllIcons, allIconNames]);

  // Renderizar um ícone individual
  const renderIcon = (iconName: string) => {
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<any>;
    
    if (!IconComponent) return null;

    return (
      <div
        key={iconName}
        className="p-2 bg-white border rounded text-center cursor-move hover:bg-purple-50 hover:border-purple-200 transition-colors text-xs flex flex-col items-center space-y-1 group"
        onDragStart={(e) => onDragStart(e, `lucide-${iconName}`)}
        draggable
        title={iconName}
      >
        <div className="text-purple-500 group-hover:text-purple-600 transition-colors">
          <IconComponent size={16} />
        </div>
        <span className="text-gray-700 text-[10px] leading-tight truncate w-full" title={iconName}>
          {iconName}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
        ✨ Ícones Especiais (Lucide)
      </h4>

      {/* Campo de Busca */}
      <div className="relative">
        <input
          type="text"
          placeholder="Buscar ícones..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <LucideIcons.X size={14} />
          </button>
        )}
      </div>

      {/* Toggle "Todos os Ícones" */}
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="showAll"
          checked={showAllIcons}
          onChange={(e) => setShowAllIcons(e.target.checked)}
          className="w-3 h-3 text-purple-600 rounded focus:ring-purple-500"
        />
        <label htmlFor="showAll" className="text-xs text-gray-600 cursor-pointer">
          Mostrar todos ({allIconNames.length}+ ícones)
        </label>
      </div>

      {/* Seletor de Categorias */}
      {!showAllIcons && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Categoria:
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {Object.keys(iconCategories).map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Grid de Ícones */}
      <div className="grid grid-cols-3 gap-1 max-h-64 overflow-y-auto">
        {filteredIcons.map(renderIcon)}
      </div>

      {/* Informações */}
      <div className="text-xs text-gray-500 bg-purple-50 p-2 rounded">
        <div className="flex items-center justify-between">
          <span>
            {searchTerm ? `${filteredIcons.length} encontrados` : `${filteredIcons.length} ícones`}
          </span>
          {!showAllIcons && (
            <span className="text-purple-600">
              {iconCategories[selectedCategory as keyof typeof iconCategories]?.length || 0} na categoria
            </span>
          )}
        </div>
        {filteredIcons.length === 20 && (
          <div className="mt-1 text-orange-600">
            ⚠️ Mostrando apenas os primeiros 20 resultados
          </div>
        )}
      </div>

      {/* Instruções específicas */}
      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
        <strong>💡 Dica:</strong> Use a busca para encontrar ícones específicos ou navegue pelas categorias.
        Arraste qualquer ícone para o canvas!
      </div>
    </div>
  );
};