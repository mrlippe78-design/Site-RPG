# Limiar RPG

Limiar é um RPG de fantasia de fronteira feito do zero. Esta primeira versão funciona localmente, sem conta e sem serviço pago. Não usa o código, as artes ou o banco do Millennium.

## Como jogar no Windows

1. Instale o Node.js se ainda não estiver no computador.
2. Abra `Abrir-Limiar.cmd` e mantenha a janela aberta.
3. No navegador, acesse [http://127.0.0.1:41734/](http://127.0.0.1:41734/).
4. Crie sua ficha, escolha uma afinidade permanente, firme um vínculo e tente a prova da Sentinela.

Feche a janela do launcher para encerrar o servidor local. Em outros sistemas, use `node preview.cjs` na raiz.

## O que está disponível

- Ficha e perfil com afinidade fixa, sem roleta.
- Três companheiros jogáveis com habilidades diferentes: Fagulha, Bruma e Cascalho.
- Uma prova tática de doze turnos. Observe as faixas ameaçadas antes de mover, defender ou atacar.
- Salão com três canais de demonstração. Mensagens e ficha ficam no armazenamento do navegador. Abas do mesmo navegador compartilham os dados; outros dispositivos e jogadores não os recebem.

A prévia só escuta em `127.0.0.1` e não faz chamadas ao Firebase. Não há login, chat online, sincronização nem publicação em produção.

## Verificação

```sh
node --check src/app.mjs
node --test tests/expedition.test.mjs
```

O projeto não precisa de `npm install` para rodar ou executar os testes.
