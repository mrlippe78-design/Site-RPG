# Laboratório multiplayer do Limiar

Este laboratório é separado de **Abrir-Limiar.html**. Usa o projeto fictício `demo-limiar` com emuladores de autenticação e Firestore. Nenhuma conta, dado, regra ou cota do Millennium é usada. As sessões anônimas e os dados são descartáveis; não use credenciais ou informações reais.

## Rodar

Com Node, npm e Java no PATH, entre na pasta `online` e execute:

```sh
npm ci
npm run build
npm run emulator
```

Em outro terminal, na mesma pasta:

```sh
npm run serve
```

Acesse **http://127.0.0.1:41991/**. Use dois perfis de navegador independentes para testar dois jogadores. A página só conecta aos emuladores locais nas portas 41992 e 41993. Para fechar, interrompa os dois terminais. Para testar as regras, rode `npm test` enquanto os emuladores estiverem ativos. Guia oficial: [Firebase Local Emulator Suite](https://firebase.google.com/docs/emulator-suite/install_and_configure).

## Acesso e leituras

- **Fichas**: campos públicos limitados a nome, afinidade e pontuação. O jogador cria só sua ficha, com placar zero; não pode editar campos ou gravar placar. Não existe importação da pontuação offline.
- **Chat**: uma consulta em tempo real limitada a 40 mensagens na tela de chat, encerrada ao navegar, sair ou fechar a página. Cada envio verifica a autoria na ficha; não há reload periódico.
- **Ranking**: uma consulta de até 25 fichas ao entrar na tela. Empates compartilham posição. Não existe ainda uma fonte de pontos de partidas online.
- **Sem produção**: faltam identidade durável, moderação, limite de envio por conta, retenção de mensagens e serviço confiável para registrar vitórias. Antes de publicar, testar autorização e cotas com vários perfis. Não exponha o emulador à rede.

## Verificação

Duas contas anônimas reais no emulador conferiram criação, chat ao vivo entre dois perfis Edge, ranking comum, reabertura e logout. O teste de regras verifica também autoria, limite das consultas e ausência de edição da pontuação. O preview offline continua independente.
