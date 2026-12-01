# Evidência antes/depois

- Antes (baseline): o filtro tinha uma aparência estática e não podia garantir feedback percebido pelo estado `pressed`; o cabeçalho não tinha o layout com imagem local consolidado na versão entregue.
- Depois (código atual): o cabeçalho usa `View`, `Image`, `StyleSheet` e Flexbox; o filtro usa `Pressable`, feedback `pressed`, alvo mínimo de 48 dp, `hitSlop`, nome, papel e estado acessível; o filtro ativo permanece explícito em texto.
- Evidência técnica automática: `npm run conferir` passou com 5/5 checkpoints; `npm run contraste` confirmou as combinações principais em contraste 7,13:1 ou superior.
- Evidência visual: esta execução não produziu captura automática; registre uma captura do navegador ou celular nesta entrega presencial.
- O que permaneceu igual da Aula 4: tipos, props, estado, filtro, seleção e os dados consolidados em `src/dominio.ts`.
