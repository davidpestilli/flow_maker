// services/ai/events/progressManager.ts - Sistema de Eventos e Captura de Logs

// ================== INTERFACES ==================
interface ProgressEvent {
  step: 'analysis' | 'generation' | 'quality' | 'optimization' | 'conversion' | 'error';
  status: 'started' | 'progress' | 'completed' | 'error';
  message: string;
  data?: any;
  timestamp: number;
  duration?: number;
}

interface ProgressCallback {
  (event: ProgressEvent): void;
}

/**
 * Gerenciador centralizado do sistema de eventos e captura de logs
 */
export class ProgressManager {
  
  // ================== PROPRIEDADES ESTÁTICAS PARA CAPTURA DE LOGS ==================
  private static progressCallback?: ProgressCallback;
  private static originalConsoleLog?: any;
  private static isCapturingLogs = false;

  // ================== MÉTODOS PÚBLICOS ==================
  
  static setProgressCallback(callback: ProgressCallback) {
    this.progressCallback = callback;
    this.startLogCapture();
  }

  static removeProgressCallback() {
    this.progressCallback = undefined;
    this.stopLogCapture();
  }

  static emitProgress(
    step: ProgressEvent['step'], 
    status: ProgressEvent['status'], 
    message: string, 
    data?: any
  ) {
    if (this.progressCallback) {
      this.progressCallback({
        step, status, message, data, timestamp: Date.now()
      });
    }
    // MANTER console.log original para debug
    console.log(message, data || '');
  }

  // ================== MÉTODOS PRIVADOS PARA CAPTURA DE LOGS ==================
  
  /**
   * Inicia a captura de todos os console.log durante a geração
   */
  private static startLogCapture() {
    if (this.isCapturingLogs) return;
    
    this.isCapturingLogs = true;
    this.originalConsoleLog = console.log;
    
    // Interceptar console.log para capturar todos os logs
    console.log = (...args: any[]) => {
      // Chamar o console.log original
      this.originalConsoleLog?.(...args);
      
      // Se há callback ativo, enviar o log para a tela de loading
      if (this.progressCallback) {
        const message = args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ');
        
        // Filtrar mensagens muito técnicas ou redundantes
        const filteredMessage = this.filterLogMessage(message);
        if (filteredMessage) {
          this.progressCallback({
            step: this.getCurrentStep(filteredMessage),
            status: 'progress',
            message: filteredMessage,
            timestamp: Date.now()
          });
        }
      }
    };
  }

  /**
   * Para a captura de logs e restaura o console.log original
   */
  private static stopLogCapture() {
    if (!this.isCapturingLogs) return;
    
    this.isCapturingLogs = false;
    if (this.originalConsoleLog) {
      console.log = this.originalConsoleLog;
      this.originalConsoleLog = undefined;
    }
  }

  /**
   * Filtra e melhora mensagens de log para exibição na tela
   * MODIFICADO: Incluir logs finais e melhorar captura
   */
  private static filterLogMessage(message: string): string | null {
    // ADICIONAR: Sempre mostrar mensagens de conclusão
    if (message.includes('Geração concluída') || message.includes('concluída!') || message.includes('Geração fallback concluída')) {
      return message; // Sempre mostrar mensagens de conclusão
    }

    // MODIFICADO: Não filtrar logs que contenham emojis de sucesso
    if (message.includes('✅') || message.includes('🚀') || message.includes('🎯') || message.includes('📐')) {
      return message; // Sempre mostrar logs com emojis de sucesso
    }

    // Pular logs muito técnicos ou internos
    if (message.includes('TypeScript') || 
        message.includes('webpack') ||
        message.includes('HMR') ||
        message.includes('React DevTools') ||
        message.length > 500) {
      return null;
    }

    // Melhorar mensagens específicas para serem mais claras
    const improvements: Record<string, string> = {
      'Analisando prompt e opções de geração...': '🔍 Analisando prompt e opções de geração...',
      'Comunicando com API DeepSeek...': '🤖 Comunicando com API DeepSeek...',
      'Resposta da API recebida': '✅ Resposta da API recebida com sucesso',
      'Avaliando qualidade do layout...': '📊 Avaliando qualidade do layout gerado...',
      'Convertendo para formato ReactFlow...': '🔄 Convertendo para formato ReactFlow...',
      'Layout da IA está bem otimizado!': '✅ Layout da IA está bem otimizado!',
      'Layout da IA está EXCELENTE': '🎯 Layout da IA está EXCELENTE - Prosseguindo sem otimizações',
      'Fluxograma gerado RAPIDAMENTE': '🚀 Fluxograma gerado com sucesso!',
      'Layout horizontal solicitado': '📐 Layout horizontal detectado - aplicando orientação especial'
    };

    // Aplicar melhorias nas mensagens
    for (const [original, improved] of Object.entries(improvements)) {
      if (message.includes(original)) {
        return improved;
      }
    }

    // Melhorar logs de tentativas da API
    if (message.includes('Tentativa') && message.includes('Solicitando layout final')) {
      const match = message.match(/Tentativa (\d+)\/(\d+)/);
      if (match) {
        return `🔄 Tentativa ${match[1]} de ${match[2]} - Gerando layout otimizado...`;
      }
    }

    // Melhorar logs de qualidade
    if (message.includes('Qualidade do layout:')) {
      const scoreMatch = message.match(/(\d+)\/100/);
      if (scoreMatch) {
        const score = parseInt(scoreMatch[1]);
        const emoji = score >= 85 ? '🎯' : score >= 70 ? '📊' : '⚠️';
        return `${emoji} Qualidade do layout avaliada: ${score}/100`;
      }
    }

    return message;
  }

  /**
   * Determina o step atual baseado na mensagem de log
   */
  private static getCurrentStep(message: string): ProgressEvent['step'] {
    if (message.includes('Analisando prompt') || message.includes('🔍')) {
      return 'analysis';
    }
    if (message.includes('API') || message.includes('🤖') || message.includes('Tentativa')) {
      return 'generation';
    }
    if (message.includes('qualidade') || message.includes('📊') || message.includes('🎯')) {
      return 'quality';
    }
    if (message.includes('otimização') || message.includes('🔧') || message.includes('posicionamento') || message.includes('📐')) {
      return 'optimization';
    }
    if (message.includes('Convertendo') || message.includes('🔄') || message.includes('ReactFlow')) {
      return 'conversion';
    }
    return 'generation'; // fallback
  }
}

// Exportar tipos para uso externo
export type { ProgressEvent, ProgressCallback };