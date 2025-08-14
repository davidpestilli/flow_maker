import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export const DebugPublicFlows: React.FC = () => {
  const [publicFlows, setPublicFlows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkPublicFlows = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Buscando fluxos públicos no banco...');
      
      const { data, error } = await supabase
        .from('flows')
        .select('id, title, is_public, user_id')
        .eq('is_public', true);
      
      if (error) {
        console.error('❌ Erro ao buscar fluxos públicos:', error);
        setError(error.message);
      } else {
        console.log('✅ Fluxos públicos encontrados:', data);
        setPublicFlows(data || []);
      }
    } catch (err) {
      console.error('❌ Erro inesperado:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    }
    
    setLoading(false);
  };

  const createTestPublicFlow = async () => {
    setLoading(true);
    try {
      console.log('🧪 Criando fluxo público de teste...');
      
      const testFlow = {
        id: 'test-public-flow-' + Date.now(),
        title: 'Fluxo Público de Teste',
        description: 'Fluxo criado para testar acesso público',
        nodes: [
          {
            id: '1',
            type: 'default',
            position: { x: 250, y: 100 },
            data: { label: 'Início' }
          },
          {
            id: '2',
            type: 'default', 
            position: { x: 250, y: 200 },
            data: { label: 'Fim' }
          }
        ],
        edges: [
          {
            id: 'e1-2',
            source: '1',
            target: '2'
          }
        ],
        metadata: {
          version: '2.0',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          node_count: 2,
          edge_count: 1,
          has_interactive_nodes: false,
          interactive_nodes_count: 0,
          used_shapes: ['default'],
          flow_complexity: 'simple' as const
        },
        settings: {
          background_variant: 'dots',
          snap_to_grid: true
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        published_at: new Date().toISOString(),
        user_id: null, // Sem usuário para teste
        is_public: true,
        tags: ['teste'],
        category: 'test'
      };

      const { data, error } = await supabase
        .from('flows')
        .insert([testFlow])
        .select();

      if (error) {
        console.error('❌ Erro ao criar fluxo de teste:', error);
        setError(error.message);
      } else {
        console.log('✅ Fluxo de teste criado:', data);
        await checkPublicFlows(); // Recarregar lista
      }
    } catch (err) {
      console.error('❌ Erro inesperado:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    }
    setLoading(false);
  };

  useEffect(() => {
    checkPublicFlows();
  }, []);

  // Só mostrar em desenvolvimento
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-yellow-50 border border-yellow-300 rounded-lg p-4 shadow-lg max-w-md">
      <div className="text-sm">
        <h3 className="font-semibold text-yellow-800 mb-2">🔍 Debug - Fluxos Públicos</h3>
        
        <div className="space-y-2 mb-3">
          <button
            onClick={checkPublicFlows}
            disabled={loading}
            className="w-full bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Carregando...' : 'Verificar Fluxos Públicos'}
          </button>
          
          <button
            onClick={createTestPublicFlow}
            disabled={loading}
            className="w-full bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 disabled:opacity-50"
          >
            Criar Fluxo Teste
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 rounded text-xs mb-2">
            {error}
          </div>
        )}

        <div className="bg-white rounded border p-2 max-h-32 overflow-y-auto">
          <div className="text-xs text-gray-600 mb-1">
            Fluxos públicos encontrados: {publicFlows.length}
          </div>
          {publicFlows.length > 0 ? (
            publicFlows.map(flow => (
              <div key={flow.id} className="text-xs border-b py-1">
                <div className="font-semibold">{flow.title}</div>
                <div className="text-gray-500">ID: {flow.id}</div>
                <a
                  href={`#/view/${flow.id}`}
                  className="text-blue-600 hover:underline"
                  target="_blank"
                >
                  Testar Link →
                </a>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-500">Nenhum fluxo público encontrado</div>
          )}
        </div>
      </div>
    </div>
  );
};