// ===== utilidades de data (o "agora" pode ser adiantado com "Avançar 1 dia") =====
const DIA = 864e5;
const pad = n => String(n).padStart(2, '0');
const isoD = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
const isoDT = x => `${isoD(x)}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
const parse = s => new Date(s.length === 10 ? s + 'T00:00' : s);
let OFF = 0;
const agora = () => new Date(Date.now() + OFF * DIA);
const hojeD = () => { const x = agora(); x.setHours(0, 0, 0, 0); return x; };
const hoje = () => isoD(agora());
const dRel = (n, hora) => { const x = new Date(hojeD().getTime() + n * DIA); if (hora != null) { x.setHours(hora, 0); return isoDT(x); } return isoD(x); };
const soData = s => s ? s.slice(0, 10) : '';
const temHora = s => s && s.length > 10;
const semanaIni = (ref = hojeD()) => { const x = new Date(ref); x.setHours(0, 0, 0, 0); return new Date(x.getTime() - ((x.getDay() + 6) % 7) * DIA); };
const DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const hhmm = s => { const x = parse(s); return x.getMinutes() ? `${x.getHours()}h${pad(x.getMinutes())}` : `${x.getHours()}h`; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const horaAgora = () => { const x = agora(); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };
const quando = ts => { const x = new Date(ts), h = hojeD().getTime(); const d = Math.floor((x - h) / DIA); const hm = `${pad(x.getHours())}:${pad(x.getMinutes())}`; return d === 0 ? `hoje ${hm}` : d === -1 ? `ontem ${hm}` : `${pad(x.getDate())}/${pad(x.getMonth() + 1)} ${hm}`; };

// ===== cores =====
const CORES = ['#7b68ee', '#e85d9c', '#16a06b', '#e8a33a', '#4aa3ff', '#8e6bd8', '#d9822b', '#0fb5ae', '#e5484d', '#6b7086'];
const GRUPOS = { nao: 'Não iniciado', ativo: 'Ativo', feito: 'Feito', fechado: 'Fechado' };
const PRI = [null, { n: 'Urgente', c: '#e5484d' }, { n: 'Alta', c: '#e8a33a' }, { n: 'Normal', c: '#4aa3ff' }, { n: 'Baixa', c: '#9aa0b4' }];
const TIPOS_CAMPO = { texto: 'Texto', numero: 'Número', dinheiro: 'Dinheiro', lista: 'Lista suspensa', data: 'Data', caixa: 'Caixa de seleção', email: 'E-mail', telefone: 'Telefone', pessoas: 'Pessoas' };
const FUNCOES = { admin: 'Administrador', membro: 'Membro', leitura: 'Somente leitura' };

function statusPadrao(extra) {
  const s = [{ n: 'Pendente', c: '#9aa0b4', g: 'nao' }, { n: 'Em andamento', c: '#4aa3ff', g: 'ativo' }];
  if (extra) s.push(...extra);
  s.push({ n: 'Em revisão', c: '#e8a33a', g: 'ativo' }, { n: 'Concluída', c: '#16a06b', g: 'feito' }, { n: 'Cancelada', c: '#6b7086', g: 'fechado' });
  return s;
}

// ===== dados de exemplo =====
function exemplo() {
  const agoraMs = Date.now() + OFF * DIA;
  const pessoas = [
    { id: 0, n: 'Carla Mendes', c: '#e85d9c', cargo: 'Gerente', f: 'admin' },
    { id: 1, n: 'Diego Santos', c: '#4aa3ff', cargo: 'Vendas', f: 'membro' },
    { id: 2, n: 'Bruna Alves', c: '#16a06b', cargo: 'Agendas', f: 'membro' },
    { id: 3, n: 'Paulo Rocha', c: '#e8a33a', cargo: 'Administrativo', f: 'membro' },
    { id: 4, n: 'Júlia Lima', c: '#7b68ee', cargo: 'Marketing', f: 'membro' },
    { id: 5, n: 'Marcos Oliveira', c: '#8e6bd8', cargo: 'Vendas', f: 'membro' },
    { id: 6, n: 'Renata Teixeira', c: '#d9822b', cargo: 'RH', f: 'membro' },
  ];
  const espacos = [
    { id: 1, n: 'Vendas', c: '#7b68ee', status: statusPadrao([{ n: 'Proposta enviada', c: '#8e6bd8', g: 'ativo' }]), campos: [{ id: 'valor', n: 'Valor', tipo: 'dinheiro' }, { id: 'canal', n: 'Canal', tipo: 'lista', op: ['Nextdoor', 'Koala', 'Instagram', 'Google', 'Site', 'Indicação'] }] },
    { id: 2, n: 'Marketing', c: '#e85d9c', status: statusPadrao(), campos: [{ id: 'canalmk', n: 'Canal', tipo: 'lista', op: ['Instagram', 'Koala', 'Nextdoor', 'Site', 'E-mail'] }] },
    { id: 3, n: 'Agendas', c: '#16a06b', status: statusPadrao(), campos: [{ id: 'end', n: 'Endereço', tipo: 'texto' }, { id: 'tel', n: 'Telefone', tipo: 'telefone' }] },
    { id: 4, n: 'RH', c: '#e8a33a', status: statusPadrao(), campos: [{ id: 'cargo', n: 'Cargo', tipo: 'texto' }] },
    { id: 5, n: 'Administrativo', c: '#4aa3ff', status: statusPadrao(), campos: [{ id: 'valoradm', n: 'Valor', tipo: 'dinheiro' }] },
  ];
  const listas = [
    { id: 11, e: 1, n: 'Leads' }, { id: 12, e: 1, n: 'Propostas' },
    { id: 21, e: 2, n: 'Campanhas' }, { id: 22, e: 2, n: 'Conteúdo' },
    { id: 31, e: 3, n: 'Visitas' },
    { id: 41, e: 4, n: 'Recrutamento' }, { id: 42, e: 4, n: 'Rotinas de RH' },
    { id: 51, e: 5, n: 'Financeiro' }, { id: 52, e: 5, n: 'Rotinas' },
  ];
  // [lista, título, resp[], prazo(dias,hora?), status, dias parado, prioridade, etiquetas, campos]
  const T = [
    [11, 'Retornar lead do Nextdoor · M. Souza', [1], [-3], 'Pendente', 3, 2, ['lead'], { canal: 'Nextdoor' }],
    [11, 'Follow-up Instagram · 6 contatos', [5], [-1], 'Pendente', 4, 3, ['lead'], { canal: 'Instagram' }],
    [11, 'Ligar para 4 orçamentos em aberto', [5], [1, 10], 'Pendente', 1, 3, [], {}],
    [11, 'Lead do Google · Padaria Trigo Bom', [], [0], 'Pendente', 0, 3, ['lead'], { canal: 'Google' }],
    [12, 'Enviar proposta · Clínica Bem Viver', [1], [0, 17], 'Em revisão', 1, 1, ['cliente novo'], { valor: 4800, canal: 'Indicação' }],
    [12, 'Orçamento · Escola Pequeno Saber', [1], [3], 'Em andamento', 0, 3, [], { valor: 2600, canal: 'Site' }],
    [12, 'Proposta · Condomínio Vila Rica', [5], [4], 'Proposta enviada', 2, 2, [], { valor: 9200, canal: 'Nextdoor' }],
    [12, 'Contrato · Clínica Bem Viver', [1], [-6], 'Concluída', 6, 2, [], { valor: 12400, canal: 'Koala' }],
    [12, 'Contrato · Mercado Bom Preço', [5], [-9], 'Concluída', 9, 3, [], { valor: 18900, canal: 'Instagram' }],
    [12, 'Contrato · Residencial Aurora', [1], [-14], 'Concluída', 14, 3, [], { valor: 31500, canal: 'Google' }],
    [12, 'Contrato · Escola Arco-Íris', [5], [-3], 'Concluída', 3, 3, [], { valor: 21500, canal: 'Indicação' }],
    [21, 'Campanha de verão no Koala', [4], [1], 'Em andamento', 4, 2, [], { canalmk: 'Koala' }],
    [21, 'Criar campanha de indicação no Instagram', [4], [5], 'Pendente', 0, 3, [], { canalmk: 'Instagram' }],
    [21, 'Aprovar orçamento de mídia de dezembro', [0], [1], 'Em revisão', 2, 2, [], {}],
    [22, 'Relatório semanal de leads', [4], [3], 'Pendente', 0, 3, ['semanal'], {}],
    [22, 'Pesquisa de satisfação com clientes', [4], [-2], 'Em andamento', 5, 3, [], {}],
    [22, 'Publicar depoimentos no site', [4], [-3], 'Concluída', 3, 4, [], {}],
    [31, 'Registrar visita Cond. Jardins', [2], [-2], 'Em andamento', 2, 2, [], { end: 'Rua das Flores, 120' }],
    [31, 'Confirmar visitas de amanhã', [2], [0, 17], 'Pendente', 0, 3, [], {}],
    [31, 'Visita técnica · Residencial Aurora', [2], [2, 8], 'Pendente', 0, 3, [], { end: 'Av. Brasil, 900' }],
    [31, 'Reagendar visita · Sr. Antônio', [2], [-1], 'Pendente', 3, 3, [], { tel: '(11) 98888-1234' }],
    [31, 'Visita · Cond. Bela Vista', [2], [-1], 'Concluída', 1, 3, [], {}],
    [41, 'Processo seletivo auxiliar adm.', [6], [4], 'Em andamento', 1, 3, [], { cargo: 'Auxiliar administrativo' }],
    [41, 'Integração de novo colaborador', [6, 0], [6], 'Pendente', 0, 3, [], {}],
    [41, 'Admissão · Fernanda', [6], [-5], 'Concluída', 5, 3, [], {}],
    [42, 'Fechar folha de ponto de novembro', [6], [-1], 'Em andamento', 3, 2, [], {}],
    [42, 'Avaliação de experiência · Lucas', [6], [2], 'Pendente', 0, 4, [], {}],
    [51, 'Renovar contrato do fornecedor de limpeza', [3], [-4], 'Pendente', 6, 2, [], { valoradm: 1450 }],
    [51, 'Conferir notas fiscais do mês', [3], [1], 'Pendente', 2, 3, [], {}],
    [51, 'Pagar boletos da semana', [3], [0], 'Pendente', 0, 1, ['semanal'], {}],
    [52, 'Atualizar planilha de comissões', [3], [2], 'Em andamento', 5, 3, [], {}],
    [52, 'Reunião de resultados de novembro', [0], [0, 15], 'Em andamento', 0, 3, [], {}],
    [52, 'Fechamento de caixa de novembro', [3], [-2], 'Concluída', 2, 3, [], {}],
  ];
  let seq = 1;
  const tarefas = T.map(r => {
    const [l, t, resp, pz, s, parado, pri, tags, campos] = r;
    const at = agoraMs - parado * DIA - 3600e3;
    const criada = at - 2 * DIA;
    return { id: seq++, l, t, desc: '', s, resp, obs: [...resp], ini: '', prazo: dRel(pz[0], pz[1]), pri, tags, campos, pai: null, chk: [], dep: [], rec: null, arq: false, criada, atual: at, stDesde: at, coments: [], hist: [{ h: criada, a: 0, txt: 'criou esta tarefa' }], fechada: s === 'Concluída' ? at : null, res: '' };
  });
  const tk = n => tarefas.find(t => t.t.startsWith(n));
  // detalhes para a demonstração
  const vis = tk('Visita técnica · Residencial');
  vis.desc = 'Levar a planilha de medidas e o catálogo novo. Portaria pede documento com foto.';
  vis.chk = [{ id: 1, n: 'Antes de sair', itens: [{ t: 'Confirmar horário com o síndico', ok: true, r: 2 }, { t: 'Separar catálogo', ok: false, r: 2 }, { t: 'Imprimir orçamento base', ok: false, r: null }] }];
  vis.ini = dRel(2, 8); vis.prazo = dRel(2, 10);
  const pr = tk('Enviar proposta · Clínica');
  pr.desc = 'Proposta de manutenção mensal. Cliente pediu desconto para contrato anual.';
  pr.coments = [{ id: 1, a: 1, txt: '@Carla Mendes pode revisar o valor do contrato anual?', h: agoraMs - 5 * 3600e3 }, { id: 2, a: 0, txt: 'Pode dar 8% no anual. Manda hoje ainda.', h: agoraMs - 4 * 3600e3 }];
  const subs = [['Montar planilha de custos', 'Concluída', [1]], ['Revisar valores com a gerente', 'Em revisão', [0]], ['Enviar por e-mail e WhatsApp', 'Pendente', [1]]];
  subs.forEach(([n, s, r]) => tarefas.push({ ...structuredClone(pr), id: seq++, t: n, s, resp: r, obs: r, pai: pr.id, coments: [], chk: [], desc: '', tags: [], hist: [{ h: pr.criada, a: 1, txt: 'criou esta subtarefa' }] }));
  const folha = tk('Fechar folha');
  folha.dep = [tk('Admissão').id];
  const nf = tk('Conferir notas');
  tk('Pagar boletos').dep = [nf.id];
  tk('Relatório semanal').rec = { freq: 'semana', n: 1 };
  tk('Pagar boletos').rec = { freq: 'semana', n: 1 };
  tarefas.forEach(t => { if (t.s !== 'Pendente') t.hist.push({ h: t.stDesde, a: t.resp[0] ?? 0, txt: `mudou o status de <b>Pendente</b> para <b>${t.s}</b>` }); });

  const s0 = semanaIni();
  const dsem = i => isoD(new Date(s0.getTime() + i * DIA));
  const compromissos = [[0, 9, 'Reunião rápida da equipe', 0], [0, 14, 'Visita · Cond. Jardins', 2], [1, 10, 'Entrevista auxiliar adm.', 6], [1, 15, 'Orçamento · Clínica Bem Viver', 1], [2, 8, 'Visita técnica · Residencial Aurora', 2], [2, 11, 'Revisão da campanha de verão', 4], [2, 16, 'Ligação · Escola Pequeno Saber', 5], [3, 9, 'Reunião de vendas semanal', 0], [3, 14, 'Integração de novo colaborador', 6], [3, 16, 'Fornecedor de limpeza', 3], [4, 10, 'Fechamento do mês', 3], [4, 11, 'Resultados de marketing', 4], [4, 15, 'Visita · Sr. Antônio', 2], [7, 9, 'Reunião rápida da equipe', 0], [8, 14, 'Visita · Cond. Primavera', 2], [9, 10, 'Treinamento de vendas', 0]]
    .map((e, i) => ({ id: i + 1, data: dsem(e[0]), h: e[1], t: e[2], r: e[3] }));

  const integ = [
    { id: 1, n: 'Nextdoor', c: '#16a06b', leads: 38, on: true, tipo: 'Webhook' },
    { id: 2, n: 'Koala', c: '#4aa3ff', leads: 29, on: true, tipo: 'API' },
    { id: 3, n: 'Instagram', c: '#e85d9c', leads: 44, on: true, tipo: 'API' },
    { id: 4, n: 'Google', c: '#e8a33a', leads: 31, on: true, tipo: 'API (Perfil da Empresa)' },
    { id: 5, n: 'Site', c: '#7b68ee', leads: 17, on: true, tipo: 'Formulário' },
    { id: 6, n: 'Indicação', c: '#8e6bd8', leads: 22, on: false, tipo: 'Importação de planilha' },
  ];

  const autos = [
    { id: 1, on: true, nome: 'Avisar quando o prazo vencer', local: '', gat: { t: 'prazo' }, conds: [], acoes: [{ t: 'avisar', quem: 'resp' }, { t: 'avisar', quem: 'pessoas', p: [0] }] },
    { id: 2, on: true, nome: 'Cobrar tarefas paradas', local: '', gat: { t: 'cada', freq: 'dia', hora: 8 }, conds: [{ t: 'tempo_status', n: 3 }, { t: 'grupo', v: ['nao', 'ativo'] }], acoes: [{ t: 'etiqueta', modo: 'add', e: 'cobrar' }, { t: 'comentario', txt: '@{Responsável} esta tarefa está parada há {DiasNoStatus} dias. Pode atualizar?' }] },
    { id: 3, on: true, nome: 'Distribuir leads em rodízio', local: '', gat: { t: 'lead' }, conds: [], acoes: [{ t: 'criar_tarefa', nome: 'Retornar lead do {Canal} · {Lead}', l: 11, modo: 'rodizio', p: [1, 5], prazo: 1, tags: ['lead'] }] },
    { id: 4, on: true, nome: 'Registrar resultado da visita', local: 'e3', gat: { t: 'status', de: '', para: 'g:feito' }, conds: [], acoes: [{ t: 'registro' }] },
    { id: 5, on: true, nome: 'Avisar o RH de tarefa nova', local: 'e4', gat: { t: 'criada' }, conds: [], acoes: [{ t: 'avisar', quem: 'pessoas', p: [6] }] },
    { id: 6, on: true, nome: 'Revisão chama a gerente', local: '', gat: { t: 'status', de: '', para: 'Em revisão' }, conds: [], acoes: [{ t: 'responsaveis', modo: 'add', p: [0] }, { t: 'comentario', txt: '@Carla Mendes "{Tarefa}" está pronta para revisão.' }] },
    { id: 7, on: true, nome: 'Subtarefas prontas vão para revisão', local: '', gat: { t: 'subtarefas' }, conds: [], acoes: [{ t: 'status', s: 'Em revisão' }] },
    { id: 8, on: false, nome: 'Segunda: tarefas da semana', local: '', gat: { t: 'cada', freq: 'semana', dia: 1, hora: 8 }, conds: [], acoes: [{ t: 'criar_tarefa', nome: 'Conferir agenda da semana', l: 31, modo: 'set', p: [2], prazo: 0, tags: ['semanal'] }, { t: 'resumo' }] },
  ];

  const paineis = [{ id: 1, n: 'Visão da gerente', cards: [
    { id: 1, tipo: 'calculo', w: 3, cfg: { titulo: 'Vendas fechadas', campo: 'valor', grupo: 'feito', e: 1, meta: 100000 } },
    { id: 2, tipo: 'leads_total', w: 3, cfg: { titulo: 'Leads no mês' } },
    { id: 3, tipo: 'contagem', w: 3, cfg: { titulo: 'Tarefas abertas', filtro: 'abertas' } },
    { id: 4, tipo: 'contagem', w: 3, cfg: { titulo: 'Atrasadas', filtro: 'atrasadas' } },
    { id: 5, tipo: 'leads_canal', w: 7, cfg: { titulo: 'Leads por canal' } },
    { id: 6, tipo: 'concluidas_dia', w: 5, cfg: { titulo: 'Concluídas por dia' } },
    { id: 7, tipo: 'por_responsavel', w: 5, cfg: { titulo: 'Tarefas por pessoa' } },
    { id: 8, tipo: 'atencao', w: 7, cfg: { titulo: 'Precisa de atenção' } },
    { id: 9, tipo: 'agenda', w: 6, cfg: { titulo: 'Agenda da semana' } },
    { id: 10, tipo: 'pizza_status', w: 3, cfg: { titulo: 'Por status' } },
    { id: 11, tipo: 'prioridades', w: 3, cfg: { titulo: 'Por prioridade' } },
  ] }];

  const forms = [{ id: 1, n: 'Pedido de orçamento', desc: 'Conte o que você precisa e retornamos em até 1 dia útil.', l: 11, pub: false, resp: 0, atrib: [1], campos: [
    { id: 1, rot: 'Seu nome', map: 'nome', obrig: true }, { id: 2, rot: 'Telefone / WhatsApp', map: 'desc', obrig: true }, { id: 3, rot: 'O que você precisa?', map: 'desc', obrig: false, longo: true }, { id: 4, rot: 'Para quando?', map: 'prazo', obrig: false },
  ] }];

  const etiquetas = { 'cliente novo': '#16a06b', urgente: '#e5484d', cobrar: '#e8a33a', lead: '#4aa3ff', semanal: '#8e6bd8' };
  return { v: 3, seq: seq + 10, pessoas, espacos, listas, tarefas, compromissos, integ, autos, paineis, forms, etiquetas, inbox: [], lembretes: [], log: [], fired: {}, vez: {}, off: OFF, csq: 100 };
}
