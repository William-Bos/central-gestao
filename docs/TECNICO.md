<!-- Parte técnica (antigo README). O README.md da raiz é a vitrine para clientes. -->

# Central de Gestão 2.0

Sistema próprio de gestão de tarefas e equipe (substituto do ClickUp), feito como versão primária navegável.
Dados fictícios guardados no navegador (localStorage). O nome do cliente aparece como **NOME DA EMPRESA**.

## Rodar
Abra `index.html` no navegador (sem build). Na Vercel: preset **Other**, sem comando de build.

## O que tem
- **Espaços > Listas > Tarefas > Subtarefas**, status por espaço (A fazer / Em andamento / Concluído / Fechado), campos personalizados, etiquetas, prioridade, datas, recorrência, checklists, dependências, observadores.
- **Visões** por lista: Lista (edição na linha), Quadro (arrastar), Calendário, Linha do tempo e Carga da equipe; filtros e agrupamentos salvos por local.
- **Tarefa** em painel lateral: comentários com @menção, histórico completo, duplicar, mover, link direto.
- **Minhas tarefas** (Em atraso / Hoje / Próximos 7 dias / Sem data), **Caixa de entrada** (Principal, Outro, Mais tarde, Removidas; atalhos E/U/Z) e **lembretes**.
- **Automações** de verdade: gatilho + condições + várias ações, frase em português, 12 modelos prontos, rodízio de responsáveis, variáveis ({Tarefa}, {Responsável}), histórico exportável em CSV, "tentar de novo", limite contra laço infinito, "Avançar 1 dia" para simular o tempo.
- **Painéis** com catálogo de cartões, edição e clique no gráfico para ver as tarefas.
- **Agenda** de compromissos com conflito de horário, **Formulários** públicos que viram tarefa, **Integrações** e webhooks (simulados), **Equipe e permissões** (admin, membro, só leitura), "Entrar como" para testar cada pessoa.
- Desfazer (Ctrl+Z), modo escuro, layout para celular.

Fora desta versão: documentos, quadro branco, chat, sprints e mapa mental. Assistente de IA é adicional.

## Arquivos
`index.html`, `css/app.css`, `js/` (dados, nucleo, automacoes, tarefa, telas, extras, app).
