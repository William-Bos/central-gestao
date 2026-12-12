// ===== rotas =====
const rota = () => { const h = location.hash.slice(1).replace(/\/t\d+$/, '') || 'inicio'; const [a, b] = h.split('/'); return { a, b: b != null ? +b || b : null }; };
const ICON = { inicio: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>', painel: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>', agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', automacoes: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>', formularios: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>', integracoes: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', equipe: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>', todas: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' };
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const minhasInbox = () => S.inbox.filter(i => i.para === eu && !i.rem);
const naoLidas = () => minhasInbox().filter(i => !i.lido && !i.ate && i.cat === 'principal').length;

function sidebar() {
  const r = rota(); const on = (a, b) => r.a === a && (b == null || r.b === b) ? 'on' : '';
  const urg = raiz().filter(t => t.resp.includes(eu) && aberta(t) && (atrasada(t) || soData(t.prazo) === hoje())).length;
  const nb = naoLidas();
  const conta = f => raiz().filter(t => aberta(t) && f(t)).length;
  return `<div class="brand"><i>N</i><div>NOME DA EMPRESA<small>Central de Gestão</small></div></div>
  <a class="nv ${on('inicio')}" href="#inicio">${svg('inicio')}Minhas tarefas${urg ? `<span class="ct r">${urg}</span>` : ''}</a>
  <a class="nv ${on('inbox')}" href="#inbox">${svg('inbox')}Caixa de entrada${nb ? `<span class="ct r">${nb}</span>` : ''}</a>
  <a class="nv ${on('agenda')}" href="#agenda">${svg('agenda')}Agenda</a>
  <div class="sec">Painéis<button title="Novo painel" onclick="novoPainel()">+</button></div>
  ${S.paineis.map(p => `<a class="nv ${on('painel', p.id)}" href="#painel/${p.id}">${svg('painel')}<span class="ell">${esc(p.n)}</span></a>`).join('')}
  <div class="sec">Espaços${ehAdmin() ? '<button title="Novo espaço" onclick="novoEspaco()">+</button>' : ''}</div>
  <a class="nv ${on('todas')}" href="#todas">${svg('todas')}Todas as tarefas<span class="ct">${conta(() => true)}</span></a>
  ${S.espacos.map(e => `<a class="nv ${on('e', e.id)}" href="#e/${e.id}"><span class="dot" style="background:${e.c}"></span><span class="ell f1">${esc(e.n)}</span><span class="ct">${conta(t => L(t.l).e === e.id)}</span></a>
    ${S.listas.filter(l => l.e === e.id).map(l => `<a class="nv sub ${on('l', l.id)}" href="#l/${l.id}" ondragover="event.preventDefault();this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="soltarNaLista(event,${l.id})"><span class="ell f1">${esc(l.n)}</span><span class="ct">${conta(t => t.l === l.id)}</span></a>`).join('')}`).join('')}
  <div class="sec">Ferramentas</div>
  <a class="nv ${on('automacoes')}" href="#automacoes">${svg('automacoes')}Automações<span class="ct">${S.autos.filter(a => a.on).length}</span></a>
  <a class="nv ${on('formularios')}" href="#formularios">${svg('formularios')}Formulários</a>
  <a class="nv ${on('integracoes')}" href="#integracoes">${svg('integracoes')}Integrações</a>
  <a class="nv ${on('equipe')}" href="#equipe">${svg('equipe')}Equipe e permissões</a>
  <div class="me"><label>Entrar como</label><select onchange="trocarPessoa(+this.value)">${S.pessoas.map(p => `<option value="${p.id}" ${p.id === eu ? 'selected' : ''}>${esc(p.n)} · ${FUNCOES[p.f]}</option>`).join('')}</select></div>`;
}
function trocarPessoa(id) { eu = id; localStorage.setItem('central-eu', id); render(); toast(`Agora você está como ${P(id).n} (${FUNCOES[P(id).f]})`); }
function soltarNaLista(ev, l) { ev.preventDefault(); const id = +ev.dataTransfer.getData('id'); if (id) mudar(`Movida para ${L(l).n}`, () => mover(T(id), l)); }

// ===== filtros e visões =====
const VIS = JSON.parse(localStorage.getItem('central-vis') || '{}');
const F = { me: false, atr: false, fech: false, resp: '', pri: '', tag: '', q: '', agr: 'status' };
let CAL_MES = 0;
function visDe(k) { return VIS[k] || 'lista'; }
function setVis(k, v) { VIS[k] = v; localStorage.setItem('central-vis', JSON.stringify(VIS)); render(); }
function tarefasLocal(r) {
  let ts = raiz();
  if (r.a === 'e') ts = ts.filter(t => L(t.l).e === r.b);
  if (r.a === 'l') ts = ts.filter(t => t.l === r.b);
  if (F.me) ts = ts.filter(t => t.resp.includes(eu));
  if (F.atr) ts = ts.filter(atrasada);
  if (!F.fech) ts = ts.filter(t => grupo(t) !== 'fechado');
  if (F.resp !== '') ts = ts.filter(t => F.resp === 'n' ? !t.resp.length : t.resp.includes(+F.resp));
  if (F.pri) ts = ts.filter(t => t.pri === +F.pri);
  if (F.tag) ts = ts.filter(t => t.tags.includes(F.tag));
  if (F.q) ts = ts.filter(t => t.t.toLowerCase().includes(F.q.toLowerCase()));
  return ts;
}
function telaTarefas(r) {
  const k = r.a + (r.b ?? ''); const v = visDe(k); const ts = tarefasLocal(r);
  const e = r.a === 'e' ? E(r.b) : r.a === 'l' ? E(L(r.b).e) : null;
  const vs = [['lista', '☰ Lista'], ['quadro', '▥ Quadro'], ['calendario', '📅 Calendário'], ['linha', '▤ Linha do tempo'], ['carga', '👥 Carga de trabalho']];
  let h = `<div class="toolbar"><div class="seg">${vs.map(([x, n]) => `<button class="${v === x ? 'on' : ''}" onclick="setVis('${k}','${x}')">${n}</button>`).join('')}</div>
   <button class="chip ${F.me ? 'on' : ''}" title="Mostrar só as suas tarefas" onclick="F.me=!F.me;render()">${av(eu)} Só as minhas</button>
   <button class="chip ${F.atr ? 'on' : ''}" onclick="F.atr=!F.atr;render()">Em atraso</button>
   <button class="chip ${F.fech ? 'on' : ''}" onclick="F.fech=!F.fech;render()">Mostrar fechadas</button>
   <select onchange="F.resp=this.value;render()"><option value="">Responsável</option><option value="n" ${F.resp === 'n' ? 'selected' : ''}>Sem responsável</option>${S.pessoas.map(p => `<option value="${p.id}" ${F.resp === String(p.id) ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</select>
   <select onchange="F.pri=this.value;render()"><option value="">Prioridade</option>${[1, 2, 3, 4].map(p => `<option value="${p}" ${F.pri == p ? 'selected' : ''}>${PRI[p].n}</option>`).join('')}</select>
   <select onchange="F.tag=this.value;render()"><option value="">Etiqueta</option>${Object.keys(S.etiquetas).map(n => `<option ${F.tag === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
   <input placeholder="Buscar…" value="${esc(F.q)}" style="width:150px" oninput="F.q=this.value;clearTimeout(window._bq);window._bq=setTimeout(()=>{render();const i=document.querySelector('.toolbar input[placeholder^=Buscar]');i.focus();i.setSelectionRange(99,99)},250)">
   <span class="sp"></span>${e && ehAdmin() ? `<button class="btn gh sm" onclick="configEspaco(${e.id})">⚙ Status e campos</button>` : ''}<span class="mu">${ts.length} tarefas</span></div>`;
  if (v === 'quadro') h += viewQuadro(ts, r, e); else if (v === 'calendario') h += viewCalendario(ts); else if (v === 'linha') h += viewLinha(ts); else if (v === 'carga') h += viewCarga(ts); else h += viewLista(ts, r, e);
  return h;
}
function listaPadrao(r) { return r.a === 'l' ? r.b : r.a === 'e' ? S.listas.find(l => l.e === r.b).id : S.listas[0].id; }
function linhaT(t, mostraLista) {
  return `<div class="tr ${aberta(t) ? '' : 'done'}" draggable="true" ondragstart="event.dataTransfer.setData('id',${t.id})">
   <div><button class="chk ${aberta(t) ? '' : 'on'}" title="${aberta(t) ? 'Concluir' : 'Reabrir'}" onclick="concluir(${t.id})"></button></div>
   <div class="nm" onclick="abrirTarefa(${t.id})"><span class="tt ell">${esc(t.t)}</span>${badges(t)} ${tagsHtml(t)}${mostraLista ? `<span class="tag hide-m"><span class="dot" style="background:${espDe(t).c}"></span> ${esc(L(t.l).n)}</span>` : ''}</div>
   <div><button class="inl" data-pop onclick="pickPessoas(this,${t.id})">${avs(t.resp)}</button></div>
   <div><button class="inl" data-pop onclick="pickData(this,${t.id})">${chipData(t)}</button></div>
   <div><button class="inl" data-pop onclick="pickPri(this,${t.id})">${t.pri ? `<span style="color:${PRI[t.pri].c}">⚑</span> <span style="font-size:12px">${PRI[t.pri].n}</span>` : '<span class="mu">—</span>'}</button></div>
   <div><button class="st" data-pop style="background:${stInfo(t).c}" onclick="pickStatus(this,${t.id})">${esc(t.s)}</button></div></div>`;
}
function viewLista(ts, r, e) {
  const gruposL = e ? e.status.filter(s => F.fech || s.g !== 'fechado').map(s => ({ n: s.n, c: s.c, f: t => t.s === s.n })) : Object.entries(GRUPOS).filter(([g]) => F.fech || g !== 'fechado').map(([g, n]) => ({ n, c: { nao: '#9aa0b4', ativo: '#4aa3ff', feito: '#16a06b', fechado: '#6b7086' }[g], f: t => grupo(t) === g, g }));
  const lp = listaPadrao(r);
  return gruposL.map(gr => {
    const it = ts.filter(gr.f).sort((a, b) => (a.prazo || '9').localeCompare(b.prazo || '9'));
    if (!it.length && !e) return '';
    return `<div class="grp"><div class="grp-h"><span class="st" style="background:${gr.c}">${esc(gr.n)}</span><span class="mu">${it.length}</span></div>
    <div class="tbl"><div class="tr h"><div></div><div>Nome</div><div>Responsável</div><div>Data final</div><div>Prioridade</div><div>Status</div></div>
    ${it.map(t => linhaT(t, r.a !== 'l')).join('')}
    ${podeEditar() ? `<div class="add-row" onclick="this.innerHTML='<input placeholder=&quot;Nome da tarefa e Enter&quot; onkeydown=&quot;novaNaLinha(event,${lp},\\'${e ? esc(gr.n) : ''}\\')&quot;>';this.firstChild.focus();this.onclick=null">+ Adicionar tarefa</div>` : ''}</div></div>`;
  }).join('') || '<div class="empty">Nenhuma tarefa com esses filtros.</div>';
}
function novaNaLinha(ev, l, st) { if (ev.key !== 'Enter' || !ev.target.value.trim()) return; const v = ev.target.value.trim(); mudar('Tarefa criada', () => { const t = criarTarefa({ t: v, l, resp: F.me ? [eu] : [] }); if (st) t.s = st; }); }
function viewQuadro(ts, r, e) {
  const ag = F.agr;
  let cols;
  if (ag === 'resp') cols = [{ k: 'n', n: 'Sem responsável', c: '#9aa0b4', f: t => !t.resp.length }, ...S.pessoas.map(p => ({ k: p.id, n: p.n, c: p.c, f: t => t.resp.includes(p.id) }))];
  else if (ag === 'pri') cols = [1, 2, 3, 4].map(p => ({ k: p, n: PRI[p].n, c: PRI[p].c, f: t => t.pri === p })).concat([{ k: 0, n: 'Sem prioridade', c: '#9aa0b4', f: t => !t.pri }]);
  else cols = e ? e.status.filter(s => F.fech || s.g !== 'fechado').map(s => ({ k: s.n, n: s.n, c: s.c, f: t => t.s === s.n })) : Object.entries(GRUPOS).filter(([g]) => F.fech || g !== 'fechado').map(([g, n]) => ({ k: 'g:' + g, n, c: { nao: '#9aa0b4', ativo: '#4aa3ff', feito: '#16a06b', fechado: '#6b7086' }[g], f: t => grupo(t) === g }));
  return `<div class="toolbar"><span class="mu">Agrupar por</span><div class="seg">${[['status', 'Status'], ['resp', 'Responsável'], ['pri', 'Prioridade']].map(([k, n]) => `<button class="${ag === k ? 'on' : ''}" onclick="F.agr='${k}';render()">${n}</button>`).join('')}</div><span class="mu">Arraste os cartões entre as colunas.</span></div>
  <div class="board">${cols.map(c => { const it = ts.filter(c.f); return `<div class="col" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="soltarCol(event,'${ag}','${esc(String(c.k))}')"><h4><span class="dot" style="background:${c.c}"></span><span class="ell">${esc(c.n)}</span><span class="mu">${it.length}</span></h4>
   ${it.map(t => `<div class="card ${aberta(t) ? '' : 'done'}" draggable="true" ondragstart="event.dataTransfer.setData('id',${t.id})" onclick="abrirTarefa(${t.id})"><div class="tt">${esc(t.t)}</div><div class="ft">${flag(t.pri)}${chipData(t)}${badges(t)}${tagsHtml(t)}<span class="sp"></span>${avs(t.resp)}</div>${!e ? `<div class="mu" style="font-size:11px;margin-top:6px">${esc(espDe(t).n)} · ${esc(L(t.l).n)}</div>` : ''}</div>`).join('')}</div>`; }).join('')}</div>`;
}
function soltarCol(ev, ag, k) {
  ev.preventDefault(); const t = T(+ev.dataTransfer.getData('id')); if (!t) return;
  if (ag === 'status') { const novo = k.startsWith('g:') ? statusPor(espDe(t), k.slice(2))?.n : k; if (novo) trocarStatus(t.id, novo); }
  else if (ag === 'resp') mudar('Responsável alterado', () => { t.resp.slice().forEach(p => remResp(t, p)); if (k !== 'n') addResp(t, +k); });
  else mudar('Prioridade alterada', () => setPri(t, +k));
}
function viewCalendario(ts) {
  const base = new Date(hojeD()); base.setDate(1); base.setMonth(base.getMonth() + CAL_MES);
  const ini0 = semanaIni(base); const mes = base.getMonth();
  const semData = ts.filter(t => !t.prazo && aberta(t)), atr = ts.filter(atrasada);
  let cel = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(ini0.getTime() + i * DIA), iso = isoD(d);
    const it = ts.filter(t => soData(t.prazo) === iso);
    cel += `<div class="dy ${d.getMonth() !== mes ? 'fora' : ''} ${iso === hoje() ? 'hj' : ''}" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="soltarDia(event,'${iso}')"><span class="n">${d.getDate()}</span>${it.slice(0, 4).map(t => `<div class="ce" draggable="true" ondragstart="event.dataTransfer.setData('id',${t.id})" onclick="abrirTarefa(${t.id})" style="background:${stInfo(t).c}" title="${esc(t.t)}">${temHora(t.prazo) ? hhmm(t.prazo) + ' ' : ''}${esc(t.t)}</div>`).join('')}${it.length > 4 ? `<div class="mu">+${it.length - 4}</div>` : ''}</div>`;
  }
  const lado = (tit, arr) => `<div class="w" style="margin-bottom:12px"><h3>${tit} <span>${arr.length}</span></h3>${arr.map(t => `<div class="row clk" draggable="true" ondragstart="event.dataTransfer.setData('id',${t.id})" onclick="abrirTarefa(${t.id})"><span class="f1 ell">${esc(t.t)}</span>${avs(t.resp)}</div>`).join('') || '<div class="mu">Nada</div>'}</div>`;
  return `<div class="toolbar"><button class="btn gh sm" onclick="CAL_MES--;render()">‹</button><b style="min-width:140px;text-align:center">${MES[mes]} ${base.getFullYear()}</b><button class="btn gh sm" onclick="CAL_MES++;render()">›</button><button class="btn gh sm" onclick="CAL_MES=0;render()">Hoje</button><span class="mu">Arraste uma tarefa para outro dia para mudar a data final.</span></div>
  <div style="display:flex;gap:14px;align-items:flex-start"><div class="f1"><div class="cal">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(d => `<div class="hd">${d}</div>`).join('')}${cel}</div></div><div class="side hide-m">${lado('Em atraso', atr)}${lado('Sem data', semData)}</div></div>`;
}
function soltarDia(ev, iso) { ev.preventDefault(); const t = T(+ev.dataTransfer.getData('id')); if (!t) return; mudar(`Data final: ${fmtData(iso)}`, () => setPrazo(t, temHora(t.prazo) ? iso + t.prazo.slice(10) : iso)); }
function viewLinha(ts) {
  const ini0 = new Date(semanaIni().getTime() - 7 * DIA), N = 35, W = 34;
  const col = `220px repeat(${N},${W}px)`;
  const hj = Math.round((hojeD() - ini0) / DIA);
  const it = ts.filter(t => t.prazo).sort((a, b) => (a.ini || a.prazo).localeCompare(b.ini || b.prazo));
  let h = `<div class="tl"><div class="lh" style="grid-template-columns:${col}"><div class="nmc">Tarefa</div>${Array.from({ length: N }, (_, i) => { const d = new Date(ini0.getTime() + i * DIA); return `<div style="text-align:center;padding:4px 0;${i === hj ? 'color:var(--er);font-weight:700' : ''}">${d.getDate() === 1 || i === 0 ? MES[d.getMonth()].slice(0, 3) + ' ' : ''}${d.getDate()}<br>${DSEM[d.getDay()][0]}</div>`; }).join('')}</div>`;
  h += it.map(t => {
    const a = Math.round((parse(soData(t.ini || t.prazo)) - ini0) / DIA), b = Math.round((parse(soData(t.prazo)) - ini0) / DIA);
    const s = Math.max(0, Math.min(a, b)), e = Math.min(N - 1, Math.max(a, b));
    if (e < 0 || s > N - 1) return '';
    return `<div class="lr" style="grid-template-columns:${col}"><div class="nmc ell clk" onclick="abrirTarefa(${t.id})">${esc(t.t)}</div><div class="bx" onclick="abrirTarefa(${t.id})" style="grid-column:${s + 2}/${e + 3};background:${atrasada(t) ? 'var(--er)' : stInfo(t).c}" title="${esc(t.t)}">${esc(t.resp.map(nome1).join(', '))}</div><div class="hjl" style="left:${220 + hj * W + W / 2}px"></div></div>`;
  }).join('');
  return h + `</div><p class="mu" style="margin-top:8px">Barra do início até a data final · vermelho = atrasada · linha vermelha = hoje. Tarefas sem data ficam fora.</p>`;
}
function viewCarga(ts) {
  const N = 14, ab = ts.filter(aberta);
  const linhas = [...S.pessoas.map(p => ({ n: p.n, id: p.id, f: t => t.resp.includes(p.id) })), { n: 'Sem responsável', id: 'n', f: t => !t.resp.length }];
  const cor = n => n === 0 ? 'background:rgba(22,160,107,.12);color:var(--ok)' : n <= 2 ? 'background:rgba(74,163,255,.18)' : n <= 3 ? 'background:rgba(232,163,58,.25)' : 'background:rgba(229,72,77,.25);color:var(--er)';
  return `<div class="tl"><div class="lh" style="grid-template-columns:200px 90px repeat(${N},1fr)"><div class="nmc">Pessoa</div><div style="padding:6px">Atrasadas</div>${Array.from({ length: N }, (_, i) => { const d = new Date(hojeD().getTime() + i * DIA); return `<div style="text-align:center;padding:6px 0">${DSEM[d.getDay()]}<br>${d.getDate()}</div>`; }).join('')}</div>
  ${linhas.map(l => { const m = ab.filter(l.f); const at = m.filter(atrasada).length; return `<div class="lr" style="grid-template-columns:200px 90px repeat(${N},1fr)"><div class="nmc" style="display:flex;gap:8px;align-items:center">${l.id === 'n' ? '<span class="av nb">?</span>' : av(l.id)}<span class="ell">${esc(l.n)}</span><span class="mu" style="margin-left:auto">${m.length}</span></div><div class="wl" style="${at ? 'background:rgba(229,72,77,.2);color:var(--er)' : ''}">${at}</div>${Array.from({ length: N }, (_, i) => { const iso = dRel(i); const n = m.filter(t => soData(t.prazo) === iso).length; return `<div class="wl clk" style="${cor(n)}" onclick="verCelula('${l.id}','${iso}')">${n}</div>`; }).join('')}</div>`; }).join('')}</div>
  <p class="mu" style="margin-top:8px">Número de tarefas abertas com data final em cada dia. Verde = livre, amarelo = cheio, vermelho = sobrecarregado. Clique para ver.</p>`;
}
function verCelula(p, iso) { const ts = raiz().filter(t => aberta(t) && soData(t.prazo) === iso && (p === 'n' ? !t.resp.length : t.resp.includes(+p))); verLista(`${p === 'n' ? 'Sem responsável' : P(+p).n} · ${fmtData(iso)}`, ts); }
function verLista(tit, ts) { modal(`<h2>${esc(tit)}</h2>${ts.map(t => `<div class="row clk" onclick="fecharModal();abrirTarefa(${t.id})">${stPill(t)}<span class="f1 ell">${esc(t.t)}</span>${chipData(t)}${avs(t.resp)}</div>`).join('') || '<div class="empty">Nenhuma tarefa</div>'}<div class="ac"><button class="btn gh" onclick="fecharModal()">Fechar</button></div>`, 'grande'); }

// ===== minhas tarefas =====
function telaInicio() {
  const m = raiz().filter(t => t.resp.includes(eu));
  const ab = m.filter(aberta);
  const atr = ab.filter(atrasada), hj = ab.filter(t => !atrasada(t) && soData(t.prazo) === hoje()), prox = ab.filter(t => t.prazo && soData(t.prazo) > hoje() && soData(t.prazo) <= dRel(7)), sem = ab.filter(t => !t.prazo);
  const feitas = m.filter(t => !aberta(t) && t.fechada > agoraMs() - 7 * DIA);
  const delegadas = raiz().filter(t => aberta(t) && t.hist[0]?.a === eu && !t.resp.includes(eu) && t.resp.length);
  const h = agora().getHours(); const sd = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const bloco = (tit, arr, cor) => `<div class="w c6"><h3><span style="color:${cor || 'inherit'}">${tit}</span><span>${arr.length}</span></h3>${arr.map(t => `<div class="row ${aberta(t) ? '' : 'done'}"><button class="chk ${aberta(t) ? '' : 'on'}" onclick="concluir(${t.id})"></button><span class="f1 ell tt clk" onclick="abrirTarefa(${t.id})">${esc(t.t)}</span>${tagsHtml(t)}${flag(t.pri)}<span class="tag hide-m">${esc(L(t.l).n)}</span>${chipData(t)}</div>`).join('') || '<div class="mu" style="padding:6px 0">Nada aqui. 🎉</div>'}</div>`;
  const evs = S.compromissos.filter(c => c.r === eu && c.data >= hoje()).sort((a, b) => (a.data + pad(a.h)).localeCompare(b.data + pad(b.h))).slice(0, 5);
  const lem = S.lembretes.filter(l => l.para === eu && !l.feito).sort((a, b) => a.quando - b.quando);
  return `<div style="margin-bottom:14px;display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap"><div><div style="font-size:22px;font-weight:700">${sd}, ${esc(nome1(eu))} 👋</div><div class="mu">Só o que é seu. Troque a pessoa em "Entrar como", no menu.</div></div><span class="sp"></span><div class="seg"><button class="on">Pendentes (${ab.length})</button><button onclick="verLista('Feitas nos últimos 7 dias',raiz().filter(t=>t.resp.includes(eu)&&!aberta(t)&&t.fechada>agoraMs()-7*DIA))">Feitas (${feitas.length})</button><button onclick="verLista('Delegadas por você',raiz().filter(t=>aberta(t)&&t.hist[0]?.a===eu&&!t.resp.includes(eu)&&t.resp.length))">Delegadas (${delegadas.length})</button></div></div>
  <div class="grid">${bloco('Em atraso', atr, 'var(--er)')}${bloco('Hoje', hj, '#c98a12')}${bloco('Próximos 7 dias', prox)}${bloco('Sem data', sem)}
  <div class="w c6"><h3>Minha agenda <span><a href="#agenda">abrir agenda</a></span></h3>${evs.map(c => `<div class="row"><span class="mu" style="width:70px">${fmtData(c.data)}</span><b style="width:44px">${pad(c.h)}:00</b><span class="f1">${esc(c.t)}</span></div>`).join('') || '<div class="mu">Sem compromissos</div>'}</div>
  <div class="w c6"><h3>Meus lembretes <span><button class="btn gh sm" onclick="novoLembrete()">+ Lembrete</button></span></h3>${lem.map(l => `<div class="row"><span>⏰</span><span class="f1">${esc(l.txt)}</span><span class="mu">${quando(l.quando)}</span></div>`).join('') || '<div class="mu">Nenhum lembrete</div>'}</div></div>`;
}

// ===== caixa de entrada e lembretes =====
let ABA_IB = 'principal', SEL_IB = 0;
function listaIB() { const m = minhasInbox(); return ABA_IB === 'mais' ? m.filter(i => i.ate) : ABA_IB === 'rem' ? S.inbox.filter(i => i.para === eu && i.rem) : m.filter(i => !i.ate && i.cat === ABA_IB); }
function telaInbox() {
  const m = minhasInbox();
  const c = { principal: m.filter(i => !i.ate && i.cat === 'principal' && !i.lido).length, outro: m.filter(i => !i.ate && i.cat === 'outro' && !i.lido).length, mais: m.filter(i => i.ate).length };
  const it = listaIB(); SEL_IB = Math.min(SEL_IB, Math.max(0, it.length - 1));
  const lem = S.lembretes.filter(l => !l.feito && (l.para === eu || l.por === eu));
  return `<div class="toolbar"><div class="seg">${[['principal', 'Principal'], ['outro', 'Outro'], ['mais', 'Mais tarde'], ['rem', 'Removidas']].map(([k, n]) => `<button class="${ABA_IB === k ? 'on' : ''}" onclick="ABA_IB='${k}';SEL_IB=0;render()">${n}${c[k] ? ` (${c[k]})` : ''}</button>`).join('')}</div><span class="sp"></span>
   <span class="mu hide-m"><span class="kbd">↑↓</span> navegar · <span class="kbd">E</span> limpar · <span class="kbd">U</span> lido · <span class="kbd">Z</span> adiar · <span class="kbd">Enter</span> abrir</span>
   <button class="btn gh" onclick="novoLembrete()">+ Lembrete</button>${ABA_IB !== 'rem' ? `<button class="btn gh" onclick="mudar('Caixa limpa',()=>listaIB().forEach(i=>i.rem=true))">Limpar tudo</button>` : ''}</div>
  <div class="grid"><div class="w c8" style="padding:0">${it.map((i, k) => `<div class="ib-row ${i.lido ? '' : 'nl'} ${k === SEL_IB ? 'sel' : ''}" onclick="SEL_IB=${k};abrirIB(${i.id})">
    <span style="font-size:16px">${i.tipo === 'lembrete' ? '⏰' : i.por === 'robo' ? '⚡' : i.tipo === 'mencao' ? '@' : i.tipo === 'atribuida' ? '👤' : '💬'}</span>
    <div class="f1"><div style="${i.lido ? '' : 'font-weight:600'}">${esc(i.txt)}</div><div class="mu" style="font-size:12px">${i.tid && T(i.tid) ? `${esc(L(T(i.tid).l).n)} · ` : ''}${quando(i.h)}${i.ate ? ` · volta ${quando(i.ate)}` : ''}</div></div>
    <div class="acts" onclick="event.stopPropagation()">${ABA_IB === 'rem' ? `<button class="btn gh sm" onclick="mudar(null,()=>{S.inbox.find(x=>x.id===${i.id}).rem=false})">Restaurar</button>` : `<button class="btn gh sm" title="Limpar (E)" onclick="ibAcao(${i.id},'e')">✓</button><button class="btn gh sm" title="Lido/não lido (U)" onclick="ibAcao(${i.id},'u')">◉</button><button class="btn gh sm" data-pop title="Adiar (Z)" onclick="ibAdiar(this,${i.id})">🕒</button>`}</div></div>`).join('') || '<div class="empty">Tudo limpo por aqui. ✨</div>'}</div>
  <div class="w c4"><h3>Lembretes agendados <span>${lem.length}</span></h3>${lem.map(l => `<div class="row"><span>⏰</span><div class="f1"><div>${esc(l.txt)}</div><div class="mu" style="font-size:12px">para ${esc(nome1(l.para))} · ${quando(l.quando)}</div></div><button class="inl mu" onclick="mudar('Lembrete removido',()=>{S.lembretes=S.lembretes.filter(x=>x.id!==${l.id})})">✕</button></div>`).join('') || '<div class="mu">Nenhum. Lembretes podem ser para você ou para outra pessoa, com ou sem tarefa.</div>'}</div></div>`;
}
function abrirIB(id) { const i = S.inbox.find(x => x.id === id); i.lido = true; salvar(); if (i.tid && T(i.tid)) abrirTarefa(i.tid); render(); }
function ibAcao(id, k) { const i = S.inbox.find(x => x.id === id); if (!i) return; if (k === 'e') mudar('Notificação limpa', () => { i.rem = true; }); if (k === 'u') { i.lido = !i.lido; salvar(); render(); } }
function ibAdiar(el, id) { const op = (ms, lb) => `<button class="op" onclick="fecharPop();mudar('Adiada: ${lb}',()=>{S.inbox.find(x=>x.id===${id}).ate=${ms}})">${lb}<span class="mu" style="margin-left:auto">${quando(ms)}</span></button>`; const am = new Date(hojeD().getTime() + DIA); am.setHours(9); const sem = new Date(semanaIni().getTime() + 7 * DIA); sem.setHours(9); abrirPop(el, `<div class="gt">Lembrar mais tarde</div>${op(agoraMs() + 20 * 6e4, 'Em 20 minutos')}${op(agoraMs() + 2 * 36e5, 'Em 2 horas')}${op(am.getTime(), 'Amanhã')}${op(sem.getTime(), 'Semana que vem')}`); }
function novoLembrete(tid) {
  const def = new Date(agoraMs() + 36e5); def.setMinutes(0);
  modal(`<h2>Novo lembrete</h2><label>Lembrar de</label><input id="lT" placeholder="Ex.: Ligar para o Sr. Antônio"><label>Para</label><select id="lP">${S.pessoas.map(p => `<option value="${p.id}" ${p.id === eu ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</select>
  <label>Quando</label><input id="lQ" type="datetime-local" value="${isoDT(def)}"><div style="display:flex;gap:6px;margin-top:6px">${[[20, 'Em 20 min'], [60, 'Em 1 hora'], [60 * 24, 'Amanhã']].map(([m, n]) => `<button class="chip" onclick="lQ.value=isoDT(new Date(agoraMs()+${m}*6e4))">${n}</button>`).join('')}</div>
  <label>Tarefa (opcional)</label><select id="lK"><option value="">—</option>${raiz().filter(aberta).map(t => `<option value="${t.id}" ${t.id === tid ? 'selected' : ''}>${esc(t.t)}</option>`).join('')}</select>
  <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarLembrete()">Criar lembrete</button></div>`);
}
function salvarLembrete() { const txt = lT.value.trim(); if (!txt) return lT.focus(); const q = parse(lQ.value || isoDT(agora())).getTime(); const l = { id: ++S.csq, txt, para: +lP.value, quando: q, tid: +lK.value || null, feito: false, por: eu }; fecharModal(); mudar(`Lembrete para ${quando(q)}`, () => { S.lembretes.push(l); }); setTimeout(() => { if (verificar()) render(); }, 50); }

// ===== nova tarefa rápida =====
function novaTarefa() {
  if (!podeEditar()) return mudar(null, () => {});
  const r = rota(); const lp = listaPadrao(r.a === 'e' || r.a === 'l' ? r : { a: '' });
  modal(`<h2>Nova tarefa</h2><label>Nome</label><input id="nT" placeholder="Ex.: Retornar orçamento da Clínica Bem Viver" onkeydown="if(event.key==='Enter')salvarNova()">
  <div class="grid" style="gap:10px"><div class="c6"><label>Lista</label><select id="nL">${optListas(lp)}</select></div><div class="c6"><label>Responsável</label><select id="nR"><option value="">Ninguém</option>${S.pessoas.map(p => `<option value="${p.id}" ${p.id === eu ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</select></div>
  <div class="c6"><label>Data final</label><input id="nP" type="date" value="${dRel(2)}"></div><div class="c6"><label>Prioridade</label><select id="nPr">${[1, 2, 3, 4].map(p => `<option value="${p}" ${p === 3 ? 'selected' : ''}>${PRI[p].n}</option>`).join('')}</select></div></div>
  <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarNova()">Criar tarefa</button></div>`);
}
function salvarNova() { const v = nT.value.trim(); if (!v) return nT.focus(); const d = { t: v, l: +nL.value, resp: nR.value === '' ? [] : [+nR.value], prazo: nP.value, pri: +nPr.value }; fecharModal(); let id; mudar('Tarefa criada', () => { id = criarTarefa(d).id; }); }
