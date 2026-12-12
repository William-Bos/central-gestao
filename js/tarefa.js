// ===== seletores rápidos (usados na lista, no quadro e na tarefa) =====
function proximoStatus(t) { const st = espDe(t).status.filter(s => s.g !== 'fechado'); const i = st.findIndex(s => s.n === t.s); return st[Math.min(i + 1, st.length - 1)]?.n; }
function pedeRegistro(t, novo) {
  const g = espDe(t).status.find(s => s.n === novo)?.g;
  return S.autos.find(a => a.on && a.gat.t === 'status' && a.acoes.some(x => x.t === 'registro') && localOk(a, t) && (!a.gat.para || a.gat.para === novo || a.gat.para === 'g:' + g) && a.conds.every(c => condOk(c, t)));
}
async function trocarStatus(id, novo) {
  const t = T(id); if (!t || t.s === novo) return;
  if (!podeEditar()) return mudar(null, () => {});
  let res = null; const regra = pedeRegistro(t, novo);
  if (regra) { res = await perguntar('Registre o resultado antes de concluir', { texto: `Automação "${regra.nome}" · ${t.t}`, ph: 'Ex.: cliente aprovou, volta dia 20', longo: true, ok: 'Registrar e concluir' }); if (!res) { toast('Para concluir, registre o resultado'); return; } }
  mudar(`Status: ${novo}`, () => {
    if (res) { t.res = res; ATOR = 'robo'; hist(t, `registrou o resultado: <b>${esc(res)}</b>`); ATOR = null; comentar(t, `📝 Resultado: ${res}`); }
    setStatus(t, novo);
  });
}
const concluir = id => { const t = T(id); if (!aberta(t)) return trocarStatus(id, statusPor(espDe(t), 'nao').n); trocarStatus(id, statusPor(espDe(t), 'feito').n); };
function pickStatus(el, id) {
  const t = T(id); const e = espDe(t);
  abrirPop(el, Object.entries(GRUPOS).map(([g, n]) => { const ss = e.status.filter(s => s.g === g); return ss.length ? `<div class="gt">${n}</div>` + ss.map(s => `<button class="op" onclick="fecharPop();trocarStatus(${id},'${esc(s.n)}')"><span class="dot" style="background:${s.c}"></span>${esc(s.n)}${s.n === t.s ? ' ✓' : ''}</button>`).join('') : ''; }).join(''));
}
function pickPessoas(el, id) {
  const t = T(id);
  const html = () => `<div class="gt">Responsáveis</div>` + S.pessoas.map(p => `<button class="op" onclick="mudar(null,()=>{const t=T(${id});t.resp.includes(${p.id})?remResp(t,${p.id}):addResp(t,${p.id})});POP.innerHTML=window._pp()">${av(p.id)}<span class="f1">${esc(p.n)}</span>${t.resp.includes(p.id) ? '✓' : ''}</button>`).join('');
  window._pp = () => { const t2 = T(id); return `<div class="gt">Responsáveis</div>` + S.pessoas.map(p => `<button class="op" onclick="mudar(null,()=>{const t=T(${id});t.resp.includes(${p.id})?remResp(t,${p.id}):addResp(t,${p.id})});POP.innerHTML=window._pp()">${av(p.id)}<span class="f1">${esc(p.n)}</span>${t2.resp.includes(p.id) ? '✓' : ''}</button>`).join(''); };
  abrirPop(el, html());
}
function pickPri(el, id) { abrirPop(el, `<div class="gt">Prioridade</div>` + [1, 2, 3, 4].map(p => `<button class="op" onclick="fecharPop();mudar('Prioridade: ${PRI[p].n}',()=>setPri(T(${id}),${p}))"><span style="color:${PRI[p].c}">⚑</span>${PRI[p].n}</button>`).join('') + `<button class="op" onclick="fecharPop();mudar(null,()=>setPri(T(${id}),0))">⊘ Sem prioridade</button>`); }
function pickData(el, id, campo = 'prazo') {
  const t = T(id); const v = t[campo] || '';
  const r = (n, lb) => `<button class="op" onclick="fecharPop();mudar('Data alterada',()=>setPrazo(T(${id}),dRel(${n}),'${campo}'))">${lb}<span class="mu" style="margin-left:auto">${fmtData(dRel(n))}</span></button>`;
  abrirPop(el, `<div class="gt">${campo === 'prazo' ? 'Data final' : 'Data de início'}</div>${r(0, 'Hoje')}${r(1, 'Amanhã')}${r(7, 'Semana que vem')}${r(14, '2 semanas')}
   <div style="padding:6px 9px;display:flex;gap:6px"><input type="date" id="pdD" value="${soData(v)}" style="flex:1"><input type="time" id="pdH" value="${temHora(v) ? v.slice(11, 16) : ''}" style="width:96px"></div>
   <div style="display:flex;gap:6px;padding:0 9px 6px"><button class="btn sm" onclick="const d=pdD.value,h=pdH.value;fecharPop();mudar('Data alterada',()=>setPrazo(T(${id}),d?(h?d+'T'+h:d):'','${campo}'))">Aplicar</button><button class="btn gh sm" onclick="fecharPop();mudar('Data removida',()=>setPrazo(T(${id}),'','${campo}'))">Remover</button></div>`, 260);
}
function pickTags(el, id) {
  const t = T(id);
  window._pt = () => { const t2 = T(id); return `<div class="gt">Etiquetas</div><div style="padding:4px 9px"><input placeholder="Nova etiqueta + Enter" onkeydown="if(event.key==='Enter'&&this.value.trim()){const v=this.value;mudar(null,()=>addTag(T(${id}),v));POP.innerHTML=window._pt();POP.querySelector('input').focus()}"></div>` + Object.keys(S.etiquetas).map(n => `<button class="op" onclick="mudar(null,()=>{const t=T(${id});t.tags.includes('${esc(n)}')?remTag(t,'${esc(n)}'):addTag(t,'${esc(n)}')});POP.innerHTML=window._pt()"><span class="etq" style="background:${corTag(n)}">${esc(n)}</span><span class="f1"></span>${t2.tags.includes(n) ? '✓' : ''}</button>`).join(''); };
  abrirPop(el, window._pt(), 240);
}
function pickLista(el, id) { abrirPop(el, S.espacos.map(e => `<div class="gt">${esc(e.n)}</div>` + S.listas.filter(l => l.e === e.id).map(l => `<button class="op" onclick="fecharPop();mudar('Tarefa movida',()=>mover(T(${id}),${l.id}))"><span class="dot" style="background:${e.c}"></span>${esc(l.n)}</button>`).join('')).join('')); }

// ===== painel da tarefa =====
let ABERTA = null, ABA_T = 'tudo';
function abrirTarefa(id) { ABERTA = id; history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/\/t\d+$/, '') + `/t${id}`); desenharTarefa(); }
function fecharTarefa() { ABERTA = null; document.getElementById('drawer').classList.remove('on'); history.replaceState(null, '', location.hash.replace(/\/t\d+$/, '') || '#inicio'); }
function desenharTarefa() {
  const dr = document.getElementById('drawer'); const t = T(ABERTA);
  if (!t || t.arq) { dr.classList.remove('on'); return; }
  const e = espDe(t), s = stInfo(t), l = L(t.l);
  const ss = subsDe(t), its = t.chk.flatMap(c => c.itens);
  const nx = proximoStatus(t);
  const campos = e.campos.map(c => `<div class="lb">${esc(c.n)}</div><div>${campoInput(t, c)}</div>`).join('');
  const blq = (t.dep || []).map(T).filter(Boolean), blk = ativas().filter(x => (x.dep || []).includes(t.id));
  const feed = [...t.hist.map(h => ({ ...h, k: 'h' })), ...t.coments.map(c => ({ ...c, k: 'c' }))].sort((a, b) => a.h - b.h).filter(x => ABA_T === 'tudo' || (ABA_T === 'com' ? x.k === 'c' : x.k === 'h'));
  const autor = a => a === 'robo' ? '<span class="av" style="background:#6b7086">⚡</span> Robô' : `${av(a)} ${esc(P(a).n)}`;
  dr.innerHTML = `<div class="dh"><span class="dot" style="background:${e.c}"></span><span class="mu">${esc(e.n)} /</span><button class="inl" data-pop onclick="pickLista(this,${t.id})">${esc(l.n)} ▾</button>${t.pai ? `<span class="mu">/</span><a href="#" onclick="abrirTarefa(${t.pai});return false">${esc(T(t.pai)?.t || '')}</a>` : ''}<span class="mu">· #${t.id}</span><span class="sp"></span>
   <button class="btn gh sm" onclick="navigator.clipboard?.writeText(location.href);toast('Link copiado')">🔗 Link</button><button class="btn gh sm" onclick="duplicarT(${t.id})">⧉ Duplicar</button><button class="btn gh sm" onclick="mudar('Tarefa arquivada',()=>{const t=T(${t.id});t.arq=true;hist(t,'arquivou a tarefa')});fecharTarefa()">Arquivar</button><button class="btn gh sm" onclick="fecharTarefa()">✕</button></div>
  <div class="db"><div class="dm">
   <input class="ttl" value="${esc(t.t)}" ${podeEditar() ? '' : 'readonly'} onchange="const v=this.value.trim();if(v)mudar(null,()=>{const t=T(${t.id});hist(t,'renomeou para <b>'+esc(v)+'</b>');t.t=v})">
   <div class="props">
    <div class="lb">◉ Status</div><div><span class="stp"><button data-pop style="background:${s.c}" onclick="pickStatus(this,${t.id})">${esc(t.s)} ▾</button>${aberta(t) && nx && nx !== t.s ? `<button style="background:${s.c}" title="Próximo status: ${esc(nx)}" onclick="trocarStatus(${t.id},'${esc(nx)}')">▸</button>` : ''}<button style="background:${aberta(t) ? s.c : 'var(--ok)'}" title="${aberta(t) ? 'Concluir' : 'Reabrir'}" onclick="concluir(${t.id})">✓</button></span> <span class="mu" style="font-size:12px">há ${diasStatus(t)} dia${diasStatus(t) === 1 ? '' : 's'} neste status</span></div>
    <div class="lb">👤 Responsáveis</div><div><button class="inl" data-pop onclick="pickPessoas(this,${t.id})">${avs(t.resp)} ${t.resp.length ? '' : '<span class="mu">Ninguém</span>'}</button></div>
    <div class="lb">📅 Datas</div><div><button class="inl" data-pop onclick="pickData(this,${t.id},'ini')">${t.ini ? fmtData(t.ini) : '<span class="mu">Início</span>'}</button> → <button class="inl" data-pop onclick="pickData(this,${t.id})">${chipData(t)}</button></div>
    <div class="lb">⚑ Prioridade</div><div><button class="inl" data-pop onclick="pickPri(this,${t.id})">${t.pri ? `<span style="color:${PRI[t.pri].c}">⚑</span> ${PRI[t.pri].n}` : '<span class="mu">Nenhuma</span>'}</button></div>
    <div class="lb">🏷 Etiquetas</div><div><button class="inl" data-pop onclick="pickTags(this,${t.id})">${tagsHtml(t) || '<span class="mu">Adicionar</span>'}</button></div>
    <div class="lb">↻ Recorrência</div><div><select onchange="mudar('Recorrência salva',()=>{const t=T(${t.id});t.rec=this.value?{freq:this.value,n:1}:null;hist(t,this.value?'definiu recorrência <b>'+this.selectedOptions[0].text+'</b>':'removeu a recorrência')})"><option value="">Não repete</option>${[['dia', 'Todo dia'], ['semana', 'Toda semana'], ['mes', 'Todo mês']].map(([k, n]) => `<option value="${k}" ${t.rec?.freq === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="lb">👁 Observadores</div><div>${avs(t.obs)}</div>
    ${campos}
   </div>
   ${t.res ? `<div class="w" style="background:var(--pl);border:0;margin-bottom:10px"><b>📝 Resultado registrado:</b> ${esc(t.res)}</div>` : ''}
   <textarea rows="3" placeholder="Descrição" ${podeEditar() ? '' : 'readonly'} onchange="const v=this.value;mudar(null,()=>{const t=T(${t.id});t.desc=v;hist(t,'atualizou a descrição')})">${esc(t.desc)}</textarea>
   ${t.pai ? '' : `<div class="blk"><h4>Subtarefas <span class="mu">${ss.filter(x => !aberta(x)).length}/${ss.length}</span>${ss.length ? `<span class="prg"><b style="width:${ss.length ? ss.filter(x => !aberta(x)).length / ss.length * 100 : 0}%"></b></span>` : ''}</h4>
    ${ss.map(x => `<div class="it ${aberta(x) ? '' : 'done'}"><button class="chk ${aberta(x) ? '' : 'on'}" onclick="concluir(${x.id})"></button><span class="f1 tt" style="cursor:pointer" onclick="abrirTarefa(${x.id})">${esc(x.t)}</span>${stPill(x)}<button class="inl" data-pop onclick="pickPessoas(this,${x.id})">${avs(x.resp)}</button><button class="inl" data-pop onclick="pickData(this,${x.id})">${chipData(x)}</button></div>`).join('')}
    <input placeholder="+ Nova subtarefa (Enter)" style="width:100%;margin-top:4px" onkeydown="if(event.key==='Enter'&&this.value.trim()){const v=this.value.trim();mudar('Subtarefa criada',()=>criarTarefa({t:v,l:${t.l},pai:${t.id},resp:[...T(${t.id}).resp]}))}"></div>`}
   <div class="blk"><h4>Checklists ${its.length ? `<span class="mu">${its.filter(i => i.ok).length}/${its.length}</span>` : ''}<span class="sp"></span><button class="btn gh sm" onclick="novaChk(${t.id})">+ Checklist</button></h4>
    ${t.chk.map((c, ci) => `<div style="margin-bottom:10px"><div style="font-weight:600;font-size:13px;margin-bottom:4px;display:flex">${esc(c.n)}<span class="sp"></span><button class="inl mu" onclick="mudar(null,()=>{const t=T(${t.id});hist(t,'removeu a checklist <b>${esc(c.n)}</b>');t.chk.splice(${ci},1)})">🗑</button></div>
     ${c.itens.map((i, ii) => `<div class="it ${i.ok ? 'done' : ''}"><button class="chk ${i.ok ? 'on' : ''}" onclick="marcarItem(${t.id},${ci},${ii})"></button><span class="f1 tt">${esc(i.t)}</span>${i.r != null ? av(i.r) : ''}</div>`).join('')}
     <input placeholder="+ Item (Enter)" style="width:100%" onkeydown="if(event.key==='Enter'&&this.value.trim()){const v=this.value.trim();mudar(null,()=>{const t=T(${t.id});t.chk[${ci}].itens.push({t:v,ok:false,r:null});hist(t,'adicionou <b>'+esc(v)+'</b> na checklist')})}"></div>`).join('')}</div>
   <div class="blk"><h4>Dependências</h4>
    ${blq.map(x => `<div class="it"><span style="color:var(--wa)">⚠</span><span class="f1">Bloqueada por <a href="#" onclick="abrirTarefa(${x.id});return false">${esc(x.t)}</a></span>${stPill(x)}<button class="inl mu" onclick="mudar(null,()=>{const t=T(${t.id});t.dep=t.dep.filter(d=>d!==${x.id});hist(t,'removeu a dependência')})">✕</button></div>`).join('')}
    ${blk.map(x => `<div class="it"><span style="color:var(--er)">⛔</span><span class="f1">Esta tarefa bloqueia <a href="#" onclick="abrirTarefa(${x.id});return false">${esc(x.t)}</a></span>${stPill(x)}</div>`).join('')}
    <select onchange="if(this.value)mudar('Dependência adicionada',()=>{const t=T(${t.id});t.dep.push(+this.value);hist(t,'agora está <b>bloqueada por</b> '+esc(T(+this.value).t))})"><option value="">+ Esta tarefa está bloqueada por…</option>${raiz().filter(x => x.id !== t.id && aberta(x) && !(t.dep || []).includes(x.id)).map(x => `<option value="${x.id}">${esc(x.t)}</option>`).join('')}</select></div>
  </div>
  <div class="da"><div class="tabs">${[['tudo', 'Tudo'], ['com', `Comentários (${t.coments.length})`], ['hist', 'Atividade']].map(([k, n]) => `<button class="${ABA_T === k ? 'on' : ''}" onclick="ABA_T='${k}';desenharTarefa()">${n}</button>`).join('')}</div>
   <div class="feed" id="feed">${feed.map(x => x.k === 'c' ? `<div class="cm"><div class="who">${autor(x.a)}<span class="mu" style="font-weight:400;margin-left:auto">${quando(x.h)}</span></div>${esc(x.txt).replace(/@([A-ZÀ-Ú][\wÀ-ú]+(?: [A-ZÀ-Ú][\wÀ-ú]+)?)/g, '<span class="mention">@$1</span>')}</div>` : `<div class="hi">${x.a === 'robo' ? '⚡ <b>Robô</b>' : `<b>${esc(nome1(x.a))}</b>`} ${x.txt} <span style="float:right">${quando(x.h)}</span></div>`).join('')}</div>
   <div class="cbox"><textarea id="ctx" rows="2" placeholder="Comentar… use @Nome para mencionar (Ctrl+Enter envia)" onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey))enviarComentario(${t.id})"></textarea>
   <div style="display:flex;gap:6px;margin-top:6px;align-items:center;flex-wrap:wrap">${S.pessoas.slice(0, 7).map(p => `<button class="chip" style="padding:2px 8px" onclick="ctx.value+='@${esc(p.n)} ';ctx.focus()">@${esc(nome1(p.id))}</button>`).join('')}<span class="sp"></span><button class="btn sm" onclick="enviarComentario(${t.id})">Enviar</button></div></div></div></div>`;
  dr.classList.add('on');
  const f = document.getElementById('feed'); f.scrollTop = f.scrollHeight;
}
function campoInput(t, c) {
  const v = t.campos[c.id] ?? '';
  const on = `onchange="mudar(null,()=>setCampo(T(${t.id}),espDe(T(${t.id})).campos.find(x=>x.id==='${c.id}'),${c.tipo === 'numero' || c.tipo === 'dinheiro' ? '+this.value' : c.tipo === 'caixa' ? 'this.checked' : 'this.value'}))"`;
  if (c.tipo === 'lista') return `<select ${on}><option value=""></option>${(c.op || []).map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (c.tipo === 'caixa') return `<input type="checkbox" ${v ? 'checked' : ''} ${on}>`;
  if (c.tipo === 'pessoas') return `<select ${on.replace('this.value', '+this.value')}><option value=""></option>${S.pessoas.map(p => `<option value="${p.id}" ${+v === p.id && v !== '' ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</select>`;
  const tipo = { numero: 'number', dinheiro: 'number', data: 'date', email: 'email', telefone: 'tel' }[c.tipo] || 'text';
  return `<input type="${tipo}" value="${esc(v)}" ${c.tipo === 'dinheiro' ? 'placeholder="R$" step="0.01"' : ''} style="width:100%" ${on}>`;
}
function enviarComentario(id) { const el = document.getElementById('ctx'); const v = el.value.trim(); if (!v) return; mudar(null, () => comentar(T(id), v)); }
function marcarItem(id, ci, ii) {
  mudar(null, () => { const t = T(id); const i = t.chk[ci].itens[ii]; i.ok = !i.ok; hist(t, `${i.ok ? 'marcou' : 'desmarcou'} <b>${esc(i.t)}</b> na checklist`); const all = t.chk.flatMap(c => c.itens); if (i.ok && all.length && all.every(x => x.ok)) emitir('checklists', t, {}); });
}
async function novaChk(id) { const n = await perguntar('Nova checklist', { ph: 'Ex.: Antes de sair', ok: 'Criar' }); if (n) mudar('Checklist criada', () => { const t = T(id); t.chk.push({ id: ++S.csq, n, itens: [] }); hist(t, `criou a checklist <b>${esc(n)}</b>`); }); }
function duplicarT(id) {
  mudar('Tarefa duplicada', () => {
    const o = T(id); const c = structuredClone(o); c.id = ++S.seq; c.t = o.t + ' (cópia)'; c.criada = c.atual = c.stDesde = agoraMs(); c.hist = [{ h: agoraMs(), a: eu, txt: `duplicou a partir de <b>${esc(o.t)}</b>` }]; c.coments = []; S.tarefas.push(c);
    subsDe(o).forEach(s => { const cs = structuredClone(s); cs.id = ++S.seq; cs.pai = c.id; cs.hist = [{ h: agoraMs(), a: eu, txt: 'duplicada' }]; S.tarefas.push(cs); });
    setTimeout(() => abrirTarefa(c.id), 30);
  });
}
