# Boss Fight — Teste Cego por Pares

## Regra dos 60 segundos

A dupla visitante usa a interface **sem receber explicação**. A dupla autora não pode apontar onde tocar.

### Visitante

- O que parece acionável?
- O toque produz resposta perceptível?
- Algum estado depende apenas de cor?
- O texto e a hierarquia estão claros?
- Há algo apertado, ambíguo ou difícil de tocar?

**Uma barreira observada:**

> Pendente de execução presencial: outra dupla ainda precisa usar o app por 60 segundos, sem explicação, para validar se o filtro parece acionável e se o estado ativo é compreendido.

### Autores

**Correção escolhida:**

> Correção técnica preparada antes da troca presencial: feedback pressed, `accessibilityLabel`, `accessibilityState` e altura mínima de 48 dp no filtro.

**Arquivo/trecho alterado:**

> `app/index.tsx`: controle `Pressable` e seu estado textual; `docs/TESTE_CRUZADO.md`: registro da validação por pares.

### Confirmação do visitante

Depois da correção, a tarefa ficou mais clara? `sim / parcialmente / não`

Comentário curto:

> Pendente de confirmação da dupla visitante. A correção técnica já está registrada; não substitui o teste presencial.
