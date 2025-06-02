import React from 'react';

const Publisher = () => {
  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center p-8">
        <div className="text-6xl mb-4">📤</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Publisher</h2>
        <p className="text-gray-600 mb-4">
          Publique e compartilhe seus fluxogramas
        </p>
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
          <h3 className="font-semibold text-gray-800 mb-3">Funcionalidades em desenvolvimento:</h3>
          <ul className="text-left text-sm text-gray-600 space-y-2">
            <li>• 📤 Exportar como imagem (PNG/SVG)</li>
            <li>• 📋 Exportar como PDF</li>
            <li>• 💾 Salvar no banco de dados</li>
            <li>• 📱 Visualização responsiva</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Publisher;