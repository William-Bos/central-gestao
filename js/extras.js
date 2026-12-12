// ===== painéis =====
let EDIT_P = false;
const CATALOGO = {
  'Números': { contagem: 'Contagem de tarefas', calculo: 'Cálculo (soma de um campo)', leads_total: 'Total de leads' },
  'Gráficos': { leads_canal: 'Leads por canal', concluidas_dia: 'Concluídas por dia', pizza_status: 'Tarefas por status', prioridades: 'Tarefas por prioridade', etiquetas: 'Uso de etiquetas' },
  'Pessoas': { por_responsavel: 'Tarefas por pessoa', carga: 'Carga de trabalho' },
  'Tabelas': { atencao: 'Precisa de atenção', proximas: 'Prazo nos próximos 7 dias', lista_tarefas: 'Lista de tarefas' },
  'Outros': { agenda: 'Agenda da semana', notas: 'Notas', embed: 'Inserir página (URL)' },
};
const FILTROS = { abertas: 'Abertas', atrasadas: 'Atrasadas', paradas: 'Paradas há 3+ dias', concluidas7: 'Concluídas em 7 dias', sem_resp: 'Sem responsável', urgentes: 'Urgentes' };
function fonte(cfg) { return raiz().filter(t => !cfg.e || L(t.l).e === +cfg.e); }
function filtrar(ts, f) { return ({ abertas: ts.filter(aberta), atrasadas: ts.filter(atrasada), paradas: ts.filter(parada), concluidas7: ts.filter(t => !aberta(t) && t.fechada > agoraMs() - 7 * DIA), sem_resp: ts.filter(t => aberta(t) && !t.resp.length), urgentes: ts.filter(t => aberta(t) && t.pri === 1) })[f] || ts; }
let DRILL = {};
const drill = (k, tit, ts) => { DRILL[k] = [tit, ts.map(t => t.id)]; return `onclick="verLista(DRILL['${k}'][0],DRILL['${k}'][1].map(T))"`; };
function cartao(c) {
  const cfg = c.cfg, ts = fonte(cfg), k = 'c' + c.id;
  switch (c.tipo) {
    case 'contagem': { const x = filtrar(ts, cfg.filtro); const ruim = ['atrasadas', 'paradas', 'sem_resp', 'urgentes'].includes(cfg.filtro); return `<div class="kpi" style="cursor:pointer" ${drill(k, cfg.titulo, x)}><div class="v" style="${ruim && x.length ? 'color:var(--er)' : ''}">${x.length}</div><div class="s ${ruim && x.length ? 'r' : ''}">${FILTROS[cfg.filtro]}${cfg.e ? ' · ' + esc(E(+cfg.e).n) : ''}</div><div class="bar"><b style="width:${Math.min(100, x.length / Math.max(1, ts.length) * 100)}%;background:${ruim ? 'var(--er)' : 'var(--p)'}"></b></div></div>`; }
    case 'calculo': { const camp = cfg.campo; const x = ts.filter(t => (!cfg.grupo || grupo(t) === cfg.grupo) && t.campos[camp] != null && t.campos[camp] !== ''); const soma = x.reduce((s, t) => s + (+t.campos[camp] || 0), 0); return `<div class="kpi" style="cursor:pointer" ${drill(k, cfg.titulo, x)}><div class="v">${moeda(soma)}</div><div class="s">${cfg.meta ? `${Math.round(soma / cfg.meta * 100)}% da meta de ${moeda(cfg.meta)}` : `${x.length} tarefas`}</div><div class="bar"><b style="width:${cfg.meta ? Math.min(100, soma / cfg.meta * 100) : 100}%;background:var(--p)"></b></div></div>`; }
    case 'leads_total': { const n = S.integ.reduce((s, i) => s + i.leads, 0); return `<div class="kpi"><div class="v">${n}</div><div class="s">${S.integ.filter(i => i.on).length} canais conectados</div><div class="bar"><b style="width:72%;background:#e85d9c"></b></div></div>`; }
    case 'leads_canal': { const ch = S.integ, mx = Math.max(...ch.map(c => c.leads)) * 1.15; let s = `<svg width="100%" viewBox="0 0 520 190">`; [0, .5, 1].forEach(f => { const y = 160 - f * 140; s += `<line x1="30" x2="515" y1="${y}" y2="${y}" style="stroke:var(--gr)"/><text x="24" y="${y + 4}" font-size="10" fill="#9aa0b4" text-anchor="end">${Math.round(f * mx)}</text>`; }); ch.forEach((c, i) => { const x = 46 + i * (470 / ch.length), h = c.leads / mx * 140; s += `<rect x="${x}" y="${160 - h}" width="44" height="${h}" rx="5" fill="${c.c}"><title>${c.n}: ${c.leads}</title></rect><text x="${x + 22}" y="${154 - h}" font-size="11" font-weight="700" text-anchor="middle" style="fill:var(--tx)">${c.leads}</text><text x="${x + 22}" y="178" font-size="10.5" text-anchor="middle" fill="#7a7f94">${c.n}</text>`; }); return s + '</svg>'; }
    case 'concluidas_dia': { const N = 14, v = Array.from({ length: N }, (_, i) => { const d0 = hojeD().getTime() - (N - 1 - i) * DIA; return ts.filter(t => t.fechada >= d0 && t.fechada < d0 + DIA).length; }); const mx = Math.max(3, ...v); const pts = v.map((n, i) => [30 + i * (380 / (N - 1)), 150 - n / mx * 125]); return `<svg width="100%" viewBox="0 0 420 175"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#16a06b" stroke-width="2.5"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" style="fill:var(--sf)" stroke="#16a06b" stroke-width="2"><title>${v[i]} concluídas</title></circle>${i % 2 === 1 ? `<text x="${p[0]}" y="168" font-size="9.5" fill="#7a7f94" text-anchor="middle">${new Date(hojeD().getTime() - (N - 1 - i) * DIA).getDate()}</text>` : ''}`).join('')}<line x1="30" x2="410" y1="150" y2="150" style="stroke:var(--gr)"/></svg>`; }
    case 'pizza_status': { const gs = ['nao', 'ativo', 'feito'].map(g => [g, ts.filter(t => grupo(t) === g)]); const tot = gs.reduce((s, [, a]) => s + a.length, 0) || 1; const cor = { nao: '#9aa0b4', ativo: '#4aa3ff', feito: '#16a06b' }; let ang = 0; const arcs = gs.map(([g, a]) => { const f = a.length / tot, a0 = ang, a1 = ang + f * Math.PI * 2; ang = a1; const p = (r, an) => [60 + r * Math.sin(an), 60 - r * Math.cos(an)]; const [x0, y0] = p(50, a0), [x1, y1] = p(50, a1 - .0001); DRILL[k + g] = [GRUPOS[g], a.map(t => t.id)]; return `<path d="M${x0},${y0} A50,50 0 ${f > .5 ? 1 : 0} 1 ${x1},${y1}" stroke="${cor[g]}" stroke-width="18" fill="none" style="cursor:pointer" onclick="verLista(DRILL['${k + g}'][0],DRILL['${k + g}'][1].map(T))"><title>${GRUPOS[g]}: ${a.length}</title></path>`; }).join(''); return `<div style="display:flex;align-items:center;gap:10px"><svg width="120" height="120" viewBox="0 0 120 120">${arcs}<text x="60" y="66" text-anchor="middle" font-size="18" font-weight="700" style="fill:var(--tx)">${tot}</text></svg><div style="font-size:12px">${gs.map(([g, a]) => `<div><span class="dot" style="background:${cor[g]}"></span> ${GRUPOS[g]} <b>${a.length}</b></div>`).join('')}</div></div>`; }
    case 'prioridades': case 'etiquetas': { const ab = ts.filter(aberta); const itens = c.tipo === 'prioridades' ? [1, 2, 3, 4].map(p => [PRI[p].n, PRI[p].c, ab.filter(t => t.pri === p)]) : Object.keys(S.etiquetas).map(n => [n, corTag(n), ab.filter(t => t.tags.includes(n))]).filter(x => x[2].length); const mx = Math.max(1, ...itens.map(x => x[2].length)); return itens.map(([n, cor, a], i) => `<div class="hb" ${drill(k + i, n, a)} style="display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer"><span style="width:70px;font-size:12px" class="ell">${esc(n)}</span><div class="f1" style="height:10px;background:var(--sf2);border-radius:4px;overflow:hidden"><b style="display:block;height:100%;width:${a.length / mx * 100}%;background:${cor}"></b></div><b style="width:20px;text-align:right">${a.length}</b></div>`).join('') || '<div class="mu">Nada</div>'; }
    case 'por_responsavel': { const pp = S.pessoas.map(p => { const m = ts.filter(t => aberta(t) && t.resp.includes(p.id)); return { p, m, a: m.filter(atrasada).length, pa: m.filter(parada).length, e: m.filter(t => !atrasada(t) && !parada(t)).length }; }); const mx = Math.max(1, ...pp.map(x => x.m.length)); return pp.map(x => `<div ${drill(k + x.p.id, 'Abertas · ' + x.p.n, x.m)} style="display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer">${av(x.p.id)}<span style="width:64px" class="ell">${esc(nome1(x.p.id))}</span><div class="f1" style="height:11px;background:var(--sf2);border-radius:4px;overflow:hidden;display:flex"><b style="width:${x.a / mx * 100}%;background:var(--er)"></b><b style="width:${x.pa / mx * 100}%;background:var(--wa)"></b><b style="width:${x.e / mx * 100}%;background:#c9c1ff"></b></div><b style="width:20px;text-align:right">${x.m.length}</b></div>`).join('') + `<div class="mu" style="font-size:11px;display:flex;gap:12px;margin-top:6px"><span><span class="dot" style="background:var(--er)"></span> Atrasadas</span><span><span class="dot" style="background:var(--wa)"></span> Paradas 3+ dias</span><span><span class="dot" style="background:#c9c1ff"></span> Em dia</span></div>`; }
    case 'carga': return S.pessoas.map(p => { const n = ts.filter(t => aberta(t) && t.resp.includes(p.id)).length; return `<div class="row">${av(p.id)}<span class="f1">${esc(p.n)}</span><b style="color:${n > 6 ? 'var(--er)' : 'inherit'}">${n}</b></div>`; }).join('');
    case 'atencao': { const x = ts.filter(t => atrasada(t) || parada(t)).sort((a, b) => (a.prazo || '').localeCompare(b.prazo || '')).slice(0, 7); return x.map(t => `<div class="row clk" onclick="abrirTarefa(${t.id})"><span class="st" style="background:${atrasada(t) ? 'var(--er)' : 'var(--wa)'}">${atrasada(t) ? 'atrasada' : 'parada'}</span><span class="f1 ell">${esc(t.t)}</span><span class="mu hide-m" style="font-size:12px">${atrasada(t) ? 'venceu ' + fmtData(t.prazo).toLowerCase() : diasStatus(t) + ' dias sem mudar'}</span>${avs(t.resp)}</div>`).join('') || '<div class="empty">Nada parado. 🎉</div>'; }
    case 'proximas': { const x = ts.filter(t => aberta(t) && t.prazo && soData(t.prazo) >= hoje() && soData(t.prazo) <= dRel(7)).sort((a, b) => a.prazo.localeCompare(b.prazo)).slice(0, 8); return x.map(t => `<div class="row clk" onclick="abrirTarefa(${t.id})"><span class="f1 ell">${esc(t.t)}</span>${chipData(t)}${avs(t.resp)}</div>`).join('') || '<div class="mu">Nada</div>'; }
    case 'lista_tarefas': { const x = filtrar(ts, cfg.filtro || 'abertas').slice(0, 10); return x.map(t => `<div class="row clk" onclick="abrirTarefa(${t.id})">${stPill(t)}<span class="f1 ell">${esc(t.t)}</span>${chipData(t)}</div>`).join('') || '<div class="mu">Nada</div>'; }
    case 'agenda': { const s0 = isoD(semanaIni()), s1 = isoD(new Date(semanaIni().getTime() + 6 * DIA)); const x = S.compromissos.filter(e => e.data >= s0 && e.data <= s1).sort((a, b) => (a.data + pad(a.h)).localeCompare(b.data + pad(b.h))).slice(0, 7); return x.map(e => `<div class="row"><span class="mu" style="width:64px">${DSEM[parse(e.data).getDay()]} ${parse(e.data).getDate()}</span><b style="width:44px">${pad(e.h)}:00</b><span class="f1 ell">${esc(e.t)}</span>${av(e.r)}</div>`).join('') || '<div class="mu">Sem compromissos</div>'; }
    case 'notas': return `<textarea rows="5" style="border:0;background:var(--hv)" onchange="mudar(null,()=>{PAINEL().cards.find(c=>c.id===${c.id}).cfg.txt=this.value})" placeholder="Anotações da gerente…">${esc(cfg.txt || '')}</textarea>`;
    case 'embed': return cfg.url ? `<iframe src="${esc(cfg.url)}" style="width:100%;height:220px;border:0;border-radius:8px"></iframe>` : '<div class="mu">Configure a URL</div>';
  }
  return '';
}
const PAINEL = () => S.paineis.find(p => p.id === rota().b) || S.paineis[0];
function telaPainel() {
  const p = PAINEL(); DRILL = {};
  return `<div class="toolbar"><span class="live">atualização automática</span><span class="mu">· clique em um gráfico para ver as tarefas</span><span class="sp"></span>${EDIT_P ? `<button class="btn gh" onclick="renomearPainel()">Renomear</button>${S.paineis.length > 1 ? '<button class="btn gh" onclick="excluirPainel()">Excluir painel</button>' : ''}<button class="btn gh" onclick="addCartao()">+ Adicionar cartão</button>` : ''}<button class="btn ${EDIT_P ? '' : 'gh'}" onclick="EDIT_P=!EDIT_P;render()">${EDIT_P ? 'Concluir edição' : '✎ Editar painel'}</button></div>
  <div class="grid">${p.cards.map((c, i) => `<div class="w c${c.w}"><h3><span style="color:var(--tx);font-size:13.5px;font-weight:600">${esc(c.cfg.titulo || '')}</span>${EDIT_P ? `<span style="display:flex;gap:2px"><button class="inl" title="Mover para trás" onclick="moverCartao(${i},-1)">←</button><button class="inl" title="Mover para frente" onclick="moverCartao(${i},1)">→</button><button class="inl" title="Largura" onclick="larguraCartao(${i})">⇔</button><button class="inl" title="Configurar" onclick="addCartao(${c.id})">⚙</button><button class="inl" title="Remover" onclick="mudar('Cartão removido',()=>PAINEL().cards.splice(${i},1))">✕</button></span>` : ''}</h3>${cartao(c)}</div>`).join('') || '<div class="w c12 empty">Painel vazio. Clique em "Editar painel" e adicione cartões.</div>'}</div>`;
}
function moverCartao(i, d) { mudar(null, () => { const c = PAINEL().cards; const j = i + d; if (j < 0 || j >= c.length) return false; c.splice(j, 0, c.splice(i, 1)[0]); }); }
function larguraCartao(i) { mudar(null, () => { const c = PAINEL().cards[i]; const ws = [3, 4, 5, 6, 7, 8, 12]; c.w = ws[(ws.indexOf(c.w) + 1) % ws.length]; }); }
async function renomearPainel() { const n = await perguntar('Nome do painel', { v: PAINEL().n }); if (n) mudar('Painel renomeado', () => { PAINEL().n = n; }); }
async function excluirPainel() { if (await confirmar('Excluir este painel?', 'Excluir')) { const id = PAINEL().id; mudar('Painel excluído', () => { S.paineis = S.paineis.filter(p => p.id !== id); }); location.hash = '#painel/' + S.paineis[0].id; } }
async function novoPainel() { const n = await perguntar('Novo painel', { ph: 'Ex.: Vendas da semana', ok: 'Criar' }); if (!n) return; let id; mudar('Painel criado', () => { id = ++S.csq; S.paineis.push({ id, n, cards: [] }); }); EDIT_P = true; location.hash = '#painel/' + id; }
function addCartao(cid) {
  const c = cid ? PAINEL().cards.find(x => x.id === cid) : null;
  window._cfg = c ? structuredClone(c) : { tipo: 'contagem', w: 3, cfg: { titulo: 'Contagem de tarefas', filtro: 'abertas' } };
  const desenhar = () => {
    const x = window._cfg, cf = x.cfg;
    const extra = { contagem: `<label>Mostrar</label><select onchange="_cfg.cfg.filtro=this.value">${optsObj(FILTROS, cf.filtro)}</select>`, lista_tarefas: `<label>Mostrar</label><select onchange="_cfg.cfg.filtro=this.value">${optsObj(FILTROS, cf.filtro)}</select>`, calculo: `<label>Somar o campo</label><select onchange="_cfg.cfg.campo=this.value">${todosCampos().filter(c => ['dinheiro', 'numero'].includes(c.tipo)).map(c => `<option value="${c.id}" ${cf.campo === c.id ? 'selected' : ''}>${esc(c.n)} (${esc(c.e)})</option>`).join('')}</select><label>Só tarefas no grupo</label><select onchange="_cfg.cfg.grupo=this.value"><option value="">Todas</option>${optsObj(GRUPOS, cf.grupo)}</select><label>Meta (opcional)</label><input type="number" value="${cf.meta || ''}" onchange="_cfg.cfg.meta=+this.value||0">`, embed: `<label>URL</label><input value="${esc(cf.url || '')}" onchange="_cfg.cfg.url=this.value">` }[x.tipo] || '';
    modal(`<h2>${c ? 'Configurar cartão' : 'Adicionar cartão'}</h2><label>Tipo</label><select onchange="_cfg.tipo=this.value;_cfg.cfg.titulo=this.selectedOptions[0].text;if(this.value==='calculo'){_cfg.cfg.campo='valor';_cfg.cfg.grupo='feito'}if(['contagem','lista_tarefas'].includes(this.value))_cfg.cfg.filtro='abertas';window._dc()">${Object.entries(CATALOGO).map(([g, o]) => `<optgroup label="${g}">${optsObj(o, x.tipo)}</optgroup>`).join('')}</select>
    <label>Título</label><input value="${esc(cf.titulo || '')}" onchange="_cfg.cfg.titulo=this.value"><label>Fonte dos dados</label><select onchange="_cfg.cfg.e=this.value"><option value="">Todos os espaços</option>${S.espacos.map(e => `<option value="${e.id}" ${+cf.e === e.id ? 'selected' : ''}>${esc(e.n)}</option>`).join('')}</select>${extra}
    <label>Largura</label><select onchange="_cfg.w=+this.value">${[[3, 'Pequeno'], [4, 'Um terço'], [6, 'Metade'], [8, 'Dois terços'], [12, 'Inteiro']].map(([w, n]) => `<option value="${w}" ${x.w === w ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarCartao()">${c ? 'Salvar' : 'Adicionar'}</button></div>`);
  };
  window._dc = desenhar; desenhar();
}
function salvarCartao() { const x = window._cfg; fecharModal(); mudar(x.id ? 'Cartão salvo' : 'Cartão adicionado', () => { const cs = PAINEL().cards; if (x.id) cs[cs.findIndex(c => c.id === x.id)] = x; else { x.id = ++S.csq; cs.push(x); } }); }

// ===== agenda =====
let SEM_OFF = 0, AG_P = '';
function telaAgenda() {
  const s0 = new Date(semanaIni().getTime() + SEM_OFF * 7 * DIA);
  const dias = Array.from({ length: 5 }, (_, i) => isoD(new Date(s0.getTime() + i * DIA)));
  const nomes = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
  let h = `<div class="toolbar"><button class="btn gh sm" onclick="SEM_OFF--;render()">‹</button><b>${fmtD(dias[0])} a ${fmtD(dias[4])}</b><button class="btn gh sm" onclick="SEM_OFF++;render()">›</button><button class="btn gh sm" onclick="SEM_OFF=0;render()">Esta semana</button>
   <select onchange="AG_P=this.value;render()"><option value="">Agenda da equipe</option>${S.pessoas.map(p => `<option value="${p.id}" ${AG_P === String(p.id) ? 'selected' : ''}>Agenda de ${esc(p.n)}</option>`).join('')}</select><span class="sp"></span><span class="mu hide-m">Clique num horário vazio para marcar · arraste para remarcar</span><button class="btn" onclick="novoCompromisso()">+ Compromisso</button></div>
  <div style="overflow-x:auto"><div class="week" style="min-width:700px"><div class="hd" style="border-left:0"></div>${dias.map((d, i) => `<div class="hd ${d === hoje() ? 'hj' : ''}">${nomes[i]} ${parse(d).getDate()}</div>`).join('')}`;
  for (let hr = 7; hr <= 18; hr++) {
    h += `<div class="hr">${hr}:00</div>`;
    dias.forEach(d => {
      const e = S.compromissos.find(c => c.data === d && c.h === hr && (AG_P === '' || c.r === +AG_P));
      const tk = !e && raiz().find(t => aberta(t) && temHora(t.prazo) && soData(t.prazo) === d && parse(t.prazo).getHours() === hr && (AG_P === '' || t.resp.includes(+AG_P)));
      h += `<div class="cell" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="soltarCompromisso(event,'${d}',${hr})" ${!e && !tk ? `onclick="novoCompromisso('${d}',${hr})" style="cursor:pointer"` : ''}>${e ? `<div class="ev" draggable="true" ondragstart="event.dataTransfer.setData('ev',${e.id})" onclick="editarCompromisso(${e.id})" style="background:${P(e.r).c}">${esc(e.t)}<small>${esc(nome1(e.r))}</small></div>` : tk ? `<div class="ev" onclick="abrirTarefa(${tk.id})" style="background:var(--sf);color:var(--tx);border:1px dashed ${stInfo(tk).c}">☑ ${esc(tk.t)}<small>tarefa · ${esc(tk.resp.map(nome1).join(', '))}</small></div>` : ''}</div>`;
    });
  }
  return h + '</div></div><p class="mu" style="margin-top:8px">Compromissos coloridos por pessoa. Tarefas com hora aparecem tracejadas. O sistema não deixa marcar duas coisas no mesmo horário para a mesma pessoa.</p>';
}
const fmtD = d => { const x = parse(d); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}`; };
function conflito(r, data, h, id) { return S.compromissos.some(c => c.r === r && c.data === data && c.h === h && c.id !== id); }
function soltarCompromisso(ev, d, h) { ev.preventDefault(); const id = +ev.dataTransfer.getData('ev'); const c = S.compromissos.find(x => x.id === id); if (!c) return; if (conflito(c.r, d, h, id)) { toast(`${nome1(c.r)} já tem compromisso nesse horário`); return render(); } mudar(`Remarcado para ${fmtD(d)} ${h}:00`, () => { c.data = d; c.h = h; notificar(c.r, `📅 "${c.t}" foi remarcado para ${fmtData(d)} às ${h}h`, null, 'aviso'); }); }
function novoCompromisso(d, h, id) {
  const c = id ? S.compromissos.find(x => x.id === id) : { t: '', r: AG_P === '' ? eu : +AG_P, data: d || hoje(), h: h || 10 };
  modal(`<h2>${id ? 'Compromisso' : 'Novo compromisso'}</h2><label>O quê</label><input id="cT" value="${esc(c.t)}" placeholder="Ex.: Visita · Cond. Primavera"><label>Com quem</label><select id="cR">${optPessoas(c.r)}</select>
   <div class="grid" style="gap:10px"><div class="c6"><label>Dia</label><input id="cD" type="date" value="${c.data}"></div><div class="c6"><label>Hora</label><select id="cH">${Array.from({ length: 12 }, (_, i) => i + 7).map(x => `<option value="${x}" ${x === c.h ? 'selected' : ''}>${x}:00</option>`).join('')}</select></div></div>
   <div class="ac">${id ? `<button class="btn dg" onclick="fecharModal();mudar('Compromisso removido',()=>{S.compromissos=S.compromissos.filter(x=>x.id!==${id})})">Excluir</button><span class="sp"></span>` : ''}<button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarCompromisso(${id || 0})">Salvar</button></div>`);
}
const editarCompromisso = id => novoCompromisso(null, null, id);
function salvarCompromisso(id) {
  const d = { t: cT.value.trim(), r: +cR.value, data: cD.value, h: +cH.value }; if (!d.t) return cT.focus();
  if (conflito(d.r, d.data, d.h, id)) { toast(`${nome1(d.r)} já tem compromisso nesse horário`); return; }
  fecharModal(); mudar(id ? 'Compromisso salvo' : 'Compromisso marcado', () => { if (id) Object.assign(S.compromissos.find(x => x.id === id), d); else S.compromissos.push({ id: ++S.csq, ...d }); notificar(d.r, `📅 ${nome1(eu)} marcou "${d.t}" para ${fmtData(d.data)} às ${d.h}h`, null, 'atribuida'); });
}

// ===== formulários =====
const MAPAS = { nome: 'Nome da tarefa', desc: 'Descrição', prazo: 'Data final', prioridade: 'Prioridade' };
function telaFormularios() {
  return `<div class="toolbar"><span class="mu">Cada resposta vira uma tarefa na lista escolhida. Um formulário novo começa <b>não publicado</b>.</span><span class="sp"></span><button class="btn" onclick="editarForm()">+ Novo formulário</button></div>
  <div class="grid">${S.forms.map(f => `<div class="w c4"><h3>${esc(f.n)}<span>${f.resp} respostas</span></h3><div class="mu" style="font-size:12.5px;margin-bottom:8px">Vira tarefa em <b>${esc(L(f.l)?.n)}</b> · ${f.campos.length} perguntas${f.atrib.length ? ` · atribui a ${esc(pessoasTxt(f.atrib))}` : ''}</div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="sw ${f.pub ? 'on' : ''}" onclick="mudar('${f.pub ? 'Formulário despublicado' : 'Formulário publicado'}',()=>{const f=S.forms.find(x=>x.id===${f.id});f.pub=!f.pub})"></button><span>${f.pub ? 'Publicado' : 'Não publicado'}</span><span class="sp"></span><button class="btn gh sm" onclick="editarForm(${f.id})">Editar</button><a class="btn gh sm" href="#form/${f.id}" target="_blank" style="text-decoration:none">${f.pub ? 'Abrir link' : 'Pré-visualizar'}</a></div></div>`).join('')}</div>`;
}
function editarForm(id) {
  window._fm = id ? structuredClone(S.forms.find(f => f.id === id)) : { id: null, n: 'Novo formulário', desc: '', l: S.listas[0].id, pub: false, resp: 0, atrib: [], campos: [{ id: 1, rot: 'Seu nome', map: 'nome', obrig: true }] };
  const d = () => { const f = window._fm; modal(`<h2>${id ? 'Editar formulário' : 'Novo formulário'}</h2><label>Título</label><input value="${esc(f.n)}" onchange="_fm.n=this.value"><label>Texto de abertura</label><input value="${esc(f.desc)}" onchange="_fm.desc=this.value">
    <div class="grid" style="gap:10px"><div class="c6"><label>Criar tarefa em</label><select onchange="_fm.l=+this.value">${optListas(f.l)}</select></div><div class="c6"><label>Atribuir a</label><select onchange="_fm.atrib=this.value===''?[]:[+this.value]">${optPessoas(f.atrib[0], 'Ninguém')}</select></div></div>
    <label>Perguntas</label>${f.campos.map((c, i) => `<div style="display:flex;gap:6px;margin-bottom:6px;align-items:center"><input value="${esc(c.rot)}" onchange="_fm.campos[${i}].rot=this.value" style="flex:2"><select onchange="_fm.campos[${i}].map=this.value" style="flex:1">${optsObj(MAPAS, c.map)}</select><label style="margin:0;display:flex;gap:4px;align-items:center;white-space:nowrap"><input type="checkbox" ${c.obrig ? 'checked' : ''} onchange="_fm.campos[${i}].obrig=this.checked">obrigatória</label>${c.map === 'nome' && i === 0 ? '' : `<button class="inl" onclick="_fm.campos.splice(${i},1);window._df()">✕</button>`}</div>`).join('')}
    <button class="btn gh sm" onclick="_fm.campos.push({id:Date.now(),rot:'Nova pergunta',map:'desc',obrig:false});window._df()">+ Pergunta</button><p class="mu" style="font-size:12px;margin-top:6px">"Nome da tarefa" é obrigatório. Respostas mapeadas para Descrição entram no texto da tarefa.</p>
    <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarForm()">Salvar</button></div>`); };
  window._df = d; d();
}
function salvarForm() { const f = window._fm; if (!f.campos.some(c => c.map === 'nome')) { toast('Uma pergunta precisa ser o Nome da tarefa'); return; } fecharModal(); mudar('Formulário salvo', () => { if (f.id) S.forms[S.forms.findIndex(x => x.id === f.id)] = f; else { f.id = ++S.csq; S.forms.push(f); } }); }
function telaFormPublico(id) {
  const f = S.forms.find(x => x.id === id);
  if (!f) return '<div class="fpub"><h2>Formulário não encontrado</h2></div>';
  if (!f.pub && !podeEditar()) return '<div class="fpub"><h2>Este formulário não está publicado.</h2></div>';
  return `<div class="fpub">${f.pub ? '' : '<div class="tag" style="margin-bottom:10px">Pré-visualização · não publicado</div>'}<div style="font-weight:700;font-size:12px;color:var(--p);letter-spacing:1px">NOME DA EMPRESA</div><h2 style="font-size:24px;margin:6px 0">${esc(f.n)}</h2><p class="mu">${esc(f.desc)}</p>
   <form onsubmit="enviarForm(event,${f.id})">${f.campos.map(c => `<label style="display:block;margin:14px 0 4px;font-weight:600;font-size:13px">${esc(c.rot)}${c.obrig ? ' *' : ''}</label>${c.map === 'prazo' ? `<input type="date" name="c${c.id}" ${c.obrig ? 'required' : ''} style="width:100%">` : c.map === 'prioridade' ? `<select name="c${c.id}" style="width:100%">${[1, 2, 3, 4].map(p => `<option value="${p}" ${p === 3 ? 'selected' : ''}>${PRI[p].n}</option>`).join('')}</select>` : c.longo ? `<textarea name="c${c.id}" rows="3" ${c.obrig ? 'required' : ''}></textarea>` : `<input name="c${c.id}" ${c.obrig ? 'required' : ''} style="width:100%">`}`).join('')}
   <button class="btn" style="margin-top:18px;width:100%;padding:12px">Enviar</button></form></div>`;
}
function enviarForm(ev, id) {
  ev.preventDefault(); const f = S.forms.find(x => x.id === id); const fd = new FormData(ev.target);
  let nome = '', desc = [], prazo = '', pri = 3;
  f.campos.forEach(c => { const v = (fd.get('c' + c.id) || '').trim(); if (!v) return; if (c.map === 'nome') nome = nome ? nome + ' · ' + v : v; else if (c.map === 'prazo') prazo = v; else if (c.map === 'prioridade') pri = +v; else desc.push(`${c.rot}: ${v}`); });
  const antes = eu; ATOR = 'robo';
  PILHA.push(JSON.stringify(S));
  const t = criarTarefa({ t: `${f.n}: ${nome}`, l: f.l, desc: desc.join('\n'), prazo, pri, resp: f.atrib, origem: 'formulário' });
  ATOR = null; emitir('form', t, { form: f.id }); f.resp++;
  processarEventos(); salvar();
  ev.target.closest('.fpub').innerHTML = `<h2>✅ Recebido!</h2><p class="mu" style="margin:8px 0 16px">Obrigado, ${esc(nome)}. Retornamos em breve.</p><button class="btn gh" onclick="render()">Enviar outra resposta</button> <a class="btn" style="text-decoration:none" href="#l/${f.l}" onclick="setTimeout(()=>abrirTarefa(${t.id}),100)">Ver a tarefa criada</a>`;
}

// ===== integrações =====
const LEADS = ['Ana Paula', 'Roberto Faria', 'Clínica Sorriso', 'Cond. Primavera', 'Luciana Prado', 'Mercado Bom Preço', 'Sr. Joaquim', 'Escola Arco-Íris', 'Padaria Trigo Bom', 'Dra. Helena'];
function telaIntegracoes() {
  return `<div class="grid">${S.integ.map(g => `<div class="w c4"><div style="display:flex;align-items:center;gap:12px"><div class="lg" style="background:${g.c}">${g.n[0]}</div><div class="f1"><b>${esc(g.n)}</b><div class="mu" style="font-size:12px">${esc(g.tipo)}</div></div><button class="sw ${g.on ? 'on' : ''}" onclick="mudar(null,()=>{const g=S.integ.find(x=>x.id===${g.id});g.on=!g.on})"></button></div>
   <div style="display:flex;justify-content:space-between;margin-top:10px"><span class="mu">Leads no mês</span><b>${g.leads}</b></div><div style="display:flex;justify-content:space-between"><span class="mu">Situação</span><b style="color:${g.on ? 'var(--ok)' : 'var(--mu)'}">${g.on ? 'Conectado' : 'Desligado'}</b></div>
   <button class="btn gh" style="margin-top:10px;width:100%;${g.on ? '' : 'opacity:.5'}" ${g.on ? '' : 'disabled'} onclick="simularLead(${g.id})">Simular lead chegando</button></div>`).join('')}
   <div class="w c6"><h3>Webhook de entrada <span>qualquer sistema pode mandar dados</span></h3><input readonly style="width:100%" value="https://central.suaempresa.com.br/hook/entrada"><p class="mu" style="font-size:12.5px;margin:8px 0">Sistemas sem integração pronta mandam um POST para esse endereço, e o gatilho "Webhook recebido" das automações dispara.</p><button class="btn gh" onclick="testarWebhook()">Enviar webhook de teste</button></div>
   <div class="w c6"><h3>Como cada sistema entra</h3><div class="row"><b style="width:120px">Integração pronta</b><span class="mu f1">liga direto (e-mail, Google Agenda, formulários)</span></div><div class="row"><b style="width:120px">API ou webhook</b><span class="mu f1">o lead chega sozinho e vira tarefa</span></div><div class="row"><b style="width:120px">Sem nenhum</b><span class="mu f1">formulário ou importação de planilha</span></div></div></div>`;
}
function simularLead(gid, auto) {
  const g = S.integ.find(x => x.id === gid); const lead = LEADS[Math.floor(Math.random() * LEADS.length)];
  const antes = S.tarefas.length;
  const ok = mudar(null, () => { g.leads++; emitir('lead', null, { canal: g.n, lead }); }, { semRender: !!auto });
  if (!ok) return;
  const nova = S.tarefas.length > antes ? S.tarefas.at(-1) : null;
  if (auto) rerender();
  toast(nova ? `${auto ? 'Chegou lead: ' : ''}${lead} (${g.n}) virou tarefa para ${pessoasTxt(nova.resp)}` : `Lead de ${lead} registrado. Nenhuma automação de leads ligada.`);
}
function testarWebhook() { const antes = S.log.length; mudar(null, () => emitir('webhook', null, { lead: 'Teste', canal: 'Webhook' })); toast(S.log.length > antes ? 'Webhook recebido: automações executadas' : 'Webhook recebido. Nenhuma automação usa o gatilho "Webhook recebido" ainda.'); }

// ===== equipe e permissões =====
function telaEquipe() {
  return `<div class="toolbar"><span class="mu">Administrador configura tudo · Membro cria e edita tarefas · Somente leitura só consulta.</span><span class="sp"></span>${ehAdmin() ? '<button class="btn" onclick="novaPessoa()">+ Pessoa</button>' : ''}</div>
  <div class="w" style="padding:0"><div class="tr h" style="grid-template-columns:minmax(200px,1fr) 140px 170px 90px 90px"><div>Pessoa</div><div>Cargo</div><div>Permissão</div><div>Abertas</div><div>Atrasadas</div></div>
  ${S.pessoas.map(p => { const m = raiz().filter(t => aberta(t) && t.resp.includes(p.id)); return `<div class="tr" style="grid-template-columns:minmax(200px,1fr) 140px 170px 90px 90px"><div style="display:flex;gap:8px;align-items:center">${av(p.id)}<b>${esc(p.n)}</b></div><div>${esc(p.cargo || '')}</div><div>${ehAdmin() && p.id !== eu ? `<select onchange="mudar('Permissão alterada',()=>{P(${p.id}).f=this.value;notificar(${p.id},'Sua permissão agora é '+FUNCOES[this.value],null,'acesso')})">${optsObj(FUNCOES, p.f)}</select>` : FUNCOES[p.f]}</div><div>${m.length}</div><div style="color:${m.filter(atrasada).length ? 'var(--er)' : 'inherit'}">${m.filter(atrasada).length}</div></div>`; }).join('')}</div>`;
}
function novaPessoa() { modal(`<h2>Nova pessoa</h2><label>Nome completo</label><input id="pN"><label>Cargo</label><input id="pC"><label>Permissão</label><select id="pF">${optsObj(FUNCOES, 'membro')}</select><div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="const n=pN.value.trim();if(!n)return;fecharModal();mudar('Pessoa adicionada',()=>S.pessoas.push({id:Math.max(...S.pessoas.map(p=>p.id))+1,n,cargo:pC.value,f:pF.value,c:CORES[S.pessoas.length%CORES.length]}))">Adicionar</button></div>`); }

// ===== espaços: status, campos e listas =====
async function novoEspaco() { const n = await perguntar('Novo espaço', { ph: 'Ex.: Financeiro', ok: 'Criar' }); if (!n) return; let id; mudar('Espaço criado', () => { id = ++S.csq; S.espacos.push({ id, n, c: CORES[S.espacos.length % CORES.length], status: statusPadrao(), campos: [] }); S.listas.push({ id: ++S.csq, e: id, n: 'Lista' }); }); location.hash = '#e/' + id; }
function configEspaco(id) {
  window._es = structuredClone(E(id)); window._ls = structuredClone(S.listas.filter(l => l.e === id)); window._ren = {};
  const d = () => { const e = window._es;
    modal(`<h2>Configurar espaço</h2><div class="grid" style="gap:10px"><div class="c8"><label>Nome</label><input value="${esc(e.n)}" onchange="_es.n=this.value"></div><div class="c4"><label>Cor</label><input type="color" value="${e.c}" onchange="_es.c=this.value" style="width:100%;height:38px"></div></div>
    <h3 style="margin:16px 0 6px;font-size:14px">Status</h3><p class="mu" style="font-size:12px;margin-bottom:6px">O grupo define o comportamento: "Feito" conta como concluída; "Fechado" é cancelada e some da lista.</p>
    ${e.status.map((s, i) => `<div style="display:flex;gap:6px;margin-bottom:6px;align-items:center"><input type="color" value="${s.c}" onchange="_es.status[${i}].c=this.value" style="width:40px;height:34px;padding:2px"><input value="${esc(s.n)}" onchange="_ren[_es.status[${i}].n]=this.value;_es.status[${i}].n=this.value" style="flex:1"><select onchange="_es.status[${i}].g=this.value">${optsObj(GRUPOS, s.g)}</select><button class="inl" onclick="if(${i})_es.status.splice(${i - 1},0,_es.status.splice(${i},1)[0]);window._de()">↑</button><button class="inl" onclick="_es.status.splice(${i},1);window._de()">✕</button></div>`).join('')}
    <button class="btn gh sm" onclick="_es.status.splice(_es.status.length-2,0,{n:'Novo status',c:'#0fb5ae',g:'ativo'});window._de()">+ Status</button>
    <h3 style="margin:16px 0 6px;font-size:14px">Campos personalizados</h3>${e.campos.map((c, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><input value="${esc(c.n)}" onchange="_es.campos[${i}].n=this.value" style="flex:1"><select onchange="_es.campos[${i}].tipo=this.value;window._de()">${optsObj(TIPOS_CAMPO, c.tipo)}</select>${c.tipo === 'lista' ? `<input placeholder="opções, separadas por vírgula" value="${esc((c.op || []).join(', '))}" onchange="_es.campos[${i}].op=this.value.split(',').map(s=>s.trim()).filter(Boolean)" style="flex:1.4">` : ''}<button class="inl" onclick="_es.campos.splice(${i},1);window._de()">✕</button></div>`).join('')}
    <button class="btn gh sm" onclick="_es.campos.push({id:'c'+Date.now(),n:'Novo campo',tipo:'texto'});window._de()">+ Campo</button>
    <h3 style="margin:16px 0 6px;font-size:14px">Listas</h3>${window._ls.map((l, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><input value="${esc(l.n)}" onchange="_ls[${i}].n=this.value" style="flex:1">${S.tarefas.some(t => t.l === l.id) ? '' : `<button class="inl" onclick="_ls.splice(${i},1);window._de()">✕</button>`}</div>`).join('')}
    <button class="btn gh sm" onclick="_ls.push({id:Date.now()%1e7,e:${id},n:'Nova lista'});window._de()">+ Lista</button>
    <div class="ac"><button class="btn gh" onclick="fecharModal()">Cancelar</button><button class="btn" onclick="salvarEspaco(${id})">Salvar</button></div>`, 'grande'); };
  window._de = d; d();
}
function salvarEspaco(id) {
  const e = window._es; if (!['nao', 'feito'].every(g => e.status.some(s => s.g === g))) { toast('Precisa de pelo menos um status "Não iniciado" e um "Feito"'); return; }
  fecharModal();
  mudar('Espaço salvo', () => {
    const ren = window._ren; const ids = S.listas.filter(l => l.e === id).map(l => l.id);
    S.tarefas.filter(t => ids.includes(t.l)).forEach(t => { if (ren[t.s]) t.s = ren[t.s]; if (!e.status.some(s => s.n === t.s)) t.s = statusPor(e, 'nao').n; });
    S.espacos[S.espacos.findIndex(x => x.id === id)] = e;
    S.listas = S.listas.filter(l => l.e !== id).concat(window._ls);
  });
}
