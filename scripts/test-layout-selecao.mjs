import { parseMermaidFlowchart, layoutMermaidGraph } from '../src/components/ai-assistant/utils/mermaidFlowLayout.ts';

const source = `flowchart TD
    A[Entrada no fluxo sem lembrete]
    B[Selecionar partes do polo passivo]
    C{Parte possui<br>CPF/CNPJ válido?}
    D{Parte está ativa<br>e elegível?}
    E{Parte é entidade<br>não pesquisável?}
    F[Marcar parte como elegível]
    G[Marcar parte como inelegível]
    H{Existem mais partes<br>para avaliar?}
    I{Existe ao menos uma<br>parte elegível?}
    J[Retornar lista de<br>partes elegíveis]
    K[Encaminhar para<br>tratamento de erro]
    A --> B
    B --> C
    C -->|Não| G
    C -->|Sim| D
    D -->|Não| G
    D -->|Sim| E
    E -->|Sim| G
    E -->|Não| F
    F --> H
    G --> H
    H -->|Sim| C
    H -->|Não| I
    I -->|Sim| J
    I -->|Não| K`;

const parsed = parseMermaidFlowchart(source);
const positions = layoutMermaidGraph(parsed);

console.log('Positions (sorted by y, x):');
for (const [id, pos] of [...positions.entries()].sort((a, b) => a[1].y - b[1].y || a[1].x - b[1].x)) {
  console.log(`${id}: x=${pos.x}, y=${pos.y}`);
}

const arr = [...positions.entries()];
console.log('\nOverlaps (dx<80, dy<120):');
for (let i = 0; i < arr.length; i++) {
  for (let j = i + 1; j < arr.length; j++) {
    const dx = Math.abs(arr[i][1].x - arr[j][1].x);
    const dy = Math.abs(arr[i][1].y - arr[j][1].y);
    if (dx < 80 && dy < 120) {
      console.log(`  ${arr[i][0]} & ${arr[j][0]}: dx=${dx}, dy=${dy}`);
    }
  }
}
