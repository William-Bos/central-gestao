// ===== montagem da tela =====
const TITULOS = { inicio: 'Minhas tarefas', inbox: 'Caixa de entrada', agenda: 'Agenda', automacoes: 'Automações', formularios: 'Formulários', integracoes: 'Integrações', equipe: 'Equipe e permissões', todas: 'Todas as tarefas' };
function titulo(r) {
  if (r.a === 'painel') return '★ ' + esc(PAINEL().n);
  if (r.a === 'e') { const e = E(r.b); return e ? `<span class="dot" style="background:${e.c}"></span>${esc(e.n)}` : ''; }
  if (r.a === 'l') { const l = L(r.b); return l ? `<span class="crumb">${esc(E(l.e).n)} /</span> ${esc(l.n)}` : ''; }
  return TITULOS[r.a] || '';
}
function conteudo(r) {
  switch (r.a) {
    case 'inicio': return telaInicio(); case 'inbox': return telaInbox(); case 'painel': return telaPainel(); case 'agenda': return telaAgenda();
    case 'automacoes': return telaAutomacoes(); case 'formularios': return telaFormularios(); case 'integracoes': return telaIntegracoes(); case 'equipe': return telaEquipe();
    case 'todas': case 'e': case 'l': return (r.a === 'e' && !E(r.b)) || (r.a === 'l' && !L(r.b)) ? '<div class="empty">Não encontrado.</div>' : telaTarefas(r);
  }
  return telaInicio();
}
function render() {
  const r = rota(); fecharPop();
  if (r.a === 'form') { document.getElementById('app').style.display = 'none'; const fp = document.getElementById('fpub'); fp.style.display = 'block'; fp.innerHTML = telaFormPublico(r.b); return; }
  document.getElementById('app').style.display = ''; document.getElementById('fpub').style.display = 'none';
  const sb = document.getElementById('sb'); const sc = sb.scrollTop; sb.innerHTML = sidebar(); sb.scrollTop = sc;
  document.getElementById('title').innerHTML = titulo(r);
  document.getElementById('hoje').textContent = `${DSEM[agora().getDay()]}, ${agora().getDate()} de ${MES[agora().getMonth()]}${OFF ? ' (simulado)' : ''}`;
  const nb = naoLidas(); const b = document.getElementById('nb'); b.textContent = nb; b.style.display = nb ? '' : 'none';
  const v = document.getElementById('view'); const y = window.scrollY; v.innerHTML = conteudo(r); window.scrollTo(0, y);
  document.title = `${(TITULOS[r.a] || (r.a === 'painel' ? PAINEL().n : r.a === 'l' ? L(r.b)?.n : r.a === 'e' ? E(r.b)?.n : '') || 'Central')} · NOME DA EMPRESA`;
  if (ABERTA) desenharTarefa();
}
function rerender() { const a = document.activeElement; if (document.getElementById('ov').classList.contains('on') || POP || (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) return; render(); }
function trocarTema() { const e = document.documentElement.dataset.tema !== 'escuro'; document.documentElement.dataset.tema = e ? 'escuro' : ''; localStorage.setItem('central-tema', e ? 'escuro' : 'claro'); document.getElementById('tm').textContent = e ? '☀️' : '🌙'; }
async function resetar() { if (!await confirmar('Voltar todos os dados para o exemplo inicial?', 'Restaurar')) return; OFF = 0; S = exemplo(); PILHA.length = 0; verificar(); salvar(); ABERTA = null; document.getElementById('drawer').classList.remove('on'); render(); toast('Dados de exemplo restaurados'); }

window.addEventListener('hashchange', () => { document.getElementById('sb').classList.remove('open'); const m = location.hash.match(/\/t(\d+)$/); if (m) { ABERTA = +m[1]; } else if (ABERTA) { ABERTA = null; document.getElementById('drawer').classList.remove('on'); } render(); if (m) desenharTarefa(); });
document.addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName; const digitando = /INPUT|TEXTAREA|SELECT/.test(tag);
  if (e.key === 'Escape') { if (POP) return fecharPop(); if (document.getElementById('ov').classList.contains('on')) return fecharModal(); if (ABERTA) return fecharTarefa(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !digitando) { e.preventDefault(); desfazer(); return; }
  if (e.altKey && e.key.toLowerCase() === 't') { e.preventDefault(); novaTarefa(); return; }
  if (digitando || e.ctrlKey || e.metaKey || e.altKey) return;
  if (rota().a === 'inbox' && !ABERTA && !document.getElementById('ov').classList.contains('on')) {
    const it = listaIB(); const i = it[SEL_IB];
    if (e.key === 'ArrowDown') { SEL_IB = Math.min(it.length - 1, SEL_IB + 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { SEL_IB = Math.max(0, SEL_IB - 1); render(); e.preventDefault(); }
    else if (i && e.key === 'e') ibAcao(i.id, 'e');
    else if (i && e.key === 'u') ibAcao(i.id, 'u');
    else if (i && e.key === 'z') { const el = document.querySelectorAll('.ib-row')[SEL_IB]?.querySelector('[data-pop]'); if (el) ibAdiar(el, i.id); }
    else if (i && e.key === 'Enter') abrirIB(i.id);
  }
});

// ===== início =====
(() => {
  const t = localStorage.getItem('central-tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro');
  if (t === 'escuro') { document.documentElement.dataset.tema = 'escuro'; document.getElementById('tm').textContent = '☀️'; }
  verificar(); salvar();
  const m = location.hash.match(/\/t(\d+)$/); if (m) ABERTA = +m[1];
  render();
  setInterval(() => { const n = verificar(); if (n) { rerender(); } }, 15000);
  setInterval(() => { if (document.hidden || rota().a === 'form') return; const on = S.integ.filter(g => g.on); if (on.length && S.autos.some(a => a.on && a.gat.t === 'lead') && podeEditar()) simularLead(on[Math.floor(Math.random() * on.length)].id, true); }, 60000);
})();
