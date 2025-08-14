import React, { useState } from 'react';
import { AuthModal } from './auth/AuthModal';

export const WelcomePageFull: React.FC = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const openLogin = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const openRegister = () => {
    setAuthMode('register');
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Flow Creator</h1>
                <p className="text-sm text-gray-600">Criador de Fluxogramas Interativos</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={openLogin}
                className="text-gray-700 hover:text-gray-900 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                Entrar
              </button>
              <button
                onClick={openRegister}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Criar Conta
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Crie fluxogramas
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              {" "}interativos
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Uma ferramenta intuitiva e poderosa para criar, editar e compartilhar fluxogramas profissionais. 
            Organize suas ideias, processos e projetos de forma visual e colaborativa.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={openRegister}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg hover:shadow-xl"
            >
              Começar Gratuitamente
            </button>
            <button
              onClick={openLogin}
              className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors font-semibold text-lg"
            >
              Já tenho conta
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🎨</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Editor Intuitivo</h3>
            <p className="text-gray-600">
              Interface drag-and-drop com ferramentas profissionais para criar fluxogramas bonitos e funcionais.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🔗</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Compartilhamento Fácil</h3>
            <p className="text-gray-600">
              Compartilhe seus fluxogramas via link público, permitindo visualização interativa para qualquer pessoa.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">☁️</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Sincronização na Nuvem</h3>
            <p className="text-gray-600">
              Seus projetos ficam salvos na nuvem e sincronizados em todos os seus dispositivos automaticamente.
            </p>
          </div>
        </div>

        {/* Screenshot/Demo Section */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Veja o Flow Creator em ação</h3>
            <p className="text-gray-600">Uma ferramenta completa para todas as suas necessidades de diagramação</p>
          </div>
          
          <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl h-96 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-4xl">▶️</span>
              </div>
              <p className="text-xl font-semibold text-gray-700">Demo Interativo</p>
              <p className="text-gray-500 mt-2 mb-4">Faça login para experimentar todas as funcionalidades</p>
              
            </div>
          </div>
        </div>

        {/* CTA Final */}
        <div className="text-center mt-16">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Pronto para começar?
          </h3>
          <p className="text-xl text-gray-600 mb-8">
            Junte-se a milhares de profissionais que já usam o Flow Creator
          </p>
          <button
            onClick={openRegister}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-10 py-4 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Criar Conta Gratuita
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-500">
            © 2024 Flow Creator. Criado com ❤️ para organizar suas ideias.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </div>
  );
};