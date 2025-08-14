import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LoginButton } from './LoginButton';

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAuth?: boolean;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ 
  children, 
  fallback,
  requireAuth = true 
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (requireAuth && !user) {
    return (
      fallback || (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-center mb-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Faça login para continuar
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Você precisa estar autenticado para acessar esta funcionalidade.
            </p>
          </div>
          <LoginButton />
        </div>
      )
    );
  }

  return <>{children}</>;
};