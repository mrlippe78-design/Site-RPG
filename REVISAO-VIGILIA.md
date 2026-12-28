# Millennium — Vigília

## Escopo e impactos

| Área | Código / arte | Efeito | Critério de aceite |
| --- | --- | --- | --- |
| Criação e afinidade | app.js; catálogo legado; regras do Firestore | Novos personagens escolhem afinidade na criação; fichas antigas não são regravadas na migração visual | Criar ficha; reabrir a mesma ficha; não oferecer troca por giro |
| Pets e minigames | monster-system.js; monster-modes.js; minigames-vivid.js; assets | Pet existente permanece; seus atributos influenciam uma decisão de jogo | Escolher pets diferentes e comparar comportamento; vitória/derrota; repetir sem duplicar prêmio |
| Conversa e perfis | app.js; millennium-backend.js; css/vigilia.css | Chat e perfis ficam acessíveis, com hierarquia clara | Abrir chat, enviar e paginar onde autorizado; cancelar listener ao sair; perfil público sem dados privados |
| Cota e recuperação | app.js; service-worker.js; runtime de desempenho | Falha de rede, cota ou atualização não deve criar loop | Repetir navegação e recuperação; observar cargas e listeners; conferir atualização de cache |
| Layout e arte | index.html; css/vigilia.css; assets | Estética Vigília com arte legada reaproveitada | Testar desktop, celular, foco e legibilidade; não carregar arte de telas fora de uso |

## Limites da revisão

- A origem Git é Site-RPG, branch main em e63cb8c no início. Os ZIPs 3.6.7 têm trilha própria; R8.4 não é aprovação de produção.
- Preservar o banco e o código publicado. Não ligar faturamento, não usar Blaze, não enviar dados privados ao GitHub.
- Testes locais usam dados fictícios. Testes locais não comprovam configuração, cota ou regras implantadas em produção.
- A consulta ao console precisa de acesso autorizado ao projeto sorteioafinidade, ID que consta no frontend. Uma confirmação de acesso à conta não implica alteração de plano ou das regras.

## Como testar no Windows

1. Execute Abrir-Vigilia.cmd (Node.js precisa estar no PATH) e abra o endereço mostrado.
2. Clique em Demo Player. Os dados são fictícios e guardados apenas no navegador.
3. Para testar um registro novo, abra Personagem e Começar minha ficha. Se já terminou a ficha de teste anteriormente, use um perfil de navegador separado.
4. Abra Minigames para defender com seus Vinculados, ou Chat para conferir o modo local.
5. Feche o terminal para parar a prévia. O servidor escuta apenas na máquina local.

## Verificação desta branch

- Navegador, prévia isolada: 7 etapas da ficha, Água exibida na revisão e no registro salvo; sem giro.
- Tower Defense: seleção de Neblina, onda 1 iniciada e primeiro abate observado; partida completa não verificada.
- Chat de demonstração: mensagem fictícia apareceu no canal Global. Perfil de demonstração abriu.
- CSS Vigília carregou. Sem rolagem horizontal no teste da partida em 390 px, sem imagens quebradas na amostra de perfil. Não foi um teste em celular físico.
- Dez verificações funcionais em Node. O patch de regras é candidato para revisão, não regras de produção. Falta validar no emulador antes de publicar e conferir o plano/uso no console.