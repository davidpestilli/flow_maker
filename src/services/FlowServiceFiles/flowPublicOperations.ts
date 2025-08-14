// PainelResumo/flowPublicOperations.ts - Operações de publicação e visualização
import { supabase } from '../supabase'
import type { FlowResult, FlowPublicResult, FlowAnalyticsResult } from './flowTypes'

export class FlowPublicOperations {
  /**
   * Obtém o ID do usuário atual
   */
  private static async getCurrentUserId(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  }

  /**
   * Torna um fluxo público
   */
  static async makeFlowPublic(flowId: string): Promise<FlowPublicResult> {
    try {
      // Obter user_id do usuário atual
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'Usuário não autenticado' };
      }

      const { error } = await supabase
        .from('flows')
        .update({ 
          is_public: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', flowId)
        .eq('user_id', userId) // Apenas o dono pode tornar público

      if (error) {
        console.error('❌ Erro ao tornar fluxo público:', error)
        return { success: false, error: error.message }
      }

      // Gerar URL pública
      const publicUrl = `${window.location.origin}/view/${flowId}`
      return { 
        success: true, 
        publicUrl 
      }
    } catch (error) {
      console.error('❌ Erro ao tornar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Torna um fluxo privado
   */
  static async makeFlowPrivate(flowId: string): Promise<FlowResult> {
    try {
      // Obter user_id do usuário atual
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'Usuário não autenticado' };
      }

      const { error } = await supabase
        .from('flows')
        .update({ 
          is_public: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', flowId)
        .eq('user_id', userId) // Apenas o dono pode tornar privado

      if (error) {
        console.error('❌ Erro ao tornar fluxo privado:', error)
        return { success: false, error: error.message }
      }
      return { success: true }
    } catch (error) {
      console.error('❌ Erro ao tornar fluxo privado:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Registrar visualização de um fluxo público
   */
  static async logFlowView(flowId: string): Promise<FlowResult> {
    try {
      // Tentar capturar o user agent (pode falhar em alguns ambientes)
      let userAgent = null
      let referrer = null

      try {
        userAgent = navigator.userAgent
        referrer = document.referrer || null
        // IP será capturado pelo Supabase automaticamente via headers
      } catch (e) {
        // Ignorar erros de acesso a navigator
      }

      const { error } = await supabase
        .from('flow_views')
        .insert({
          flow_id: flowId,
          viewed_at: new Date().toISOString(),
          user_agent: userAgent,
          referrer: referrer
        })

      if (error) {
        // Não bloquear visualização se analytics falhar
        console.warn('Falha ao registrar visualização:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      console.warn('Erro ao registrar visualização:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Obter analytics de um fluxo (apenas para o dono)
   */
  static async getFlowAnalytics(flowId: string): Promise<FlowAnalyticsResult> {
    try {
      const { data, error } = await supabase
        .from('flow_views')
        .select('*')
        .eq('flow_id', flowId)
        .order('viewed_at', { ascending: false })

      if (error) {
        console.error('❌ Erro ao carregar analytics:', error)
        return { success: false, error: error.message }
      }

      const totalViews = data?.length || 0
      const uniqueIps = new Set(data?.map(view => view.ip_address).filter(Boolean)).size
      const recentViews = (data || []).slice(0, 10).map(view => ({
        viewedAt: view.viewed_at,
        userAgent: view.user_agent,
        referrer: view.referrer
      }))

      return {
        success: true,
        analytics: {
          totalViews,
          uniqueIps,
          recentViews
        }
      }
    } catch (error) {
      console.error('❌ Erro ao carregar analytics:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }
}