// ===== catálogo (mesma lógica do ClickUp: Acionar → Condição → Ação) =====
const GAT = {
  criada: ['Tarefa ou subtarefa criada', 'Criar e concluir'], status: ['Status alterado', 'Popular'], prioridade: ['Prioridade alterada', 'Gerenciamento de tarefas'],
  responsavel: ['Responsável adicionado', 'Gerenciamento de tarefas'], etiqueta: ['Etiqueta adicionada', 'Gerenciamento de tarefas'], campo: ['Campo personalizado alterado', 'Popular'],
  movida: ['Tarefa movida para cá', 'Adicionar ou mover'], comentario: ['Comentário adicionado', 'Comunicação'], subtarefas: ['Todas as subtarefas resolvidas', 'Criar e concluir'],
  checklists: ['Todas as checklists resolvidas', 'Criar e concluir'], prazo: ['Chegada da data final', 'Datas e horário'], inicio: ['Chegada da data de início', 'Datas e horário'],
  cada: ['A cada… (agendado)', 'Popular'], lead: ['Novo lead chegou', 'Integrações'], form: ['Formulário enviado', 'Integrações'], webhook: ['Webhook recebido', 'Integrações'],
};
const COND = { status: 'Status é', grupo: 'Grupo de status é', prioridade: 'Prioridade é', responsavel: 'Responsável inclui', sem_resp: 'Não tem responsável', etiqueta: 'Tem a etiqueta', nome: 'Nome da tarefa contém', tempo_status: 'Tempo no status (dias) ≥', atrasada: 'Está atrasada' };
const ACOES = {
  status: 'Atualizar status', prioridade: 'Atualizar prioridade', responsaveis: 'Atualizar responsáveis', etiqueta: 'Atualizar etiquetas', prazo: 'Atualizar data final',
  comentario: 'Adicionar comentário', avisar: 'Enviar aviso (caixa de entrada)', criar_tarefa: 'Criar tarefa', criar_subtarefa: 'Criar subtarefa', checklist: 'Adicionar checklist',
  mover: 'Mover para lista', arquivar: 'Arquivar tarefa', email: 'Enviar e-mail', webhook: 'Webhook de chamada', resumo: 'Enviar resumo à gerente', registro: 'Pedir registro do resultado',
};
const VARS = ['{Tarefa}', '{Responsável}', '{Prazo}', '{Status}', '{Prioridade}', '{Lista}', '{DiasNoStatus}', '{Lead}', '{Canal}', '{Hoje}'];
const todosStatus = () => [...new Set(S.espacos.flatMap(e => e.status.map(s => s.n)))];
const todosCampos = () => S.espacos.flatMap(e => e.campos.map(c => ({ ...c, e: e.n })));
const nomeLocal = loc => !loc ? 'todos os espaços' : loc[0] === 'e' ? `o espaço ${E(+loc.slice(1))?.n}` : `a lista ${L(+loc.slice(1))?.n}`;
const pessoasTxt = ps => (ps || []).map(nome1).join(', ') || 'ninguém';
const alvoStatus = v => !v ? 'qualquer status' : v.startsWith('g:') ? `um status "${GRUPOS[v.slice(2)]}"` : `"${v}"`;

function descGat(g) {
  switch (g.t) {
    case 'status': return `o status muda${g.de ? ' de ' + alvoStatus(g.de) : ''} para ${alvoStatus(g.para)}`;
    case 'prioridade': return `a prioridade muda${g.para ? ' para ' + PRI[g.para].n : ''}`;
    case 'responsavel': return `alguém é atribuído${g.p != null && g.p !== '' ? ' (' + nome1(+g.p) + ')' : ''}`;
    case 'etiqueta': return `a etiqueta ${g.e ? '"' + g.e + '"' : ''} é adicionada`;
    case 'movida': return `a tarefa é movida para ${g.l ? L(+g.l)?.n : 'cá'}`;
    case 'campo': return `o campo ${todosCampos().find(c => c.id === g.campo)?.n || 'personalizado'} muda`;
    case 'cada': return g.freq === 'semana' ? `toda ${DSEM[g.dia ?? 1]} às ${g.hora ?? 8}h` : `todo dia às ${g.hora ?? 8}h`;
    case 'form': return `o formulário "${S.forms.find(f => f.id === +g.form)?.n || 'qualquer'}" é enviado`;
    default: return GAT[g.t][0].toLowerCase();
  }
}
function descCond(c) {
  switch (c.t) {
    case 'status': return `status é "${c.v}"`; case 'grupo': return `status está em ${[].concat(c.v).map(g => GRUPOS[g]).join(' ou ')}`;
    case 'prioridade': return `prioridade é ${PRI[c.v]?.n}`; case 'responsavel': return `responsável inclui ${nome1(+c.p)}`;
    case 'sem_resp': return 'não tem responsável'; case 'etiqueta': return `tem a etiqueta "${c.e}"`; case 'nome': return `nome contém "${c.txt}"`;
    case 'tempo_status': return `está há ${c.n} dias ou mais no mesmo status`; case 'atrasada': return 'está atrasada';
  }
}
function descAcao(a) {
  switch (a.t) {
    case 'status': return `mudar o status para "${a.s}"`; case 'prioridade': return `definir a prioridade como ${PRI[a.p]?.n}`;
    case 'responsaveis': return { add: 'adicionar', set: 'trocar os responsáveis por', remover: 'remover', rodizio: 'atribuir em rodízio entre', aleatorio: 'atribuir aleatoriamente entre' }[a.modo] + ' ' + pessoasTxt(a.p);
    case 'etiqueta': return `${a.modo === 'rem' ? 'remover' : 'adicionar'} a etiqueta "${a.e}"`; case 'prazo': return `definir a data final para ${a.n == 0 ? 'hoje' : a.n == 1 ? 'amanhã' : `daqui a ${a.n} dias`}`;
    case 'comentario': return `comentar "${(a.txt || '').slice(0, 40)}${(a.txt || '').length > 40 ? '…' : ''}"`;
    case 'avisar': return `avisar ${a.quem === 'resp' ? 'os responsáveis' : a.quem === 'obs' ? 'os observadores' : pessoasTxt(a.p)}`;
    case 'criar_tarefa': return `criar a tarefa "${a.nome}" em ${L(+a.l)?.n}`; case 'criar_subtarefa': return `criar a subtarefa "${a.nome}"`;
    case 'checklist': return `adicionar a checklist "${a.nome}"`; case 'mover': return `mover para ${L(+a.l)?.n}`; case 'arquivar': return 'arquivar a tarefa';
    case 'email': return `enviar e-mail para ${a.para || '…'}`; case 'webhook': return `chamar ${a.url || 'o webhook'}`; case 'resumo': return 'enviar um resumo à gerente';
    case 'registro': return 'pedir o registro do resultado antes de concluir';
  }
}
const frase = a => `Quando ${descGat(a.gat)}${a.local ? ' em ' + nomeLocal(a.local) : ''}${a.conds.length ? ', e se ' + a.conds.map(descCond).join(' e ') : ''}, então ${a.acoes.map(descAcao).join(', ') || '…'}.`;
const nomeAuto = a => { const x = descAcao(a.acoes[0] || { t: 'avisar', quem: 'resp' }); return (x[0].toUpperCase() + x.slice(1)).split(' ').slice(0, 5).join(' ') + ' · ' + GAT[a.gat.t][0].split(' (')[0].toLowerCase(); };

// ===== motor =====
function localOk(a, t) { if (!a.local || !t) return true; const id = +a.local.slice(1); return a.local[0] === 'e' ? L(t.l)?.e === id : t.l === id; }
function condOk(c, t) {
  if (!t) return true;
  switch (c.t) {
    case 'status': return t.s === c.v; case 'grupo': return [].concat(c.v).includes(grupo(t)); case 'prioridade': return t.pri === +c.v;
    case 'responsavel': return t.resp.includes(+c.p); case 'sem_resp': return !t.resp.length; case 'etiqueta': return t.tags.includes(c.e);
    case 'nome': return t.t.toLowerCase().includes((c.txt || '').toLowerCase()); case 'tempo_status': return diasStatus(t) >= +c.n; case 'atrasada': return atrasada(t);
  }
  return true;
}
function gatOk(g, ev) {
  const t = T(ev.tid);
  switch (g.t) {
    case 'status': { const casa = (v, s) => !v || (v.startsWith('g:') ? espDe(t).status.find(x => x.n === s)?.g === v.slice(2) : v === s); return casa(g.de, ev.de) && casa(g.para, ev.para); }
    case 'prioridade': return !g.para || +g.para === ev.para; case 'responsavel': return g.p === '' || g.p == null || +g.p === ev.p;
    case 'etiqueta': return !g.e || g.e === ev.e; case 'movida': return !g.l || +g.l === ev.l; case 'form': return !g.form || +g.form === ev.form;
    case 'campo': return !g.campo || g.campo === ev.campo;
  }
  return true;
}
function vars(txt, t, ctx = {}) {
  return (txt || '').replace(/\{(\w+)\}/g, (m, k) => ({
    Tarefa: t?.t, Responsável: t?.resp.length ? P(t.resp[0]).n : 'equipe', Prazo: t?.prazo ? fmtData(t.prazo) : 'sem prazo', Status: t?.s, Prioridade: PRI[t?.pri]?.n || 'nenhuma',
    Lista: t ? L(t.l).n : '', DiasNoStatus: t ? diasStatus(t) : '', Lead: ctx.lead || '', Canal: ctx.canal || '', Hoje: fmtData(hoje()),
  }[k] ?? m));
}
function escolher(a) { const ps = (a.p || []).filter(p => S.pessoas.some(x => x.id === p)); if (!ps.length) return []; if (a.modo === 'aleatorio') return [ps[Math.floor(Math.random() * ps.length)]]; if (a.modo === 'rodizio') { const k = 'a' + JSON.stringify(ps); const i = (S.vez[k] || 0) % ps.length; S.vez[k] = i + 1; return [ps[i]]; } return ps; }

function executar(a, t, ctx = {}) {
  const t0 = performance.now();
  const antes = ATOR, profAntes = CUR_PROF; ATOR = 'robo'; CUR_PROF = (ctx.prof || 0) + 1;
  const feitos = [];
  try {
    for (const x of a.acoes) {
      const precisa = !['criar_tarefa', 'resumo', 'email', 'webhook', 'avisar'].includes(x.t) || (x.t === 'avisar' && x.quem !== 'pessoas');
      if (precisa && !t) continue;
      switch (x.t) {
        case 'status': if (espDe(t).status.some(s => s.n === x.s)) { setStatus(t, x.s, ctx); feitos.push(`Status → ${x.s}`); } break;
        case 'prioridade': setPri(t, +x.p); feitos.push(`Prioridade → ${PRI[x.p].n}`); break;
        case 'responsaveis': { const ps = escolher(x); if (x.modo === 'remover') ps.forEach(p => remResp(t, p)); else { if (x.modo === 'set') t.resp.filter(p => !ps.includes(p)).forEach(p => remResp(t, p)); ps.forEach(p => addResp(t, p)); } feitos.push(`Responsáveis: ${x.modo === 'remover' ? '−' : '+'}${pessoasTxt(ps)}`); break; }
        case 'etiqueta': x.modo === 'rem' ? remTag(t, x.e) : addTag(t, x.e); feitos.push(`Etiqueta ${x.modo === 'rem' ? '−' : '+'}${x.e}`); break;
        case 'prazo': setPrazo(t, dRel(+x.n || 0)); feitos.push(`Data final → ${fmtData(t.prazo)}`); break;
        case 'comentario': comentar(t, vars(x.txt, t, ctx), 'robo'); feitos.push('Comentário adicionado'); break;
        case 'avisar': { const para = x.quem === 'resp' ? t.resp : x.quem === 'obs' ? t.obs : x.p; const msg = t ? `⚡ ${a.nome}: "${t.t}"${atrasada(t) ? ` (venceu ${fmtData(t.prazo).toLowerCase()})` : ''}` : `⚡ ${a.nome}`; notificar(para, msg, t?.id, 'aviso'); feitos.push(`Aviso para ${pessoasTxt(para)}`); break; }
        case 'criar_tarefa': { const resp = escolher(x); const n = createFrom(x, t, ctx, resp); feitos.push(`Criou "${n.t}" para ${pessoasTxt(resp)}`); break; }
        case 'criar_subtarefa': { const n = criarTarefa({ t: vars(x.nome, t, ctx), l: t.l, pai: t.id, resp: [...t.resp] }); feitos.push(`Criou a subtarefa "${n.t}"`); break; }
        case 'checklist': t.chk.push({ id: ++S.csq, n: x.nome || 'Checklist', itens: (x.itens || '').split(',').map(s => s.trim()).filter(Boolean).map(s => ({ t: s, ok: false, r: null })) }); hist(t, `adicionou a checklist <b>${esc(x.nome)}</b>`); feitos.push(`Checklist "${x.nome}"`); break;
        case 'mover': if (L(+x.l)) { mover(t, +x.l); feitos.push(`Movida para ${L(+x.l).n}`); } break;
        case 'arquivar': t.arq = true; hist(t, 'arquivou a tarefa'); feitos.push('Arquivada'); break;
        case 'email': feitos.push(`E-mail para ${x.para || '—'}: "${vars(x.assunto || 'Atualização: {Tarefa}', t, ctx)}" (simulado)`); break;
        case 'webhook': feitos.push(`POST ${x.url || 'https://exemplo.com/webhook'} → 200 OK (simulado) · ${JSON.stringify({ evento: a.gat.t, tarefa: t?.t, status: t?.s }).slice(0, 80)}`); break;
        case 'resumo': { const ab = raiz().filter(aberta); notificar(0, `📊 Resumo: ${ab.filter(atrasada).length} atrasadas, ${ab.filter(parada).length} paradas, ${ab.length} abertas, ${raiz().filter(x => x.fechada && x.fechada > agoraMs() - 7 * DIA).length} concluídas na semana`, null, 'aviso'); feitos.push('Resumo enviado à gerente'); break; }
        case 'registro': break;
      }
    }
  } finally { ATOR = antes; CUR_PROF = profAntes; }
  if (feitos.length) {
    a.runs = (a.runs || 0) + 1; a.ult = agoraMs();
    S.log.unshift({ id: ++S.csq, h: agoraMs(), aid: a.id, nome: a.nome, tid: t?.id ?? null, tnome: t?.t || ctx.lead && `${ctx.canal} · ${ctx.lead}` || '—', acoes: feitos, ms: Math.max(1, Math.round(performance.now() - t0)), ok: true });
    if (S.log.length > 300) S.log.length = 300;
  }
  return feitos.length;
}
function createFrom(x, t, ctx, resp) {
  const n = criarTarefa({ t: vars(x.nome, t, ctx), l: +x.l, resp, prazo: x.prazo === '' || x.prazo == null ? '' : dRel(+x.prazo), tags: x.tags || [], origem: ctx.canal ? 'lead ' + ctx.canal : 'automação', campos: ctx.canal ? { canal: ctx.canal } : {} });
  if (ctx.lead) n.desc = `Lead recebido pelo ${ctx.canal} em ${fmtData(hoje())}, ${horaAgora()}.`;
  return n;
}
let AGIU = 0;
function processarEventos() {
  let voltas = 0;
  while (FILA.length && voltas++ < 200) {
    const ev = FILA.shift(); if (ev.prof > 3) continue;
    const t = ev.tid ? T(ev.tid) : null;
    for (const a of S.autos) {
      if (!a.on || a.gat.t !== ev.tipo) continue;
      if (t && !localOk(a, t)) continue;
      if (!gatOk(a.gat, ev)) continue;
      if (!a.conds.every(c => condOk(c, t))) continue;
      AGIU += executar(a, t, ev);
    }
  }
  FILA = [];
}
// regras de tempo: roda sozinha a cada 15 s e ao avançar o dia
function verificar() {
  let n = 0; const ag = agora();
  const exec = (a, t, k, ctx) => { if (S.fired[k]) return; S.fired[k] = 1; n += executar(a, t, ctx || {}); processarEventos(); };
  for (const a of S.autos.filter(a => a.on)) {
    const alvo = raiz().filter(t => localOk(a, t) && a.conds.every(c => condOk(c, t)));
    if (a.gat.t === 'prazo') alvo.filter(t => aberta(t) && t.prazo && (temHora(t.prazo) ? parse(t.prazo) <= ag : t.prazo <= hoje())).forEach(t => exec(a, t, `p:${t.id}:${t.prazo}:${a.id}`));
    if (a.gat.t === 'inicio') alvo.filter(t => aberta(t) && t.ini && (temHora(t.ini) ? parse(t.ini) <= ag : t.ini <= hoje())).forEach(t => exec(a, t, `i:${t.id}:${t.ini}:${a.id}`));
    if (a.gat.t === 'cada') {
      const h = +(a.gat.hora ?? 8); if (ag.getHours() < h) continue;
      if (a.gat.freq === 'semana' && ag.getDay() !== +(a.gat.dia ?? 1)) continue;
      const k = `c:${a.id}:${hoje()}`;
      if (a.conds.length) { if (S.fired[k]) continue; S.fired[k] = 1; alvo.forEach(t => { n += executar(a, t, {}); }); processarEventos(); }
      else exec(a, null, k);
    }
  }
  // lembretes e itens adiados
  S.lembretes.filter(l => !l.feito && l.quando <= ag.getTime()).forEach(l => { l.feito = true; ATOR = 'robo'; notificar(l.para, `⏰ Lembrete: ${l.txt}`, l.tid, 'lembrete'); ATOR = null; n++; });
  S.inbox.filter(i => i.ate && i.ate <= ag.getTime()).forEach(i => { i.ate = null; i.lido = false; n++; });
  if (n) salvar();
  return n;
}

// ===== tela de automações =====
let ABA_AUTO = 'lista', FILTRO_LOG = '';
function telaAutomacoes() {
  const total = S.log.filter(l => l.h > agoraMs() - 30 * DIA).length;
  const abas = [['lista', `Automações (${S.autos.length})`], ['modelos', 'Modelos'], ['atividade', 'Atividade'], ['uso', 'Uso']];
  let h = `<div class="toolbar"><div class="seg">${abas.map(([k, n]) => `<button class="${ABA_AUTO === k ? 'on' : ''}" onclick="ABA_AUTO='${k}';render()">${n}</button>`).join('')}</div><span class="live">rodando sozinhas</span><span class="sp"></span>
  <button class="btn gh" onclick="avancarDia()">⏩ Avançar 1 dia</button><button class="btn" onclick="abrirConstrutor()">+ Nova automação</button></div>`;
  if (ABA_AUTO === 'lista') {
    h += `<div class="w">${S.autos.map(a => `<div class="auto" style="${a.on ? '' : 'opacity:.55'}">
      <div class="f1"><div style="font-weight:600;margin-bottom:6px">${esc(a.nome)} <span class="mu" style="font-weight:400;font-size:12px">· ${a.local ? esc(nomeLocal(a.local)) : 'todos os espaços'} · ${a.runs ? `executada ${a.runs}× · última ${quando(a.ult)}` : 'ainda não executou'}</span></div>
      <div class="flow"><div class="nd"><b>Quando</b>${esc(descGat(a.gat))}</div>${a.conds.map(c => `<span class="arr">→</span><div class="nd se"><b>Se</b>${esc(descCond(c))}</div>`).join('')}${a.acoes.map(x => `<span class="arr">→</span><div class="nd fa"><b>Então</b>${esc(descAcao(x))}</div>`).join('')}</div></div>
      <button class="btn gh sm" onclick="abrirConstrutor(${a.id})">Editar</button><button class="btn gh sm" title="Duplicar" onclick="duplicarAuto(${a.id})">⧉</button><button class="btn gh sm" title="Ver atividade" onclick="ABA_AUTO='atividade';FILTRO_LOG='${a.id}';render()">☰</button>
      <button class="sw ${a.on ? 'on' : ''}" onclick="ligarAuto(${a.id})" title="Ligar/desligar"></button><button class="btn gh sm" title="Excluir" onclick="excluirAuto(${a.id})">🗑</button></div>`).join('') || '<div class="empty">Nenhuma automação.</div>'}</div>
      <p class="mu" style="margin-top:10px;font-size:12.5px">Elas agem sozinhas quando alguém cria, move, comenta ou conclui tarefas, quando chega lead (a cada ~45 s chega um de exemplo), quando o prazo vence e nos horários agendados. Use "Avançar 1 dia" para ver o tempo passar.</p>`;
  } else if (ABA_AUTO === 'modelos') {
    h += `<div class="grid">${MODELOS.map((m, i) => `<div class="w c4" style="cursor:pointer" onclick="abrirConstrutor(null,${i})"><div style="font-weight:600;margin-bottom:6px">${esc(m.nome)}</div><div class="mu" style="font-size:12.5px">${esc(frase(m))}</div></div>`).join('')}</div>`;
  } else if (ABA_AUTO === 'atividade') {
    const L2 = S.log.filter(l => !FILTRO_LOG || l.aid === +FILTRO_LOG).slice(0, 80);
    h += `<div class="toolbar"><select onchange="FILTRO_LOG=this.value;render()"><option value="">Todas as automações</option>${S.autos.map(a => `<option value="${a.id}" ${FILTRO_LOG == a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select><span class="mu">${L2.length} execuções</span><span class="sp"></span><button class="btn gh" onclick="exportarLog()">Exportar CSV</button></div>
    <div class="w" style="padding:0">${L2.map(l => `<details style="border-bottom:1px solid var(--gr);padding:10px 14px"><summary style="cursor:pointer;display:flex;gap:12px;align-items:center;list-style:none"><span class="mu" style="width:96px;flex:none">${quando(l.h)}</span><b class="f1 ell">${esc(l.nome)}</b><span class="f1 ell mu">${esc(l.tnome)}</span><span class="st" style="background:var(--ok)">Sucesso</span></summary>
    <div style="padding:8px 0 0 108px;font-size:12.5px"><div class="mu">A automação executou ${l.acoes.length} ação${l.acoes.length > 1 ? 'ões' : ''} em ${l.ms} ms${l.tid ? ` · <a href="#" onclick="abrirTarefa(${l.tid});return false">abrir tarefa</a>` : ''}</div>${l.acoes.map(x => `<div>✓ ${esc(x)}</div>`).join('')}${l.tid ? `<button class="btn gh sm" style="margin-top:6px" onclick="tentarDeNovo(${l.id})">Tentar novamente</button>` : ''}</div></details>`).join('') || '<div class="empty">Nada ainda.</div>'}</div>`;
  } else {
    const por = S.autos.map(a => [a.nome, S.log.filter(l => l.aid === a.id).length]);
    h += `<div class="grid"><div class="w c4 kpi"><h3>Execuções nos últimos 30 dias</h3><div class="v">${total}</div><div class="s">sem limite mensal</div></div><div class="w c4 kpi"><h3>Automações ativas</h3><div class="v">${S.autos.filter(a => a.on).length}</div><div class="s">sem limite de regras</div></div><div class="w c4 kpi"><h3>Ações executadas</h3><div class="v">${S.log.reduce((s, l) => s + l.acoes.length, 0)}</div><div class="s">tudo registrado na Atividade</div></div>
    <div class="w c12"><h3>Por automação</h3>${por.map(([n, c]) => `<div class="row"><span class="f1">${esc(n)}</span><b>${c}</b></div>`).join('')}</div></div>`;
  }
  return h;
}
function ligarAuto(id) { mudar(null, () => { const a = S.autos.find(x => x.id === id); a.on = !a.on; if (a.on) setTimeout(() => { const n = verificar(); if (n) { render(); toast(`A automação agiu ${n} vez${n > 1 ? 'es' : ''}`); } }, 50); }); }
async function excluirAuto(id) { if (await confirmar('Excluir esta automação?', 'Excluir')) mudar('Automação excluída', () => { S.autos = S.autos.filter(a => a.id !== id); }); }
function duplicarAuto(id) { mudar('Automação duplicada (desligada)', () => { const a = structuredClone(S.autos.find(x => x.id === id)); a.id = ++S.csq; a.nome += ' (cópia)'; a.on = false; a.runs = 0; a.ult = null; S.autos.push(a); }); }
function tentarDeNovo(lid) { const l = S.log.find(x => x.id === lid); const a = S.autos.find(x => x.id === l.aid); const t = T(l.tid); if (!a || !t) return; mudar('Executada de novo', () => { executar(a, t, {}); }); }
function exportarLog() {
  const linhas = [['quando', 'automacao', 'tarefa', 'acoes', 'status']].concat(S.log.map(l => [new Date(l.h).toLocaleString('pt-BR'), l.nome, l.tnome, l.acoes.join(' | '), 'Sucesso']));
  const csv = linhas.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'atividade-automacoes.csv'; a.click();
}
function avancarDia() {
  OFF++; S.off = OFF;
  const n = verificar(); salvar(); render();
  toast(`Agora é ${DSEM[agora().getDay()]}, ${pad(agora().getDate())}/${pad(agora().getMonth() + 1)}. ${n ? `As automações agiram ${n} vez${n > 1 ? 'es' : ''}.` : 'Nenhuma automação precisou agir.'}`, { ms: 6000 });
}

// ===== construtor =====
const MODELOS = [
  { nome: 'Atribuir novas tarefas automaticamente', local: '', gat: { t: 'criada' }, conds: [{ t: 'sem_resp' }], acoes: [{ t: 'responsaveis', modo: 'rodizio', p: [1, 5] }] },
  { nome: 'Data final chegou: marcar como urgente', local: '', gat: { t: 'prazo' }, conds: [], acoes: [{ t: 'prioridade', p: 1 }, { t: 'avisar', quem: 'resp' }] },
  { nome: 'Concluiu: comentar e avisar a gerente', local: '', gat: { t: 'status', de: '', para: 'g:feito' }, conds: [], acoes: [{ t: 'comentario', txt: 'Concluída por {Responsável} em {Hoje}. ✅' }, { t: 'avisar', quem: 'pessoas', p: [0] }] },
  { nome: 'Etiqueta urgente vira prioridade urgente', local: '', gat: { t: 'etiqueta', e: 'urgente' }, conds: [], acoes: [{ t: 'prioridade', p: 1 }, { t: 'prazo', n: 0 }, { t: 'avisar', quem: 'resp' }] },
  { nome: 'Lead novo vira tarefa em rodízio', local: '', gat: { t: 'lead' }, conds: [], acoes: [{ t: 'criar_tarefa', nome: 'Retornar lead do {Canal} · {Lead}', l: 11, modo: 'rodizio', p: [1, 5], prazo: 1, tags: ['lead'] }] },
  { nome: 'Toda segunda: resumo para a gerente', local: '', gat: { t: 'cada', freq: 'semana', dia: 1, hora: 8 }, conds: [], acoes: [{ t: 'resumo' }] },
  { nome: 'Cobrar tarefa parada há 3 dias', local: '', gat: { t: 'cada', freq: 'dia', hora: 8 }, conds: [{ t: 'tempo_status', n: 3 }, { t: 'grupo', v: ['nao', 'ativo'] }], acoes: [{ t: 'etiqueta', modo: 'add', e: 'cobrar' }, { t: 'avisar', quem: 'resp' }] },
  { nome: 'Formulário enviado: prazo amanhã', local: '', gat: { t: 'form', form: '' }, conds: [], acoes: [{ t: 'prazo', n: 1 }, { t: 'prioridade', p: 2 }] },
  { nome: 'Comentou numa pendente: colocar em andamento', local: '', gat: { t: 'comentario' }, conds: [{ t: 'grupo', v: ['nao'] }], acoes: [{ t: 'status', s: 'Em andamento' }] },
  { nome: 'Visita marcada: checklist de saída', local: 'e3', gat: { t: 'criada' }, conds: [{ t: 'nome', txt: 'visita' }], acoes: [{ t: 'checklist', nome: 'Antes de sair', itens: 'Confirmar horário, Separar catálogo, Levar orçamento' }] },
  { nome: 'Concluída em Vendas: avisar sistema externo', local: 'e1', gat: { t: 'status', de: '', para: 'g:feito' }, conds: [], acoes: [{ t: 'webhook', url: 'https://erp.suaempresa.com.br/webhook/venda' }, { t: 'email', para: 'financeiro@suaempresa.com.br', assunto: 'Venda fechada: {Tarefa}' }] },
  { nome: 'Subtarefas prontas: mandar para revisão', local: '', gat: { t: 'subtarefas' }, conds: [], acoes: [{ t: 'status', s: 'Em revisão' }] },
];
let RASC = null;
function abrirConstrutor(id, modelo) {
  RASC = id ? structuredClone(S.autos.find(a => a.id === id)) : modelo != null ? { ...structuredClone(MODELOS[modelo]), id: null, on: true } : { id: null, on: true, nome: '', local: '', gat: { t: 'criada' }, conds: [], acoes: [{ t: 'avisar', quem: 'resp' }] };
  if (!id && modelo == null) RASC.nome = '';
  desenharConstrutor();
}
const optsObj = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${esc(Array.isArray(n) ? n[0] : n)}</option>`).join('');
const optStatus = (v, comQualquer, comGrupo) => (comQualquer ? `<option value="">Qualquer status</option>` : '') + (comGrupo ? Object.entries(GRUPOS).map(([k, n]) => `<option value="g:${k}" ${v === 'g:' + k ? 'selected' : ''}>Grupo: ${n}</option>`).join('') : '') + todosStatus().map(s => `<option ${s === v ? 'selected' : ''}>${esc(s)}</option>`).join('');
const optPessoas = (v, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + S.pessoas.map(p => `<option value="${p.id}" ${String(v) === String(p.id) ? 'selected' : ''}>${esc(p.n)}</option>`).join('');
const optListas = v => S.espacos.map(e => `<optgroup label="${esc(e.n)}">${S.listas.filter(l => l.e === e.id).map(l => `<option value="${l.id}" ${+v === l.id ? 'selected' : ''}>${esc(l.n)}</option>`).join('')}</optgroup>`).join('');
const multiP = (arr, path) => `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${S.pessoas.map(p => `<label class="chip ${(arr || []).includes(p.id) ? 'on' : ''}" style="margin:0;cursor:pointer"><input type="checkbox" style="display:none" ${(arr || []).includes(p.id) ? 'checked' : ''} onchange="togP('${path}',${p.id})">${esc(nome1(p.id))}</label>`).join('')}</div>`;
function setR(path, v) { const ks = path.split('.'); let o = RASC; ks.slice(0, -1).forEach(k => o = o[k]); o[ks.at(-1)] = v; desenharConstrutor(); }
function togP(path, id) { const ks = path.split('.'); let o = RASC; ks.forEach(k => o = o[k] ?? (o[k] = [])); const i = o.indexOf(id); i >= 0 ? o.splice(i, 1) : o.push(id); desenharConstrutor(); }
const sel = (path, opts) => `<select onchange="setR('${path}',this.value)">${opts}</select>`;
const inp = (path, v, ph, tipo = 'text') => `<input type="${tipo}" value="${esc(v ?? '')}" placeholder="${esc(ph || '')}" onchange="setR('${path}',${tipo === 'number' ? '+this.value' : 'this.value'})">`;
function paramsGat(g) {
  switch (g.t) {
    case 'status': return `<label>De</label>${sel('gat.de', optStatus(g.de, 1, 1))}<label>Para</label>${sel('gat.para', optStatus(g.para, 1, 1))}`;
    case 'prioridade': return `<label>Para</label>${sel('gat.para', '<option value="">Qualquer</option>' + [1, 2, 3, 4].map(p => `<option value="${p}" ${+g.para === p ? 'selected' : ''}>${PRI[p].n}</option>`).join(''))}`;
    case 'responsavel': return `<label>Pessoa</label>${sel('gat.p', optPessoas(g.p, 'Qualquer pessoa'))}`;
    case 'etiqueta': return `<label>Etiqueta</label>${sel('gat.e', '<option value="">Qualquer</option>' + Object.keys(S.etiquetas).map(e => `<option ${e === g.e ? 'selected' : ''}>${esc(e)}</option>`).join(''))}`;
    case 'movida': return `<label>Lista</label>${sel('gat.l', '<option value="">Qualquer</option>' + optListas(g.l))}`;
    case 'campo': return `<label>Campo</label>${sel('gat.campo', '<option value="">Qualquer</option>' + todosCampos().map(c => `<option value="${c.id}" ${c.id === g.campo ? 'selected' : ''}>${esc(c.n)} (${esc(c.e)})</option>`).join(''))}`;
    case 'cada': return `<label>Frequência</label>${sel('gat.freq', `<option value="dia" ${g.freq !== 'semana' ? 'selected' : ''}>Todo dia</option><option value="semana" ${g.freq === 'semana' ? 'selected' : ''}>Toda semana</option>`)}${g.freq === 'semana' ? `<label>Dia</label>${sel('gat.dia', [1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${+(g.dia ?? 1) === d ? 'selected' : ''}>${DSEM[d]}</option>`).join(''))}` : ''}<label>Hora</label>${inp('gat.hora', g.hora ?? 8, '', 'number')}<p class="mu" style="font-size:11.5px;margin-top:6px">Com condições, age em cada tarefa que se encaixa. Sem condições, age uma vez.</p>`;
    case 'form': return `<label>Formulário</label>${sel('gat.form', '<option value="">Qualquer</option>' + S.forms.map(f => `<option value="${f.id}" ${+g.form === f.id ? 'selected' : ''}>${esc(f.n)}</option>`).join(''))}`;
    case 'webhook': return `<label>URL de entrada</label><input readonly value="https://central.suaempresa.com.br/hook/${RASC.id || 'nova'}"><p class="mu" style="font-size:11.5px;margin-top:6px">Teste em Integrações › "Enviar webhook de teste".</p>`;
  }
  return '';
}
function paramsCond(c, i) {
  const p = `conds.${i}`;
  switch (c.t) {
    case 'status': return sel(p + '.v', optStatus(c.v));
    case 'grupo': return `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">${Object.entries(GRUPOS).map(([k, n]) => `<label class="chip ${[].concat(c.v || []).includes(k) ? 'on' : ''}" style="margin:0;cursor:pointer"><input type="checkbox" style="display:none" onchange="togG(${i},'${k}')">${n}</label>`).join('')}</div>`;
    case 'prioridade': return sel(p + '.v', [1, 2, 3, 4].map(x => `<option value="${x}" ${+c.v === x ? 'selected' : ''}>${PRI[x].n}</option>`).join(''));
    case 'responsavel': return sel(p + '.p', optPessoas(c.p));
    case 'etiqueta': return inp(p + '.e', c.e, 'nome da etiqueta');
    case 'nome': return inp(p + '.txt', c.txt, 'ex.: visita');
    case 'tempo_status': return inp(p + '.n', c.n ?? 3, '', 'number');
  }
  return '';
}
function togG(i, k) { const c = RASC.conds[i]; c.v = [].concat(c.v || []); const j = c.v.indexOf(k); j >= 0 ? c.v.splice(j, 1) : c.v.push(k); desenharConstrutor(); }
function paramsAcao(a, i) {
  const p = `acoes.${i}`;
  switch (a.t) {
    case 'status': return sel(p + '.s', optStatus(a.s));
    case 'prioridade': return sel(p + '.p', [1, 2, 3, 4].map(x => `<option value="${x}" ${+a.p === x ? 'selected' : ''}>${PRI[x].n}</option>`).join(''));
    case 'responsaveis': return sel(p + '.modo', optsObj({ add: 'Adicionar', set: 'Trocar por', remover: 'Remover', rodizio: 'Uma pessoa, em rodízio', aleatorio: 'Uma pessoa, aleatoriamente' }, a.modo)) + multiP(a.p, p + '.p');
    case 'etiqueta': return sel(p + '.modo', optsObj({ add: 'Adicionar', rem: 'Remover' }, a.modo)) + `<div style="margin-top:6px">${inp(p + '.e', a.e, 'nome da etiqueta')}</div>`;
    case 'prazo': return `<label>Dias a partir de hoje</label>${inp(p + '.n', a.n ?? 1, '', 'number')}`;
    case 'comentario': return `<textarea rows="3" onchange="setR('${p}.txt',this.value)">${esc(a.txt || '')}</textarea><div class="mu" style="font-size:11px">Variáveis: ${VARS.join(' ')} · use @Nome para mencionar</div>`;
    case 'avisar': return sel(p + '.quem', optsObj({ resp: 'Os responsáveis', obs: 'Os observadores', pessoas: 'Pessoas específicas' }, a.quem)) + (a.quem === 'pessoas' ? multiP(a.p, p + '.p') : '');
    case 'criar_tarefa': return `${inp(p + '.nome', a.nome, 'Nome (aceita variáveis)')}<label>Na lista</label>${sel(p + '.l', optListas(a.l))}<label>Responsável</label>${sel(p + '.modo', optsObj({ set: 'Todas as selecionadas', rodizio: 'Rodízio', aleatorio: 'Aleatório' }, a.modo))}${multiP(a.p, p + '.p')}<label>Prazo (dias a partir de hoje)</label>${inp(p + '.prazo', a.prazo ?? 1, '', 'number')}`;
    case 'criar_subtarefa': return inp(p + '.nome', a.nome, 'Nome da subtarefa');
    case 'checklist': return inp(p + '.nome', a.nome, 'Nome da checklist') + `<div style="margin-top:6px">${inp(p + '.itens', a.itens, 'Itens separados por vírgula')}</div>`;
    case 'mover': return sel(p + '.l', optListas(a.l));
    case 'email': return inp(p + '.para', a.para, 'para@empresa.com.br') + `<div style="margin-top:6px">${inp(p + '.assunto', a.assunto, 'Assunto (aceita variáveis)')}</div>`;
    case 'webhook': return inp(p + '.url', a.url, 'https://…');
    case 'registro': return '<p class="mu" style="font-size:11.5px">Ao concluir, abre uma caixa pedindo o resultado. Use com o gatilho "Status alterado para Feito".</p>';
  }
  return '';
}
const PADRAO_ACAO = { status: { s: 'Em andamento' }, prioridade: { p: 1 }, responsaveis: { modo: 'add', p: [0] }, etiqueta: { modo: 'add', e: 'urgente' }, prazo: { n: 1 }, comentario: { txt: '@{Responsável} ' }, avisar: { quem: 'resp' }, criar_tarefa: { nome: 'Nova tarefa', l: 11, modo: 'set', p: [], prazo: 1 }, criar_subtarefa: { nome: 'Nova subtarefa' }, checklist: { nome: 'Checklist', itens: '' }, mover: { l: 11 }, email: { para: '', assunto: 'Atualização: {Tarefa}' }, webhook: { url: 'https://' } };
function desenharConstrutor() {
  const r = RASC;
  const gatSel = Object.entries(Object.entries(GAT).reduce((g, [k, [n, cat]]) => ((g[cat] = g[cat] || []).push([k, n]), g), {})).map(([cat, it]) => `<optgroup label="${cat}">${it.map(([k, n]) => `<option value="${k}" ${r.gat.t === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');
  modal(`<h2>${r.id ? 'Editar automação' : 'Nova automação'}</h2>
  <div class="grid" style="gap:10px"><div class="c6"><label>Nome (se deixar vazio, o sistema dá um nome)</label><input value="${esc(r.nome)}" placeholder="${esc(nomeAuto(r))}" onchange="RASC.nome=this.value"></div>
  <div class="c6"><label>Onde vale</label><select onchange="setR('local',this.value)"><option value="">Todos os espaços</option>${S.espacos.map(e => `<option value="e${e.id}" ${r.local === 'e' + e.id ? 'selected' : ''}>Espaço ${esc(e.n)}</option>${S.listas.filter(l => l.e === e.id).map(l => `<option value="l${l.id}" ${r.local === 'l' + l.id ? 'selected' : ''}>  ↳ Lista ${esc(l.n)}</option>`).join('')}`).join('')}</select></div></div>
  <div class="bld" style="margin-top:14px">
   <div><div class="bcol"><h5>Acionar · quando</h5><div class="bitem"><select onchange="RASC.gat={t:this.value};desenharConstrutor()">${gatSel}</select>${paramsGat(r.gat)}</div>
   <h5 style="margin-top:10px">E se esta condição for verdadeira</h5>${r.conds.map((c, i) => `<div class="bitem"><button class="x" onclick="RASC.conds.splice(${i},1);desenharConstrutor()">✕</button><select onchange="RASC.conds[${i}]={t:this.value};desenharConstrutor()" style="width:calc(100% - 24px)">${optsObj(COND, c.t)}</select><div style="margin-top:6px">${paramsCond(c, i)}</div></div>`).join('')}
   <button class="btn gh sm" onclick="RASC.conds.push({t:'grupo',v:['nao','ativo']});desenharConstrutor()">+ Condição</button></div></div>
   <div class="arr" style="text-align:center;font-size:22px;padding-top:40px">→</div>
   <div class="bcol"><h5>Ação · então</h5>${r.acoes.map((a, i) => `<div class="bitem"><button class="x" onclick="RASC.acoes.splice(${i},1);desenharConstrutor()">✕</button>${i ? `<button class="x" title="Subir" onclick="RASC.acoes.splice(${i - 1},0,RASC.acoes.splice(${i},1)[0]);desenharConstrutor()">↑</button>` : ''}<select onchange="RASC.acoes[${i}]={t:this.value,...(PADRAO_ACAO[this.value]||{})};desenharConstrutor()" style="width:calc(100% - 50px)">${optsObj(ACOES, a.t)}</select><div style="margin-top:6px">${paramsAcao(a, i)}</div></div>`).join('')}
   <button class="btn gh sm" onclick="RASC.acoes.push({t:'avisar',quem:'resp'});desenharConstrutor()">+ Ação</button></div></div>
  <div class="frase">${esc(frase(r))}</div>
  <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" ${r.acoes.length ? '' : 'disabled style="opacity:.5"'} onclick="salvarAuto()">${r.id ? 'Salvar' : 'Criar'}</button></div>`, 'grande');
}
function salvarAuto() {
  const r = RASC; if (!r.acoes.length) return;
  r.nome = (r.nome || '').trim() || nomeAuto(r);
  ['gat'].forEach(k => { if (r.gat.hora != null) r.gat.hora = +r.gat.hora; });
  fecharModal();
  mudar(r.id ? 'Automação salva' : 'Automação criada', () => {
    if (r.id) S.autos[S.autos.findIndex(a => a.id === r.id)] = r; else { r.id = ++S.csq; r.runs = 0; S.autos.push(r); }
  });
  setTimeout(() => { const n = verificar(); if (n) { render(); toast(`A automação já agiu ${n} vez${n > 1 ? 'es' : ''}`); } }, 60);
}
