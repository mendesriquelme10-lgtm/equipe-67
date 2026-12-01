# M1 — Scanner de Barreiras

**Regra:** durante os primeiros 60 segundos, não altere o código. Use o app.

| # | Barreira observada | Evidência concreta | Quem pode ser prejudicado? | Prioridade |
|---|---|---|---|---|
| 1 | O controle não informava sua função ao leitor de tela. | Antes da edição, o botão tinha texto visual, mas não possuía `accessibilityRole` nem `accessibilityLabel`. | Pessoas com deficiência visual que usam leitor de tela. | alta |
| 2 | Não havia feedback visual perceptível durante o toque. | O `Pressable` usava um estilo fixo e não recebia o estado `pressed`. | Pessoas que precisam de confirmação imediata do gesto e usuários em telas sensíveis. | alta |
| 3 | O alvo de toque não tinha altura mínima garantida. | O botão dependia de `paddingVertical: 10`, com altura menor que a referência Android de 48 dp. | Pessoas com coordenação motora limitada e usuários em telas pequenas. | alta |
| 4 | O estado do filtro dependia principalmente da cor e da troca do texto. | Antes da edição não havia uma indicação textual persistente de qual filtro estava ativo. | Pessoas com daltonismo e usuários com baixa compreensão visual. | média |

## Duas barreiras que vamos corrigir primeiro

1. Adicionar feedback `pressed`, papel/nome acessível e alvo mínimo de 48 dp ao filtro.
2. Tornar o estado ativo explícito em texto e organizar o cabeçalho com Image/Flexbox.

## Perguntas de apoio

- O que parece acionável?
- O toque dá uma resposta perceptível?
- Algum estado importante depende só de cor?
- O conteúdo está apertado ou sem hierarquia?
- A ação teria um nome compreensível para um leitor de tela?
- O alvo de toque parece pequeno?
