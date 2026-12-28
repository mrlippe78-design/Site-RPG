# Limiar RPG

Abra **Abrir-Limiar.html** com dois cliques. Não precisa instalar nada nem abrir localhost. Use o mesmo navegador e mantenha o arquivo no mesmo lugar para acessar o registro local.

O menu contém Chat, Criar personagem, Pets, Ranking, Perfil e Códex. Escolha uma afinidade fixa e um companheiro; vença a prova para ganhar XP de vínculo. Em **Perfil**, abra **Jornada e missões** para resgatar recompensas e **Inventário** para conferi-las. O chat e o ranking são locais, sem login, dados importados ou conexão com Firebase.

[Mapa da reconstrução do Millennium](RECONSTRUCAO.md): funcionalidades de referência, destinos e testes. O projeto original não foi modificado.

## Desenvolvimento

Execute `node build-offline.cjs` para recriar o arquivo portátil. Rode `node --test tests/*.test.mjs` para testar regras de prova e recompensas. O servidor local de desenvolvimento é opcional: `node preview.cjs`.

Para a etapa compartilhada em desenvolvimento, veja [Laboratório multiplayer](online/README.md).
