// ===== estado =====
const CHAVE = 'central-gestao-v3';
let S = (() => { try { const x = JSON.parse(localStorage.getItem(CHAVE)); if (x && x.v === 3) { OFF = x.off || 0; return x; } } catch (e) {} return exemplo(); })();
const salvar = () => { S.off = OFF; try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} };
let eu = +(localStorage.getItem('central-eu') ?? 2);
if (!S.pessoas.some(p => p.id === eu)) eu = 0;

// ===== consultas =====
const P = id => S.pessoas.find(p => p.id === id) || { id, n: 'Removido', c: '#999', f: 'leitura' };
const nome1 = id => P(id).n.split(' ')[0];
const ini = n => n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
const L = id => S.listas.find(l => l.id === id);
const E = id => S.espacos.find(e => e.id === id);
const T = id => S.tarefas.find(t => t.id === id);
const espDe = t => E(L(t.l)?.e) || S.espacos[0];
const stInfo = t => espDe(t).status.find(x => x.n === t.s) || { n: t.s, c: '#9aa0b4', g: 'nao' };
const grupo = t => stInfo(t).g;
const aberta = t => grupo(t) === 'nao' || grupo(t) === 'ativo';
const atrasada = t => aberta(t) && !!t.prazo && (temHora(t.prazo) ? parse(t.prazo) < agora() : t.prazo < hoje());
const venceHoje = t => aberta(t) && soData(t.prazo) === hoje() && !atrasada(t);
const diasStatus = t => Math.max(0, Math.floor((agora().getTime() - t.stDesde) / DIA));
const parada = t => aberta(t) && !atrasada(t) && diasStatus(t) >= 3;
const ativas = () => S.tarefas.filter(t => !t.arq);
const raiz = () => ativas().filter(t => !t.pai);
const subsDe = t => ativas().filter(x => x.pai === t.id);
const bloqueada = t => (t.dep || []).some(id => T(id) && aberta(T(id)));
const bloqueia = t => ativas().some(x => (x.dep || []).includes(t.id) && aberta(t));
const corTag = n => S.etiquetas[n] || (S.etiquetas[n] = CORES[Object.keys(S.etiquetas).length % CORES.length]);
const podeEditar = () => P(eu).f !== 'leitura';
const ehAdmin = () => P(eu).f === 'admin';
const statusPor = (e, g) => e.status.find(s => s.g === g);

// ===== desfazer =====
const PILHA = [];
let FILA = [];
function mudar(rotulo, fn, opt = {}) {
  if (!podeEditar()) { toast('Você está como "Somente leitura". Peça a um administrador para mudar sua permissão.'); return false; }
  PILHA.push(JSON.stringify(S)); if (PILHA.length > 30) PILHA.shift();
  const r = fn();
  if (r === false) { PILHA.pop(); return false; }
  processarEventos();
  salvar();
  if (!opt.semRender) render();
  if (rotulo) toast(rotulo, { desfazer: true });
  return true;
}
function desfazer() {
  const s = PILHA.pop(); if (!s) { toast('Nada para desfazer'); return; }
  S = JSON.parse(s); OFF = S.off || 0; salvar(); render(); toast('Desfeito');
}

// ===== histórico, eventos e notificações =====
const agoraMs = () => agora().getTime();
let ATOR = null; // null = pessoa logada; 'robo' = automação
function hist(t, txt) { t.hist.push({ h: agoraMs(), a: ATOR === 'robo' ? 'robo' : eu, txt }); t.atual = agoraMs(); }
let CUR_PROF = 0;
function emitir(tipo, t, extra = {}) { FILA.push({ tipo, tid: t ? t.id : null, ...extra, prof: extra.prof ?? CUR_PROF }); }
const IMPORTANTE = ['atribuida', 'mencao', 'comentario', 'lembrete', 'aviso', 'acesso'];
function notificar(para, txt, tid, tipo = 'aviso') {
  [].concat(para).forEach(p => {
    if (p == null || !S.pessoas.some(x => x.id === p)) return;
    if (p === eu && ATOR !== 'robo' && tipo !== 'lembrete') return; // suas próprias ações não te notificam
    S.inbox.unshift({ id: ++S.csq, para: p, txt, tid, h: agoraMs(), lido: false, cat: IMPORTANTE.includes(tipo) ? 'principal' : 'outro', ate: null, rem: false, tipo, por: ATOR === 'robo' ? 'robo' : eu });
  });
  if (S.inbox.length > 400) S.inbox.length = 400;
}
const quem = () => ATOR === 'robo' ? 'Robô' : nome1(eu);

// ===== alterações de tarefa (usadas pela tela e pelas automações) =====
function setStatus(t, novo, ctx = {}) {
  const de = t.s; if (de === novo) return;
  const e = espDe(t); if (!e.status.some(s => s.n === novo)) return;
  t.s = novo; t.stDesde = agoraMs();
  hist(t, `mudou o status de <b>${esc(de)}</b> para <b>${esc(novo)}</b>`);
  const g = grupo(t);
  if (g === 'feito' || g === 'fechado') t.fechada = agoraMs(); else t.fechada = null;
  notificar(t.obs.filter(x => !t.resp.includes(x)), `${quem()} mudou "${t.t}" para ${novo}`, t.id, 'status');
  emitir('status', t, { de, para: novo, prof: ctx.prof });
  if (g === 'feito' && t.rec) recorrer(t);
  if ((g === 'feito' || g === 'fechado') && t.pai) {
    const pai = T(t.pai);
    if (pai && subsDe(pai).every(x => !aberta(x))) emitir('subtarefas', pai, { prof: ctx.prof });
  }
  if (g === 'feito' || g === 'fechado') ativas().filter(x => (x.dep || []).includes(t.id) && !bloqueada(x)).forEach(x => { hist(x, `foi <b>desbloqueada</b> ("${esc(t.t)}" terminou)`); notificar(x.resp, `"${x.t}" foi desbloqueada`, x.id, 'aviso'); });
}
function recorrer(t) {
  const passo = { dia: 1, semana: 7, mes: 30 }[t.rec.freq] * (t.rec.n || 1);
  const base = t.prazo ? parse(t.prazo) : hojeD();
  const nova = new Date(base.getTime() + passo * DIA);
  t.prazo = temHora(t.prazo) ? isoDT(nova) : isoD(nova);
  if (t.ini) t.ini = isoD(new Date(parse(t.ini).getTime() + passo * DIA));
  t.s = statusPor(espDe(t), 'nao').n; t.stDesde = agoraMs(); t.fechada = null;
  t.chk.forEach(c => c.itens.forEach(i => i.ok = false));
  hist(t, `↻ recorrência: voltou para <b>${t.s}</b> com novo prazo <b>${fmtData(t.prazo)}</b>`);
}
function setPri(t, p) { if (t.pri === p) return; const de = t.pri; t.pri = p; hist(t, `mudou a prioridade de <b>${PRI[de]?.n || 'nenhuma'}</b> para <b>${PRI[p]?.n || 'nenhuma'}</b>`); emitir('prioridade', t, { de, para: p }); }
function addResp(t, p) { if (t.resp.includes(p)) return; t.resp.push(p); if (!t.obs.includes(p)) t.obs.push(p); hist(t, `atribuiu a <b>${esc(P(p).n)}</b>`); notificar(p, `${quem()} atribuiu "${t.t}" a você`, t.id, 'atribuida'); emitir('responsavel', t, { p }); }
function remResp(t, p) { if (!t.resp.includes(p)) return; t.resp = t.resp.filter(x => x !== p); hist(t, `removeu <b>${esc(P(p).n)}</b> dos responsáveis`); }
function setPrazo(t, v, campo = 'prazo') { if (t[campo] === v) return; const de = t[campo]; t[campo] = v; hist(t, `mudou a data ${campo === 'prazo' ? 'final' : 'de início'} de <b>${de ? fmtData(de) : 'nenhuma'}</b> para <b>${v ? fmtData(v) : 'nenhuma'}</b>`); if (campo === 'prazo') { S.fired = Object.fromEntries(Object.entries(S.fired).filter(([k]) => !k.startsWith(`p:${t.id}:`))); emitir('prazo_mudou', t, {}); } }
function addTag(t, n) { n = n.trim().toLowerCase(); if (!n || t.tags.includes(n)) return; corTag(n); t.tags.push(n); hist(t, `adicionou a etiqueta <b>${esc(n)}</b>`); emitir('etiqueta', t, { e: n }); }
function remTag(t, n) { if (!t.tags.includes(n)) return; t.tags = t.tags.filter(x => x !== n); hist(t, `removeu a etiqueta <b>${esc(n)}</b>`); }
function setCampo(t, c, v) { const de = t.campos[c.id]; if (de === v) return; t.campos[c.id] = v; hist(t, `mudou <b>${esc(c.n)}</b> para <b>${esc(fmtCampo(c, v) || 'vazio')}</b>`); emitir('campo', t, { campo: c.id }); }
function mover(t, l) { if (t.l === l) return; const de = L(t.l); const e1 = espDe(t); t.l = l; const e2 = espDe(t); if (e1 !== e2 && !e2.status.some(s => s.n === t.s)) t.s = statusPor(e2, 'nao').n; hist(t, `moveu de <b>${esc(de.n)}</b> para <b>${esc(L(l).n)}</b>`); subsDe(t).forEach(s => s.l = l); emitir('movida', t, { l }); }
function comentar(t, txt, autor) {
  const a = autor ?? (ATOR === 'robo' ? 'robo' : eu);
  t.coments.push({ id: ++S.csq, a, txt, h: agoraMs() }); t.atual = agoraMs();
  const mencoes = S.pessoas.filter(p => txt.includes('@' + p.n) || txt.includes('@' + p.n.split(' ')[0] + ' ')).map(p => p.id);
  mencoes.forEach(p => { if (!t.obs.includes(p)) t.obs.push(p); });
  notificar(mencoes, `${a === 'robo' ? 'Robô' : nome1(a)} mencionou você em "${t.t}": ${txt.slice(0, 90)}`, t.id, 'mencao');
  notificar(t.obs.filter(x => !mencoes.includes(x) && x !== a), `${a === 'robo' ? 'Robô' : nome1(a)} comentou em "${t.t}"`, t.id, 'comentario');
  emitir('comentario', t, {});
}
function criarTarefa(dados) {
  const l = dados.l || S.listas[0].id;
  const e = E(L(l).e);
  const t = { id: ++S.seq, l, t: dados.t, desc: dados.desc || '', s: dados.s || statusPor(e, 'nao').n, resp: [], obs: [], ini: dados.ini || '', prazo: dados.prazo || '', pri: dados.pri ?? 3, tags: [], campos: dados.campos || {}, pai: dados.pai || null, chk: [], dep: [], rec: null, arq: false, criada: agoraMs(), atual: agoraMs(), stDesde: agoraMs(), coments: [], hist: [], fechada: null, res: '' };
  t.hist.push({ h: agoraMs(), a: ATOR === 'robo' ? 'robo' : eu, txt: dados.pai ? 'criou esta subtarefa' : 'criou esta tarefa' + (dados.origem ? ` (${esc(dados.origem)})` : '') });
  S.tarefas.push(t);
  if (dados.pai) { const pai = T(dados.pai); if (pai) hist(pai, `adicionou a subtarefa <b>${esc(t.t)}</b>`); }
  (dados.tags || []).forEach(x => { corTag(x); t.tags.push(x); });
  (dados.resp || []).forEach(p => { t.resp.push(p); t.obs.push(p); notificar(p, `${quem()} atribuiu "${t.t}" a você`, t.id, 'atribuida'); });
  if (!dados.semEvento) emitir('criada', t, { origem: dados.origem });
  return t;
}

// ===== formatação =====
function fmtData(s) {
  if (!s) return '';
  const d = soData(s), h = temHora(s) ? ', ' + hhmm(s) : '';
  const df = Math.round((parse(d) - hojeD()) / DIA);
  if (df === 0) return 'Hoje' + h;
  if (df === 1) return 'Amanhã' + h;
  if (df === -1) return 'Ontem' + h;
  if (df < 0 && df > -7) return `há ${-df} dias`;
  if (df > 0 && df < 7) return DSEM[parse(d).getDay()] + h;
  const x = parse(d); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}` + h;
}
function chipData(t, campo = 'prazo') {
  const v = t[campo]; if (!v) return '<span class="mu dt">—</span>';
  let c = '';
  if (campo === 'prazo') c = !aberta(t) ? 'g' : atrasada(t) ? 'r' : soData(v) === hoje() ? 'a' : '';
  return `<span class="dt ${c}">${fmtData(v)}</span>`;
}
const moeda = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function fmtCampo(c, v) { if (v == null || v === '') return ''; if (c.tipo === 'dinheiro') return moeda(v); if (c.tipo === 'caixa') return v ? 'Sim' : 'Não'; if (c.tipo === 'data') return fmtData(v); if (c.tipo === 'pessoas') return [].concat(v).map(nome1).join(', '); return String(v); }
const av = (id, t) => { const p = P(id); return `<span class="av" title="${esc(p.n)}" style="background:${p.c}">${ini(p.n)}</span>`; };
const avs = ids => ids.length ? `<span class="avs">${ids.slice(0, 3).map(id => av(id)).join('')}${ids.length > 3 ? `<span class="av nb">+${ids.length - 3}</span>` : ''}</span>` : '<span class="av nb" title="Sem responsável">+</span>';
const stPill = t => { const s = stInfo(t); return `<span class="st" style="background:${s.c}">${esc(s.n)}</span>`; };
const flag = p => p && PRI[p] ? `<span class="flag" title="${PRI[p].n}" style="color:${PRI[p].c}">⚑</span>` : '';
const tagsHtml = t => t.tags.map(n => `<span class="etq" style="background:${corTag(n)}">${esc(n)}</span>`).join(' ');
function badges(t) {
  const b = [];
  const ss = subsDe(t); if (ss.length) b.push(`<span class="bdg" title="Subtarefas">⤷ ${ss.filter(x => !aberta(x)).length}/${ss.length}</span>`);
  const it = t.chk.flatMap(c => c.itens); if (it.length) b.push(`<span class="bdg" title="Checklist">☑ ${it.filter(i => i.ok).length}/${it.length}</span>`);
  if (t.desc) b.push('<span class="bdg" title="Tem descrição">≡</span>');
  if (t.coments.length) b.push(`<span class="bdg" title="Comentários">💬 ${t.coments.length}</span>`);
  if (bloqueada(t)) b.push('<span class="bdg" title="Bloqueada por dependência" style="color:var(--wa)">⚠</span>');
  if (bloqueia(t)) b.push('<span class="bdg" title="Esta tarefa bloqueia outra" style="color:var(--er)">⛔</span>');
  if (t.rec) b.push('<span class="bdg" title="Recorrente">↻</span>');
  return b.join(' ');
}

// ===== interface: toasts, popovers, modais =====
function toast(msg, o = {}) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<span>${esc(msg)}</span>${o.desfazer ? '<button>Desfazer <span style="opacity:.7">Ctrl+Z</span></button>' : ''}`;
  if (o.desfazer) el.querySelector('button').onclick = () => { desfazer(); el.remove(); };
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), o.ms || 4500);
}
let POP = null;
function abrirPop(ancora, html, larg) {
  fecharPop();
  const r = ancora.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'pop'; el.innerHTML = html; if (larg) el.style.width = larg + 'px';
  document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  el.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px';
  POP = el; setTimeout(() => el.querySelector('input')?.focus(), 30);
  return el;
}
function fecharPop() { POP?.remove(); POP = null; }
document.addEventListener('mousedown', e => { if (POP && !POP.contains(e.target) && !e.target.closest('[data-pop]')) fecharPop(); });
function modal(html, cls = '') { const ov = document.getElementById('ov'); ov.innerHTML = `<div class="modal ${cls}">${html}</div>`; ov.classList.add('on'); setTimeout(() => ov.querySelector('input:not([type=checkbox]),textarea')?.focus(), 40); return ov.firstChild; }
function fecharModal() { const ov = document.getElementById('ov'); ov.classList.remove('on'); ov.innerHTML = ''; }
function perguntar(titulo, o = {}) {
  return new Promise(res => {
    const m = modal(`<h2>${esc(titulo)}</h2>${o.texto ? `<p class="mu" style="margin-bottom:6px">${esc(o.texto)}</p>` : ''}${o.longo ? `<textarea id="pq" rows="3" placeholder="${esc(o.ph || '')}">${esc(o.v || '')}</textarea>` : `<input id="pq" placeholder="${esc(o.ph || '')}" value="${esc(o.v || '')}">`}<div class="ac"><button class="btn gh" id="pqn">Cancelar</button><button class="btn" id="pqs">${esc(o.ok || 'Salvar')}</button></div>`);
    const fim = v => { fecharModal(); res(v); };
    m.querySelector('#pqn').onclick = () => fim(null);
    m.querySelector('#pqs').onclick = () => fim(m.querySelector('#pq').value.trim() || null);
    m.querySelector('#pq').onkeydown = e => { if (e.key === 'Enter' && !o.longo) fim(e.target.value.trim() || null); };
  });
}
function confirmar(msg, ok = 'Confirmar') {
  return new Promise(res => {
    const m = modal(`<h2>${esc(msg)}</h2><div class="ac"><button class="btn gh" id="cn">Cancelar</button><button class="btn dg" id="cs">${esc(ok)}</button></div>`);
    m.querySelector('#cn').onclick = () => { fecharModal(); res(false); };
    m.querySelector('#cs').onclick = () => { fecharModal(); res(true); };
  });
}
