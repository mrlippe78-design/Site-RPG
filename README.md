# Limiar RPG

Abra **Abrir-Limiar.html** com dois cliques. Não requer instalação, terminal nem localhost. Use o mesmo arquivo, na mesma pasta e no mesmo navegador: dados do localhost ficam separados.

O menu tem só Chat, Criar personagem, Ranking, Perfil e Códex. A afinidade é fixa. A prova e os companheiros da primeira versão não aparecem na interface; o motor anterior permanece no repositório.

A prévia salva ficha e mensagens no navegador. O ranking mostra apenas o personagem local; não há login, chat entre jogadores nem ligação com o Firebase.

## Desenvolvimento

Rode `node build-offline.cjs` depois de editar o HTML, CSS ou JavaScript para atualizar a página portátil. O servidor opcional pode ser iniciado com `node preview.cjs` e os testes da prova anterior com `node --test tests/expedition.test.mjs`.
