// components/sidebar/ColorPalette.tsx
import React from 'react';

interface ColorPaletteProps {
  currentColor: string;
  onColorChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label: string;
  presetColors?: string[];
}

const defaultPresetColors = [
  "#ffffff", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#374151", "#000000",
  "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16",
  "#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3", "#e0e7ff", "#f3e8ff", "#cffafe", "#ecfdf5"
];

export const ColorPalette: React.FC<ColorPaletteProps> = ({ 
  currentColor, 
  onColorChange, 
  label,
  presetColors = defaultPresetColors
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <div className="flex items-center space-x-2 mb-2">
      <input
        type="color"
        value={currentColor}
        onChange={onColorChange}
        className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
      />
      <input
        type="text"
        value={currentColor}
        onChange={onColorChange}
        className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
      />
    </div>
    
    <div className="grid grid-cols-8 gap-1">
      {presetColors.map((color) => (
        <button
          key={color}
          onClick={() => onColorChange({ target: { value: color } } as React.ChangeEvent<HTMLInputElement>)}
          className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  </div>
);