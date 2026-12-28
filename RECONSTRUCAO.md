# Reconstrução funcional do Millennium no Limiar

Referência de comportamento: Millennium origin/main e63cb8c (3.6.4-r3.4), árvore canônica local e documentação dos módulos. O código, arte, catálogo e dados do Millennium não entram neste projeto.

| Área original | Destino no Limiar | Perfil/dado | Risco e teste de aceitação |
|---|---|---|---|
| Entrada, cadastro, despertar, ficha, vida, criações e grimório | Criar personagem e Perfil; origem e afinidade fixa; história e técnicas dentro da ficha | Jogador; ficha privada e projeção pública | Reabertura mantém ficha; afinidade não muda por sorteio; limites de texto |
| Monstros, invocação, cofre, cuidados e ascensão | Pets; aquisição por escolha e conquistas; menos níveis de menu | Jogador; coleção e vínculo | Impedir duplicação; pet correto persiste; XP só em conclusão |
| Minigames, torre, masmorra, chefes, arena | Provas dentro de Pets, modos liberados em etapas | Jogador; resultados e histórico | Cada partida termina uma vez; validar golpes e pontuação; arena online precisa de validação separada |
| Missões, diário, títulos, passe | Perfil; jornada compacta, sem compra obrigatória | Jogador; progresso e prêmios | Resgate único; nada é cobrado; objetivos legíveis |
| Inventário, equipamento, economia, mercado, forja, leilão | Perfil; inventário e economia, mercado contextual | Jogador; saldos e itens | Débito/crédito atômicos; sem saldo negativo; avaliar abuso antes de abrir trocas |
| Chat global/direto, guildas, equipes, convites, denúncias | Chat; canais e convites contextuais | Jogador/moderação; mensagens e membros | Histórico limitado, acesso por papel, paginação, sem reload periódico |
| Ranking, hall, prestígio | Ranking; histórico integrado | Público; somente projeção | Ordenação determinística, sem publicar dados privados; evitar placar alterável pelo cliente |
| Códex, mapas, culturas, ofícios e ajuda | Códex com busca; conceitos e regras originais | Público; catálogo estático | Busca funciona no celular, conteúdo distinto do legado |
| Oráculo: contas, conteúdo, premiação, tesouraria, correio, pedidos, operações, chat, missões, relatórios e configurações | Área de administração separada, não exibida ao jogador | Admin com autorização real | Negar por padrão; testar papéis, cotas e auditoria; nenhuma regra de produção alterada nesta entrega |
| Roleta de afinidade e giros recorrentes | Não voltam; a decisão anterior sobre afinidade permanece | Ficha | Não há giro de afinidade, nem caminho oculto para mudar a escolha |

Prévia local preserva o arquivo de abertura direta. O lote inicial introduz companheiros, prova e jornada local; não equivale à reconstrução completa. Funcionalidades sociais, trocas e administração exigem backend validado, não botões decorativos.

Qualidade: testar todos os destinos ativos em 320/390/768/1366 px; validar partidas e recompensas contra uso duplicado; nenhum deploy, migração, credencial ou leitura do Firebase de produção para a prévia.
