// ---------- pintura ----------
function pinta() {
  aplicaGeral(); const MENU = menuV();
  memoC = null; memoE = {};
  document.body.className = S.v === 'visao-geral' ? 'casa' : '';
  const at = k => k === S.v ? 'aria-current="page"' : '';
  let dob = false; $('menu').innerHTML = MENU.map(([k, n, i], ix) => { if (n) return dob ? '' : `<a href="#${k}" ${at(k)}>${ic(i)}${n}</a>`; if (i !== 'dobra') { dob = false; return `<h3>${k}</h3>`; } const G = []; for (let q = ix + 1; MENU[q] && MENU[q][1]; q++) G.push(MENU[q][0]); const ab = S.tab['db' + k] || G.includes(S.v); dob = !ab; return `<button class="dob" data-dobra="${k}" aria-expanded="${ab}">${k}<span>${ab ? '−' : '+'}</span></button>`; }).join('');
  $('pe').innerHTML = `<a href="#visao-geral" ${at('visao-geral')}>${ic('inicio')}Início</a><a href="#gastos" ${at('gastos')}>${ic('dinheiro')}Gastos</a><button class="mais" data-novo aria-label="Cadastrar">${ic('mais')}</button><a href="#valeapena" ${at('valeapena')}>${ic('balanca')}Lucro</a><button data-menu>${ic('menu')}Menu</button>`;
  $('fprop').innerHTML = opc([['', 'Todas as propriedades'], ...B.propriedades.filter(p => !p.arq).map(p => [p.id, p.nome])], S.prop);
  $('fsafra').innerHTML = opc([['', 'Todas as safras'], ...B.safras.filter(s => !s.arq).map(s => [s.id, s.nome])], S.safra);
  $('fper').innerHTML = opc([['', 'Todo o período'],['mes','Este mês'],['30','Últimos 30 dias'],['ano','Este ano'],['datas','Escolher datas']], S.per);
  $('fde').hidden = $('fate').hidden = S.per !== 'datas'; $('fde').value = S.de; $('fate').value = S.ate;
  $('bia').hidden = !ia; $('bia').innerHTML = ic('ia') + '<span>Assistente</span>'; $('bia').setAttribute('aria-label', 'Assistente'); $('sino').innerHTML = ic('sino'); const lim = new Date(); lim.setDate(lim.getDate() + 7);
  const av = eventos().filter(x => x.data <= iso(lim) && (!x.info || x.data >= hoje())), bx = lista('estoque').filter(baixo), rv = lista('maquinas').filter(revisar), n = av.length + bx.length + rv.length;
  $('nsino').hidden = !n; $('nsino').textContent = n;
  $('avisos').innerHTML = av.map(x => `<button data-ed="${x.c}" data-id="${esc(x.id)}">${esc(x.t)} ${x.info ? `<span class="tag">${dt(x.data)}</span>` : prazo(x.data)}<br><span class="nota">${esc(x.sub)}</span></button>`).join('') + bx.map(i => `<button data-ed="estoque" data-id="${esc(i.id)}">${esc(i.nome)}: ${vencido(i) ? 'validade vencida' : 'restam ' + nf(saldo(i)) + ' ' + esc(i.unidade)}</button>`).join('') + rv.map(m => `<button data-maq="${esc(m.id)}">${esc(m.nome)}: revisão próxima</button>`).join('') || '<p class="dim">Nenhum aviso para os próximos 7 dias.</p>';
  $('nuvem').textContent = estado === 'ok' ? (espera.length ? `${espera.length} ${espera.length === 1 ? 'registro espera' : 'registros esperam'} a internet` : navigator.onLine === false ? 'Sem internet. Registros novos ficam neste aparelho' : 'Salvo na nuvem. Atualizado às ' + ultima.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'})) : estado === 'fora' ? 'Sem conexão com os dados' : 'Abrindo os dados…';
  $('tela').innerHTML = estado === 'fora' ? cab('Não consegui abrir os dados', 'Entre na sua conta Claude, confira a internet e abra a página de novo. Nada do que você salvou se perdeu.') : estado === 'abrindo' ? cab('Gestão de Granja 3.0', 'Abrindo os dados…') : V[S.v]();
  desenha(); pinos(); desenha3();
}
let fila; const logo = () => { clearTimeout(fila); fila = setTimeout(() => { const ae = document.activeElement; if (ae && /^qa-/.test(ae.id)) { const id = ae.id; pinta(); const n = $(id); if (n) { n.focus(); if (n.setSelectionRange && n.type === 'text') n.setSelectionRange(n.value.length, n.value.length); } return; } if (ae && (ae.id === 'rapido' || /^(sim|qa|cel|pr|an|es)-/.test(ae.id))) return void (fila = setTimeout(logo, 1500)); if (ae && ae.id === 'gq') return soLista(); if (ae && ae.id === 'lq') $('llista').innerHTML = listaL(); else pinta(); }, 40); };
const guarda = () => { try { localStorage.setItem('granja-filtro', JSON.stringify([S.prop, S.safra])); } catch (e) {} };
const zera = () => { S.ed = S.forn = S.det = S.des = S.lote = S.maq = null; S.max = 60; };
const rota = () => { const h = location.hash.slice(1); S.v = V[h] ? h : 'visao-geral'; zera(); $('lado').classList.remove('on'); document.documentElement.classList.add('ent'); clearTimeout(rota.t); rota.t = setTimeout(() => document.documentElement.classList.remove('ent'), 700); pinta(); scrollTo(0, 0); };
const vai = (k, f) => { if (location.hash === '#' + k) rota(); else { location.hash = k; } if (f) setTimeout(() => { f(); pinta(); scrollTo(0, 0); }, 0); };
function pastaDlg(p, n) {
  janela(n ? 'Editar subdivisão' : 'Nova subdivisão', `<p class="dim" style="margin-top:6px">Pasta ${esc(p)}</p><form id="form" novalidate>${cx('pn', 'Nome', inp('pn', n), '', 'w')}${rodape(n ? '<button type="button" class="bt bad" data-tirapasta>Remover</button>' : '')}</form>`, {pasta:[p, n], fn:async () => {
    const v = val('pn'), a = {id:'pastas', Resumo:subs('Resumo'), Gado:subs('Gado'), Lavoura:subs('Lavoura')}, c = limpo(a); if (!v) return errou('Digite o nome.'); if (v !== n && c[p].includes(v)) return errou('Esse nome já existe.'); c[p] = n ? c[p].map(x => x === n ? v : x) : [...c[p], v];
    if (await grava('config', c)) { if (n && n !== v) for (const t of B.notas.filter(t => t.pasta === p && t.sub === n)) await grava('notas', {...limpo(t), sub:v}); fecha(); avisa('Pastas atualizadas.'); }
  }});
}
function campoDlg(c, id) {
  const cam = limpo(pega('config', 'campos') || {id:'campos'}), x = c && cam[c].find(q => q.id === id), O = ['talhoes','operacoes','lotes','maquinas','estoque','propriedades'];
  janela(x ? 'Editar campo' : 'Novo campo', `<form id="form" novalidate>${x ? '' : cx('kc', 'Aparece em', `<select id="kc">${opc(O.map(q => [q, D[q].um]))}</select>`)}${cx('kn', 'Nome do campo', inp('kn', x ? x.nome : ''))}${rodape(x ? '<button type="button" class="bt bad" data-tiracampo>Esconder campo</button>' : '')}</form>`, {campo:[c, id], fn:async () => { const v = val('kn'), k = c || val('kc'); if (!v) return errou('Digite o nome.'); if (x) x.nome = v; else cam[k] = [...(cam[k] || []), {id:novoId(), nome:v}]; if (await grava('config', cam)) { fecha(); avisa('Campo salvo.'); } }});
}

// ---------- cliques ----------
document.addEventListener('click', async ev => {
  const e = ev.target.closest('button,[data-det],tr[data-ed],#mapa'), linha = ev.target.closest('tr[data-ed]'); let q = e ? e.dataset : {}; if (e && e.className === 'lk' && linha && !q.det) q = linha.dataset;
  if (!ev.target.closest('.sino')) $('avisos').hidden = true; if (!ev.target.closest('.lupa')) $('achou').hidden = true; if (!ev.target.closest('#lado,[data-menu],[data-dobra]') && ev.target.isConnected) $('lado').classList.remove('on');
  if (S.des && ev.target.closest('#mapa')) { const r = $('mapa').getBoundingClientRect(); S.des.p.push({x:Math.round((ev.clientX - r.left) / r.width * 1000), y:Math.round((ev.clientY - r.top) / r.height * 650)}); return pinta(); }
  if (!e) return;
  if (e.id === 'sino') $('avisos').hidden = !$('avisos').hidden;
  else if (q.menu != null) $('lado').classList.toggle('on');
  else if (q.novo != null) janela('O que você quer registrar?', `<div id="novo">${[...(ia ? [['ia','Escrever ou mandar foto']] : []),['lancamentos','Nova despesa','Despesa'],['compra','Compra com itens'],['lancamentos','Nova receita','Receita'],['notas','Anotação do dia'],['tarefas','Tarefa'],['operacoes','Operação na lavoura'],['chuvas','Chuva'],['monitor','Praga ou doença'],['cargas','Carga da colheita'],['manejos','Pesagem ou manejo'],['movgado','Entrada ou saída de gado'],['movimentos','Entrada ou saída de estoque'],['manutencoes','Manutenção ou abastecimento']].filter(x => !semGado() || !['manejos','movgado'].includes(x[0])).map(([c, n, t]) => c === 'compra' ? `<button class="bt" data-compra>${ic('caixa')}${n}</button>` : c === 'ia' ? `<button class="bt go" data-escreve>${ic('ia')}${n}</button>` : `<button class="bt" data-add="${c}" ${t ? `data-tipo="${t}"` : ''}>${ic(c === 'lancamentos' ? 'dinheiro' : D[c].ic)}${n}</button>`).join('')}</div><div class="fim" style="margin-top:16px"><button class="bt" data-fecha>Cancelar</button></div>`);
  else if (q.add) abre(q.add, null, {...(q.tipo ? {tipo:q.tipo} : {}), ...(q.pre ? {[q.pre]:q.pv} : {}), ...(q.add === 'notas' && S.v === 'resumo' && D.notas.f[2][3].o.includes(aba('res', 'Resumo')) ? {pasta:aba('res', 'Resumo'), sub:S.tab['sub' + aba('res', 'Resumo')] || undefined} : {})});
  else if (q.det || q.ed === 'det') { const id = q.det || q.id; $('achou').hidden = true; vai('lavoura', () => { S.det = id; S.tab.tal = 'Resumo'; }); }
  else if (q.lote) { const id = q.lote; vai('pecuaria', () => S.lote = id); }
  else if (q.maq) { const id = q.maq; vai('maquinas', () => S.maq = id); }
  else if (q.ed) { $('avisos').hidden = $('achou').hidden = true; if (pega(q.ed, q.id)) abre(q.ed, q.id); }
  else if (q.nota) { const n = pega('notas', q.id); abre(q.nota, null, {descricao:n.texto.split('\n')[0].slice(0, 120), propId:n.propId || S.prop, obs:'Da anotação de ' + dt(n.data), ...(q.nota === 'lancamentos' ? {data:n.data, loteId:n.loteId} : {})}); }
  else if (q.go) vai(q.go);
  else if (q.tab) { S.tab[q.tab] = q.v; S.des = null; S.max = 60; pinta(); }
  else if (q.mais != null) { S.max += 60; pinta(); }
  else if (q.sai != null) { zera(); pinta(); }
  else if (q.fecha != null) fecha();
  else if (q.x != null) apaga(e);
  else if (q.arq != null) { const {c, id} = dlg, r = limpo(pega(c, id)), a = limpo(r); r.arq = !r.arq; if (await grava(c, conta(r, r.arq ? 'Arquivado' : 'Desarquivado'))) { fecha(); zera(); if (S.prop === id) S.prop = ''; if (S.safra === id) S.safra = ''; pinta(); avisa(r.arq ? 'Arquivado. O histórico continua guardado.' : 'De volta à lista.', () => grava(c, a)); } }
  else if (q.exp) exporta(q.exp, e);
  else if (q.paga) paga(q.paga, q.p);
  else if (q.est && q.b) estorna(q.est, q.b);
  else if (q.canc) cancela(q.canc, e);
  else if (q.edl) abreL(q.edl);
  else if (q.edc) compra(q.edc);
  else if (q.rasc != null) salvaL(true);
  else if (q.rat) rateia(q.rat);
  else if (q.cs) { montaCat(q.cs, q.ss); $('l-sug').hidden = true; $('l-busca').value = ''; }
  else if (q.tiranx) { FL.anexos.splice(+q.tiranx, 1); montaAnx(); }
  else if (q.anx != null || q.img != null) {
    const f = document.createElement('input'), mapa = q.img != null, fl = FL; f.type = 'file'; f.accept = 'image/jpeg,image/png,image/webp' + (mapa ? '' : ',application/pdf'); f.multiple = !mapa;
    f.onchange = async () => { for (const a of f.files) { avisa('Enviando ' + a.name + '…'); try { const u = await assets.upload(a); if (mapa) { if (await grava('config', {id:'mapa-' + (q.img || 'geral'), asset:u.id})) avisa('Imagem no mapa.'); } else { fl.anexos.push({id:u.id, nome:a.name, tipo:a.type}); if (FL === fl && $('l-anx')) montaAnx(); avisa('Anexado. Salve para guardar.'); } } catch (x) { avisa(x && x.code === 'unsupported_type' ? x.message : 'O arquivo não foi enviado. Tente de novo.'); } } }; f.click();
  }
  else if (q.ecat != null) editaCat(q.ecat);
  else if (q.sub != null) { S.pc = q.cat; editaSub(q.cat, q.sub); }
  else if (q.arqcat != null) { const g = dlg.arqcat; g.arq = !g.arq; if (await grava('plano', g)) { fecha(); avisa(g.arq ? 'Categoria arquivada. Os lançamentos antigos continuam com ela.' : 'Categoria de volta.'); } }
  else if (q.arqsub != null) { const g = dlg.arqsub(); if (await grava('plano', g)) { fecha(); avisa('Subcategoria atualizada.'); } }
  else if (q.pasta) pastaDlg(q.pasta, q.n);
  else if (q.tirapasta != null) { const [p, n] = dlg.pasta; if (B.notas.some(t => t.pasta === p && t.sub === n)) return errou('Há anotações nessa subdivisão. Mude ou renomeie.'); const c = {id:'pastas', Resumo:subs('Resumo'), Gado:subs('Gado'), Lavoura:subs('Lavoura')}; c[p] = c[p].filter(x => x !== n); if (await grava('config', c)) { fecha(); avisa('Removida.'); } }
  else if (q.campo != null) campoDlg(q.campo, q.n);
  else if (q.tiracampo != null) { const [c, id] = dlg.campo, k = limpo(pega('config', 'campos')); k[c] = k[c].filter(x => x.id !== id); if (await grava('config', k)) { fecha(); avisa('Campo escondido. O que já foi digitado continua guardado.'); } }
  else if (q.feita) { const r = limpo(pega('tarefas', q.feita)), a = limpo(r); r.feita = 'sim'; if (await grava('tarefas', r)) avisa('Tarefa concluída.', () => grava('tarefas', a)); }
  else if (q.copia != null) { const o = [...B.safras].sort((a, b) => b.nome.localeCompare(a.nome)).find(s => s.id !== S.safra && B.talhoes.some(t => t.safraId === s.id && !t.arq)); if (!o) return; e.disabled = true; let n = 0; for (const t of B.talhoes.filter(t => t.safraId === o.id && !t.arq)) if (await grava('talhoes', {id:novoId(), criadoEm:new Date().toISOString(), nome:t.nome, raiz:t.raiz || t.id, propId:t.propId || '', area:t.area ?? null, agricola:t.agricola ?? null, cultura:t.cultura, mapa:t.mapa || [], safraId:S.safra})) n++; avisa(n + ' talhões copiados de ' + o.nome + '.'); }
  else if (q.des) {
    if (q.des === 'volta') S.des.p.pop(); else if (q.des === 'sai') S.des = null;
    else if (q.des === 'ok') { if (S.des.p.length < 3) return avisa('Marque pelo menos 3 cantos.'); const r = limpo(pega('talhoes', S.des.id)); r.mapa = S.des.p; if (await grava('talhoes', r)) { S.des = null; avisa('Contorno salvo.'); } }
    else S.des = {id:q.des, p:[]};
    pinta(); if (S.des && !S.des.p.length) $('mapa').scrollIntoView({block:'nearest'});
  }
});
document.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.id === 'qa') lancaG(); else if (dlg && dlg.fn) dlg.fn(); });
document.addEventListener('toggle', ev => { if (ev.target.dataset && ev.target.dataset.pc && ev.target.open) S.pc = ev.target.dataset.pc; }, true);
document.addEventListener('change', ev => {
  const i = ev.target.id, v = ev.target.value;
  if (['fprop','fsafra','fper'].includes(i)) { S[i.slice(1)] = v; zera(); guarda(); pinta(); }
  else if (i === 'fde' || i === 'fate') { S[i.slice(1)] = v; pinta(); }
  else if (i.startsWith('lf-')) { S.f[i.slice(3)] = v; S.max = 60; pinta(); }
  else if (i === 'rel') { S.tab.rel = v; pinta(); } else if (i === 'tlf') { S.tab.tl = v; pinta(); }
  else if (i === 'f-pasta') $('f-sub').innerHTML = opc(subs(v));
  else if (dlg && dlg.L) {
    dlg.sei = 0; if (i === 'l-tipo') { montaCat(); mostraL(true); } if (i === 'l-cat') montaSub();
    if (['l-cond','l-n','l-venc','l-valor','l-qtd','l-unit','l-menos','l-mais'].includes(i)) mostraL(true);
    if (i === 'l-prop' || i === 'l-safra') montaRat(Object.fromEntries(marcados().map(t => [t, num(V$('lv-' + t))])));
    if (ev.target.classList.contains('rc1')) contaRat();
  }
});
document.addEventListener('input', ev => {
  const i = ev.target.id; if (i === 'lq') { S.f.q = ev.target.value; S.max = 60; $('llista').innerHTML = listaL(); }
  if (i === 'l-busca') sugere(); if (i.startsWith('lv-') || i === 'l-valor') contaRat();
  if (['l-qtd','l-unit','l-menos','l-mais'].includes(i)) { const k = calcula(); if (k != null) $('l-valor').value = k.toFixed(2).replace('.', ','); mostraL(); contaRat(); }
  if (i !== 'busca') return; const q = sem($('busca').value.trim()), a = []; $('achou').hidden = !q; if (!q) return;
  for (const l of B.lancamentos) if (a.length < 8 && sem([l.descricao, l.fornecedor, l.documento, nomeCat(catDe(l))].join(' ')).includes(q)) a.push(`<button data-ed="lancamentos" data-id="${esc(l.id)}">${esc(l.descricao)} <span class="dim">${esc(l.tipo)}, ${dt(l.data)}, ${rs(l.valor)}</span></button>`);
  for (const c in D) for (const r of B[c]) if (a.length < 16 && D[c].f.some(f => /^(texto|longo|sel)/.test(f[2]) && sem(r[f[0]]).includes(q))) a.push(`<button ${c === 'talhoes' ? `data-det="${esc(r.id)}"` : c === 'lotes' ? `data-lote="${esc(r.id)}"` : c === 'maquinas' ? `data-maq="${esc(r.id)}"` : `data-ed="${c}" data-id="${esc(r.id)}"`}>${esc((r.nome || r.descricao || r.texto || r.tipo).slice(0, 80))} <span class="dim">${D[c].um}${r.data ? ', ' + dt(r.data) : ''}</span></button>`);
  $('achou').innerHTML = a.join('') || '<p class="dim">Nada encontrado.</p>';
});
$('dlg').addEventListener('close', () => { if (!$('dlg').open) dlg = null; });
addEventListener('hashchange', rota); addEventListener('online', () => { logo(); setTimeout(sobeFila, 1500); }); addEventListener('offline', logo);
const olho = new ResizeObserver(() => { desenha(); pinos(); desenha3(); }); olho.observe($('palco'));

// ---------- início ----------
try { [S.prop, S.safra] = JSON.parse(localStorage.getItem('granja-filtro')) || ['', null]; } catch (e) { S.safra = null; }
const hot = window.claude && window.claude.hot;
const campos = () => Object.fromEntries([...document.querySelectorAll('#dcorpo input[id],#dcorpo select[id],#dcorpo textarea[id]')].map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]));
if (hot && hot.snapshot) hot.snapshot(() => ({t:{tab:S.tab, det:S.det, lote:S.lote, maq:S.maq, des:S.des}, d:dlg && dlg.c ? {c:dlg.c, id:dlg.id, L:dlg.L, v:campos(), an:dlg.L || (D[dlg.c] && D[dlg.c].anx) ? FL.anexos : null} : null}));
let guardado = (hot && hot.data) || null;
function repoe(h) {
  Object.assign(S, h.t || {}); const d = h.d; if (!d) return; if (d.L) { abreL(d.id && pega('lancamentos', d.id) ? d.id : null, {tipo:d.v['l-tipo']}); FL.anexos = d.an || []; montaAnx(); } else if (D[d.c]) { abre(d.c, d.id); if (D[d.c].anx) { FL.anexos = d.an || []; montaAnx(); } } else return;
  const p = () => { for (const k in d.v) if ($(k)) { if ($(k).type === 'checkbox') $(k).checked = d.v[k]; else $(k).value = d.v[k]; } }; p(); if (d.L) { montaSub(d.v['l-sub']); montaRat(); mostraL(true); p(); contaRat(); }
}
aplicaCor(); rota();
(async () => {
  const usa = n => window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  usa('assets').then(a => { assets = a; if (estado === 'ok') { if (dlg && dlg.L) montaAnx(); logo(); } }); usa('downloads').then(a => { down = a; if (estado === 'ok') logo(); });
  usa('sample').then(async a => { if (!a) return; const l = await a.limits().catch(() => null); ia = a; iaFoto = !!(l && l.images); iaWeb = !!(l && l.webSearch); iaAge = !!(l && l.tools); if (estado === 'ok') logo(); });
  const relogio = setTimeout(() => { if (estado === 'abrindo') { estado = 'fora'; pinta(); } }, 15000);
  db = await usa('db'); if (!db) { clearTimeout(relogio); estado = 'fora'; return pinta(); }
  const faltam = new Set(Object.keys(B));
  for (const c of Object.keys(B)) db.collection(c).onSnapshot(s => {
    B[c] = s.docs.map(d => ({...d.data(), id:d.id})); for (const e of espera) if (e.c === c && !B[c].some(x => x.id === e.r.id)) B[c].push(e.r); if (c === 'plano') completaPlano(); if (c === 'plano') B[c].sort((a, b) => num(a.ordem) - num(b.ordem)); else if (D[c] && D[c].arq) B[c].sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR', {numeric:true}));
    memoC = null; memoE = {}; faltam.delete(c); ultima = new Date();
    if (!faltam.size) {
      if (estado !== 'ok') { clearTimeout(relogio); estado = 'ok'; if (S.prop && !pega('propriedades', S.prop)) S.prop = ''; if (S.safra === null || S.safra && !pega('safras', S.safra)) S.safra = (B.safras.find(x => x.status === 'andamento') || {}).id || ''; if (guardado) { const g = guardado; guardado = null; repoe(g); } setTimeout(sobeFila, 800); }
      logo();
    }
  }, () => { if (estado === 'abrindo') { clearTimeout(relogio); estado = 'fora'; logo(); } });
})();
