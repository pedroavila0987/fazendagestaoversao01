// ---------- regras do dinheiro ----------
// Cada lançamento existe uma vez. Parcelas guardam vencimento e valor; baixas guardam pagamentos; rateio divide o custo entre talhões.
const TIPOS = ['Despesa','Receita','Investimento','Pessoal','Dívida','Transferência'];
const DICA = {Investimento:'Compra de patrimônio ou melhoria. Fica fora do resultado da safra.', Pessoal:'Fica fora das despesas da fazenda.', Dívida:'Pagamento do principal de empréstimo. Os juros entram como Despesa.', Transferência:'Entre contas suas. Não é receita nem despesa.'};
const parc = l => l.parcelas || [];
const baixasDe = p => (p.baixas || []).filter(b => !b.est);
const falta = p => (cent(p.valor) - baixasDe(p).reduce((t, b) => t + cent(b.valor), 0)) / 100;
const pagoDe = l => soma(parc(l), p => num(p.valor) - falta(p));
const vale = l => !l.cancelado && !l.rascunho;
const temBaixa = l => parc(l).some(p => baixasDe(p).length);
function stat(l) {
  if (l.cancelado) return 'Cancelado'; if (l.rascunho) return 'Rascunho';
  const ab = parc(l).filter(p => falta(p) > 0); if (!ab.length) return l.tipo === 'Receita' ? 'Recebido' : 'Pago';
  if (ab.some(p => p.venc < hoje())) return 'Vencido'; return pagoDe(l) > 0 ? 'Parcial' : 'Pendente';
}
const etq = s => `<span class="tag ${{Vencido:'r', Cancelado:'r', Pago:'v', Recebido:'v', Parcial:'a', Rascunho:'a'}[s] || ''}">${s}</span>`;
// parte do lançamento que cabe à propriedade escolhida
function frac(l, p = S.prop) {
  if (!p) return 1; if (l.propId) return l.propId === p ? 1 : 0;
  if ((l.rateio || []).length && num(l.valor)) return soma(l.rateio.filter(r => (pega('talhoes', r.talhaoId) || {}).propId === p), r => r.valor) / l.valor;
  const x = l.loteId ? pega('lotes', l.loteId) : l.maquinaId ? pega('maquinas', l.maquinaId) : null; return x && x.propId === p ? 1 : 0;
}
const catDe = l => { const g = pega('plano', l.catId), s = g && g.subs.find(x => x.id === l.subId); return {area:g ? g.area : l.tipo === 'Transferência' ? 'Transferência' : 'Sem categoria', cat:g ? g.nome : '', sub:s ? s.nome : ''}; };
const nomeCat = x => [...new Set([x.area, x.cat, x.sub].filter(Boolean))].join(', ');
const ATIV = a => a === 'Lavoura' || a === 'Pecuária' ? a : ['Máquinas e implementos','Combustíveis e lubrificantes','Transporte e veículos'].includes(a) ? 'Máquinas' : 'Geral';
const lancs = () => B.lancamentos.filter(l => vale(l) && (!S.safra || l.safraId === S.safra) && frac(l) > 0);
const naSafra = d => { const m = meses(); return m.includes(String(d).slice(0, 7)); };
// linhas para somas e relatórios: lançamentos, juros pagos e custos anotados onde aconteceram
let memoC = null; // refeito a cada mudança nos dados
function caixa(tudo) {
  if (tudo && memoC) return memoC;
  const o = []; const g = [S.prop, S.safra, S.per]; if (tudo) S.prop = S.safra = S.per = '';
  for (const l of lancs()) {
    if (l.tipo === 'Transferência') continue; const k = frac(l), pg = pagoDe(l), c = catDe(l), base = {c:'lancamentos', id:l.id, desc:l.descricao, forn:l.fornecedor || '', propId:l.propId, safraId:l.safraId, maquinaId:l.maquinaId, loteId:l.loteId};
    if (noPer(l.data)) o.push({...base, ...c, tipo:l.tipo, valor:num(l.valor) * k, pago:pg * k, aberto:(num(l.valor) - pg) * k, data:l.data, ativ:ATIV(c.area), rateio:l.rateio || [], sit:stat(l)});
    for (const p of parc(l)) for (const b of baixasDe(p)) if (num(b.juros) && noPer(b.data)) o.push({...base, desc:'Juros ou multa: ' + l.descricao, tipo:l.tipo === 'Receita' ? 'Receita' : l.tipo === 'Pessoal' ? 'Pessoal' : 'Despesa', valor:b.juros * k, pago:b.juros * k, aberto:0, data:b.data, area:'Financeiro, bancário e crédito', cat:'Juros e multas por atraso', sub:'', ativ:'Geral', rateio:[], sit:l.tipo === 'Receita' ? 'Recebido' : 'Pago'});
  }
  const add = (c, ativ, cat, desc) => B[c].forEach(r => {
    if (!num(r.custo) || !opFeita(r) || (r.lancId && B.lancamentos.some(l => l.id === r.lancId && vale(l))) || (S.prop && propDe(c, r) !== S.prop) || !noPer(r.data) || (S.safra && (c === 'operacoes' ? r.safraId !== S.safra : !naSafra(r.data)))) return;
    o.push({c, id:r.id, tipo:'Despesa', valor:r.custo, pago:r.custo, aberto:0, data:r.data, ...cat(r), sub:'', ativ, desc:desc(r), forn:'', propId:propDe(c, r), safraId:r.safraId || (c !== 'operacoes' ? S.safra : ''), maquinaId:r.maquinaId, loteId:r.loteId, rateio:r.talhaoId ? [{talhaoId:r.talhaoId, valor:r.custo}] : [], sit:'Pago'});
  });
  add('operacoes', 'Lavoura', () => ({area:'Lavoura', cat:'Operações'}), r => `${r.tipo} em ${nomeDe('talhoes', r.talhaoId)}`);
  add('manejos', 'Pecuária', () => ({area:'Pecuária', cat:'Manejo'}), r => `${r.tipo} em ${nomeDe('lotes', r.loteId)}`);
  add('manutencoes', 'Máquinas', r => r.tipo === 'Abastecimento' ? {area:'Combustíveis e lubrificantes', cat:'Abastecimento'} : {area:'Máquinas e implementos', cat:'Serviços'}, r => `${r.tipo} de ${nomeDe('maquinas', r.maquinaId)}`);
  [S.prop, S.safra, S.per] = g; o.sort(porData); if (tudo) memoC = o; return o;
}
const tot = (m, t, k = 'valor') => soma(m.filter(x => x.tipo === t), x => x[k]);
const parteTalhao = (x, id) => soma((x.rateio || []).filter(r => r.talhaoId === id), r => r.valor);
const doTalhao = (id, t = 'Despesa') => caixa(true).filter(x => x.tipo === t).map(x => ({...x, valor:parteTalhao(x, id)})).filter(x => x.valor);
const custoTalhao = id => soma(custoT(id), x => x.valor); // gastos divididos, serviços e o que saiu do estoque
// parcelas em aberto, de todas as safras
const titulos = () => B.lancamentos.filter(l => vale(l) && l.tipo !== 'Transferência' && frac(l) > 0).flatMap(l => parc(l).filter(p => falta(p) > 0).map((p, i) => ({l, p, v:falta(p) * frac(l), rec:l.tipo === 'Receita'}))).sort((a, b) => String(a.p.venc).localeCompare(String(b.p.venc)));
function saldoConta(c, ate) {
  let s = num(c.inicial); const conta = d => (!c.desde || d >= c.desde) && (!ate || d <= ate);
  for (const l of B.lancamentos) if (vale(l)) for (const p of parc(l)) for (const b of baixasDe(p)) if (conta(b.data)) {
    const v = num(b.valor) + num(b.juros); if (b.contaId === c.id) s += l.tipo === 'Receita' ? v : -v; if (b.contaDest === c.id) s += v;
  }
  return s;
}
function meses() {
  const s = pega('safras', S.safra), y = s && /(\d{4})/.exec(s.nome), d = new Date(); let a, n = 12;
  if (s && s.inicio) { a = dia(s.inicio); if (s.fim) { const f = dia(s.fim); n = Math.min(24, Math.max(1, (f.getFullYear() - a.getFullYear()) * 12 + f.getMonth() - a.getMonth() + 1)); } }
  else a = new Date(y ? +y[1] : d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1, 6, 1);
  return Array.from({length:n}, (_, i) => iso(new Date(a.getFullYear(), a.getMonth() + i, 1)).slice(0, 7));
}
function fluxo() { const m = caixa(); let s = 0; return meses().map(k => { const x = m.filter(q => (q.data || '').startsWith(k)), r = tot(x, 'Receita'), d = tot(x, 'Despesa'); s += r - d; return {k, r, d, s}; }); }

// ---------- formulário do lançamento ----------
let FL = null;
const cx = (i, l, h, d = '', w = '') => `<label class="${w}" id="b-${i}">${l}${h}${d ? `<small>${d}</small>` : ''}</label>`;
const inp = (i, v, x = '') => `<input id="${i}" autocomplete="off" value="${esc(v)}" ${x}>`;
const nIn = (i, v, x = '') => inp(i, paraCampo(v), 'inputmode="decimal" ' + x);
function abreL(id, pre) {
  const l = {tipo:'Despesa', data:hoje(), propId:S.prop, safraId:S.safra, cond:'pago', ...(id ? pega('lancamentos', id) : {}), ...pre};
  FL = {id:id || null, contratoId:l.contratoId || '', vinc:l.vinc || '', dividaId:l.dividaId || '', fixoId:l.fixoId || '', fixoMes:l.fixoMes || '', trava:!!id && temBaixa(l), anexos:limpo(l.anexos || []), parc:!l.rascunho && parc(l).length ? limpo(l.parcelas) : null};
  const cond = FL.trava ? 'aberto' : l.cond === 'pago' && id && !l.rascunho ? 'aberto' : l.cond, T = FL.trava ? 'disabled' : '';
  const forn = [...new Set(B.lancamentos.map(x => x.fornecedor).filter(Boolean))].sort();
  janela(id ? 'Editar lançamento' : 'Novo lançamento', `<form id="form" novalidate>
    ${cx('tipo', 'Tipo', `<select id="l-tipo" ${T}>${opc(TIPOS, l.tipo)}</select><small id="l-dica"></small>`)}
    ${cx('data', 'Data da compra ou emissão', inp('l-data', l.data, 'type="date"'))}
    ${cx('desc', 'Descrição', inp('l-desc', l.descricao, 'placeholder="Produto ou serviço"'), '', 'w')}
    ${cx('busca', 'Procurar categoria', inp('l-busca', '', 'placeholder="Digite diesel, vacina, filtro…"') + '<div class="sug" id="l-sug" hidden></div>', '', 'w')}
    ${cx('cat', 'Categoria', '<select id="l-cat"></select>')}${cx('sub', 'Subcategoria', '<select id="l-sub"></select>')}
    ${cx('div', 'Qual dívida', `<select id="l-div"><option value="">Não informar</option>${opc(refs('dividas', l.dividaId), l.dividaId)}</select>`, 'O pagamento abate o saldo dela', 'w')}
    ${cx('valor', 'Valor total (R$)', nIn('l-valor', l.valor, T))}${cx('forn', 'Fornecedor ou cliente', inp('l-forn', l.fornecedor, 'list="l-forns"') + `<datalist id="l-forns">${forn.map(f => `<option value="${esc(f)}">`).join('')}</datalist>`)}
    ${FL.trava ? '<p class="w nota">Já existe pagamento neste lançamento. Para mudar valor ou parcelas, estorne o pagamento na ficha.</p>' : `<div class="w gf" id="b-pag">
      ${cx('cond', 'Pagamento', `<select id="l-cond">${opc([['pago','Já pago ou recebido'],['aberto','Em aberto, uma vez'],['parc','Parcelado']], cond)}</select>`)}
      ${cx('pg', 'Data do pagamento', inp('l-pg', l.pg || l.data, 'type="date"'))}${cx('venc', 'Vencimento', inp('l-venc', (FL.parc && FL.parc[0].venc) || l.venc || hoje(), 'type="date"'))}
      ${cx('n', 'Número de parcelas', inp('l-n', (FL.parc && FL.parc.length > 1 && FL.parc.length) || l.n || 2, 'type="number" min="2" max="120"'))}
      ${cx('conta', 'Conta', `<select id="l-conta"><option value="">Não informar</option>${opc(refs('contas', l.contaId), l.contaId)}</select>`)}${cx('conta2', 'Conta de destino', `<select id="l-conta2"><option value="">Escolha</option>${opc(refs('contas', l.contaDest), l.contaDest)}</select>`)}
      <div class="w" id="l-parc"></div></div>`}
    <details id="b-qtd"><summary>Quantidade e preço</summary><div class="gf">${cx('qtd', 'Quantidade', nIn('l-qtd', l.qtd, T))}${cx('un', 'Unidade', inp('l-un', l.unidade, 'placeholder="kg, litro, saca"'))}${cx('unit', 'Valor unitário (R$)', nIn('l-unit', l.unitario, T))}${cx('menos', 'Desconto (R$)', nIn('l-menos', l.desconto, T))}${cx('mais', 'Acréscimo (R$)', nIn('l-mais', l.acrescimo, T))}${cx('just', 'Motivo do ajuste', inp('l-just', l.ajuste), 'Só se o total não bater com a conta')}<p class="w nota" id="l-conta-txt"></p></div></details>
    <details id="b-vinc" ${id && (l.rateio || []).length ? 'open' : ''}><summary>Propriedade, safra e talhões</summary><div class="gf">${cx('prop', 'Propriedade', `<select id="l-prop"><option value="">Geral da fazenda</option>${opc(refs('propriedades', l.propId), l.propId)}</select>`)}${cx('safra', 'Safra', `<select id="l-safra"><option value="">Sem safra</option>${opc(refs('safras', l.safraId), l.safraId)}</select>`)}${cx('maq', 'Máquina', `<select id="l-maq"><option value="">Não informar</option>${opc(refs('maquinas', l.maquinaId), l.maquinaId)}</select>`)}${cx('lote', 'Lote de gado', `<select id="l-lote"><option value="">Não informar</option>${opc(refs('lotes', l.loteId), l.loteId)}</select>`)}<div class="w" id="l-rat"></div></div></details>
    <details id="b-doc" ${FL.anexos.length ? 'open' : ''}><summary>Documento e observações</summary><div class="gf">${cx('forma', 'Forma de pagamento', `<select id="l-forma">${opc([['','Não informar'],'Pix','Dinheiro','Boleto','Cartão','Transferência','Cheque','Prazo safra','Troca por grãos'], l.forma || '')}</select>`)}${cx('nd', 'Número do documento', inp('l-doc', l.documento))}<div class="w" id="l-anx"></div>${cx('obs', 'Observações', `<textarea id="l-obs" rows="2">${esc(l.obs)}</textarea>`, '', 'w')}</div></details>
    ${rodape(!id || l.rascunho ? '<button type="button" class="bt" data-rasc>Salvar rascunho</button>' : '')}</form>`, {c:'lancamentos', id:id || null, L:1, fn:() => salvaL()});
  montaCat(l.catId, l.subId); montaRat(Object.fromEntries((l.rateio || []).map(r => [r.talhaoId, r.valor]))); montaAnx(); mostraL(true);
  if (l.qtd != null || l.unitario != null) $('b-qtd').open = true;
}
const val = i => $(i) ? $(i).value.trim() : '';
const V$ = i => ler(val(i)); // número do campo
function montaCat(c, s) {
  const t = val('l-tipo'), g = B.plano.filter(x => x.natureza === t && (!x.arq || x.id === c)), ar = [...new Set(g.map(x => x.area))];
  $('l-cat').innerHTML = '<option value="">Escolha</option>' + ar.map(a => { const q = g.filter(x => x.area === a); return q.length === 1 && q[0].nome === a ? opc([[q[0].id, a]], c) : `<optgroup label="${esc(a)}">${opc(q.map(x => [x.id, x.nome]), c)}</optgroup>`; }).join('');
  if (!c && g.length === 1) $('l-cat').value = g[0].id; montaSub(s);
}
function montaSub(s) { const g = pega('plano', val('l-cat')); $('l-sub').innerHTML = '<option value="">Não informar</option>' + (g ? opc(g.subs.filter(x => !x.arq || x.id === s).map(x => [x.id, x.nome]), s) : ''); }
function sugere() {
  const q = sem(val('l-busca')), t = val('l-tipo'), a = []; if (q.length > 1) for (const g of B.plano) if (g.natureza === t && !g.arq) for (const s of g.subs) if (!s.arq && a.length < 30 && q.split(/\s+/).every(p => sem(s.nome + ' ' + g.nome).includes(p))) a.push([sem(s.nome).startsWith(q) ? 0 : 1, g, s]);
  a.sort((x, y) => x[0] - y[0]); $('l-sug').hidden = q.length < 2; $('l-sug').innerHTML = a.map(([, g, s]) => `<button type="button" data-cs="${esc(g.id)}" data-ss="${esc(s.id)}">${esc(s.nome)} <span class="dim">${esc([...new Set([g.area, g.nome])].join(', '))}</span></button>`).join('') || '<p class="dim" style="padding:10px">Nada com esse nome. Escolha abaixo.</p>';
}
function dividir(total, n) { const c = cent(total), b = Math.floor(c / n); return Array.from({length:n}, (_, i) => (i === n - 1 ? c - b * (n - 1) : b) / 100); }
const maisMeses = (d, n) => { const a = dia(d), u = new Date(a.getFullYear(), a.getMonth() + n + 1, 0).getDate(); return iso(new Date(a.getFullYear(), a.getMonth() + n, Math.min(a.getDate(), u))); };
function geraParc() {
  if (FL.trava) return; const c = val('l-cond'), n = Math.min(120, Math.max(2, parseInt(val('l-n')) || 2)), v = V$('l-valor'), d = val('l-venc') || hoje();
  if (c !== 'parc' || !(v > 0)) { $('l-parc').innerHTML = c === 'parc' ? '<p class="nota">Digite o valor total para ver as parcelas.</p>' : ''; return; }
  const p = FL.parc && FL.parc.length > 1 ? FL.parc : dividir(v, n).map((x, i) => ({venc:maisMeses(d, i), valor:x})); FL.parc = null;
  $('l-parc').innerHTML = p.map((x, i) => `<div class="rl"><span style="flex:none;width:2em">${i + 1}ª</span><input type="date" id="lp-d-${i}" value="${esc(x.venc)}" aria-label="Vencimento da parcela ${i + 1}" style="flex:1"><input id="lp-v-${i}" inputmode="decimal" value="${esc(x.valor.toFixed(2).replace('.', ','))}" aria-label="Valor da parcela ${i + 1}"></div>`).join('');
}
function montaRat(v = {}) {
  const p = val('l-prop'), s = val('l-safra'), T = B.talhoes.filter(t => v[t.id] != null || (!t.arq && (!p || t.propId === p) && (!s || t.safraId === s)));
  $('l-rat').innerHTML = T.length ? `<p style="font-weight:600">Dividir entre talhões</p><p class="nota">Marque os talhões. O Financeiro mostra o valor uma vez, e cada talhão recebe só a sua parte.</p>${T.map(t => `<div class="rl"><label><input type="checkbox" class="rc1" id="lr-${esc(t.id)}" data-t="${esc(t.id)}" ${v[t.id] != null ? 'checked' : ''}><span>${esc(t.nome)} <span class="dim">${esc(junta(t.cultura, t.area ? nf(t.area) + ' ha' : ''))}</span></span></label><input id="lv-${esc(t.id)}" inputmode="decimal" aria-label="Parte de ${esc(t.nome)}" value="${v[t.id] != null ? esc(v[t.id].toFixed(2).replace('.', ',')) : ''}"></div>`).join('')}<div class="acts" style="margin-top:8px"><button type="button" class="bt" data-rat="igual">Dividir igual</button><button type="button" class="bt" data-rat="area">Dividir pela área</button></div><p class="nota" id="l-rtxt" role="status" style="margin-top:8px"></p>` : '<p class="nota">Sem talhões nesta propriedade e safra para dividir o custo.</p>';
  contaRat();
}
const marcados = () => [...document.querySelectorAll('.rc1:checked')].map(e => e.dataset.t);
function rateia(m) {
  const t = marcados(), v = V$('l-valor'); if (!t.length || !(v > 0)) return errou(t.length ? 'Digite o valor total primeiro.' : 'Marque os talhões primeiro.');
  let q; if (m === 'igual') q = dividir(v, t.length); else { const a = t.map(i => num(pega('talhoes', i).area)), A = a.reduce((x, y) => x + y, 0); if (a.some(x => !x)) return errou('Há talhão marcado sem área cadastrada.'); let r = cent(v); q = a.map((x, i) => { const c = i === a.length - 1 ? r : Math.round(cent(v) * x / A); r -= c; return c / 100; }); }
  t.forEach((i, k) => $('lv-' + i).value = q[k].toFixed(2).replace('.', ',')); FL.modo = m; errou(''); contaRat();
}
function contaRat() { const e = $('l-rtxt'); if (!e) return; const t = marcados(), v = num(V$('l-valor')), s = soma(t, i => V$('lv-' + i)); e.textContent = t.length ? t.length === 1 && !s ? 'O valor inteiro vai para este talhão.' : `Dividido ${rs(s)} de ${rs(v)}${cent(s) === cent(v) ? '. Confere.' : '. Diferença de ' + rs(Math.abs(v - s)) + '.'}` : ''; }
function montaAnx() { $('l-anx').innerHTML = FL.anexos.map((a, i) => `<div class="rl">${/^image\//.test(a.tipo || '') && /^[\w-]+$/.test(a.id) ? `<img src="/_blob/${a.id}" alt="" style="width:56px;height:44px;object-fit:cover;border-radius:8px">` : ''}<span style="flex:1;overflow-wrap:anywhere">${/^[\w-]+$/.test(a.id) ? `<a href="/_blob/${a.id}" target="_blank" rel="noopener">${esc(a.nome)}</a>` : esc(a.nome)}</span><button type="button" class="bt" data-tiranx="${i}">Remover</button></div>`).join('') + (assets ? '<button type="button" class="bt" data-anx>Anexar foto ou PDF</button>' : '<p class="nota">Anexos não estão disponíveis nesta visualização.</p>'); }
const calcula = () => { const q = V$('l-qtd'), u = V$('l-unit'); return q > 0 && u > 0 ? cent(q * u - num(V$('l-menos')) + num(V$('l-mais'))) / 100 : null; };
function mostraL(ini) {
  const t = val('l-tipo'), tr = t === 'Transferência', c = tr ? 'pago' : val('l-cond'), h = (i, x) => { const e = $('b-' + i); if (e) e.hidden = x; };
  $('l-dica').textContent = DICA[t] || ''; ['busca','cat','sub','forn','qtd','vinc','cond'].forEach(i => h(i, tr)); h('conta2', !tr); h('div', t !== 'Dívida' || !B.dividas.length); h('pg', c !== 'pago'); h('conta', c !== 'pago'); h('venc', c === 'pago'); h('n', c !== 'parc');
  const k = calcula(); $('l-conta-txt').textContent = k == null ? '' : `Conta: ${rs(k)}`; h('just', k == null || cent(k) === cent(V$('l-valor')));
  if (ini) geraParc();
}
function montaL() {
  const a = FL.id ? limpo(pega('lancamentos', FL.id)) : {id:novoId(), criadoEm:new Date().toISOString()}, t = val('l-tipo'), tr = t === 'Transferência';
  const l = {...a, tipo:t, data:val('l-data'), descricao:val('l-desc'), catId:tr ? '' : val('l-cat'), subId:tr ? '' : val('l-sub'), valor:V$('l-valor'), fornecedor:tr ? '' : val('l-forn'), qtd:V$('l-qtd'), unidade:val('l-un'), unitario:V$('l-unit'), desconto:V$('l-menos'), acrescimo:V$('l-mais'), ajuste:val('l-just'), propId:tr ? '' : val('l-prop'), safraId:tr ? '' : val('l-safra'), maquinaId:val('l-maq'), loteId:val('l-lote'), forma:val('l-forma'), documento:val('l-doc'), anexos:FL.anexos, contratoId:FL.contratoId, fixoId:FL.fixoId, fixoMes:FL.fixoMes, dividaId:t === 'Dívida' ? val('l-div') : FL.dividaId || a.dividaId || '', vinc:FL.vinc || a.vinc || '', obs:val('l-obs')};
  if (!FL.trava) Object.assign(l, {cond:tr ? 'pago' : val('l-cond'), pg:val('l-pg'), venc:val('l-venc'), n:parseInt(val('l-n')) || 2, contaId:val('l-conta'), contaDest:tr ? val('l-conta2') : ''});
  return l;
}
async function salvaL(rasc) {
  const l = montaL(), a = FL.id && pega('lancamentos', FL.id), nao = (t, i) => { errou(t); if (i && $(i)) { const d = $(i).closest('details'); if (d) d.open = true; $(i).focus(); } };
  for (const [k, n, i] of [['valor','Valor total','l-valor'],['qtd','Quantidade','l-qtd'],['unitario','Valor unitário','l-unit'],['desconto','Desconto','l-menos'],['acrescimo','Acréscimo','l-mais']]) if (Number.isNaN(l[k])) return nao(`${n}: digite só números, como 1.234,56.`, i);
  if (!l.descricao) return nao('Preencha a descrição.', 'l-desc');
  if (rasc) { l.rascunho = true; l.parcelas = []; l.rateio = marcados().map(i => ({talhaoId:i, valor:num(V$('lv-' + i))})); return fimL(l, 'Rascunho salvo. Ele não entra nas contas.'); }
  delete l.rascunho; const tr = l.tipo === 'Transferência';
  if (!(l.valor > 0)) return nao('Digite o valor total.', 'l-valor'); if (!l.data) return nao('Preencha a data.', 'l-data');
  if (!tr && !l.catId) return nao('Escolha a categoria.', 'l-cat');
  if (tr && (!l.contaId || !l.contaDest || l.contaId === l.contaDest)) return nao(B.contas.length < 2 ? 'Cadastre as duas contas em Financeiro, Contas e saldo.' : 'Escolha duas contas diferentes.', 'l-conta');
  const k = calcula(); if (k != null && cent(k) !== cent(l.valor) && !l.ajuste && !FL.trava) { mostraL(); return nao(`Quantidade vezes preço dá ${rs(k)}. Corrija ou escreva o motivo do ajuste.`, 'l-just'); }
  const R = tr ? [] : marcados(); l.rateio = R.map(i => ({talhaoId:i, valor:R.length === 1 && !V$('lv-' + i) ? l.valor : num(V$('lv-' + i))})); l.modo = FL.modo || l.modo || 'valor';
  if (R.length && l.rateio.reduce((t, r) => t + cent(r.valor), 0) !== cent(l.valor)) { contaRat(); return nao('A divisão entre talhões não fecha com o valor total.', 'lv-' + R[0]); }
  if (!FL.trava) {
    const un = {id:'1', valor:l.valor};
    if (l.cond === 'pago') { if (!l.pg) return nao('Preencha a data do pagamento.', 'l-pg'); l.parcelas = [{...un, venc:l.pg, baixas:[{id:novoId(), data:l.pg, valor:l.valor, juros:0, contaId:l.contaId, contaDest:l.contaDest}]}]; }
    else if (l.cond === 'aberto') { if (!l.venc) return nao('Preencha o vencimento.', 'l-venc'); l.parcelas = [{...un, venc:l.venc, baixas:[]}]; }
    else { l.parcelas = []; for (let i = 0; $('lp-d-' + i); i++) l.parcelas.push({id:String(i + 1), venc:val('lp-d-' + i), valor:V$('lp-v-' + i), baixas:[]}); if (l.parcelas.some(p => !p.venc || !(p.valor > 0))) return nao('Confira data e valor de cada parcela.'); if (l.parcelas.reduce((t, p) => t + cent(p.valor), 0) !== cent(l.valor)) return nao(`As parcelas somam ${rs(soma(l.parcelas, p => p.valor))}, diferente do total.`, 'lp-v-0'); }
    // guarda pagamentos estornados junto da primeira parcela
    if (a) { const e = parc(a).flatMap(p => (p.baixas || []).filter(b => b.est)); if (e.length) l.parcelas[0].baixas.push(...e); }
  }
  const dup = B.lancamentos.find(x => x.id !== l.id && vale(x) && x.tipo === l.tipo && ((l.documento && x.documento === l.documento && sem(x.fornecedor) === sem(l.fornecedor)) || (x.data === l.data && cent(x.valor) === cent(l.valor) && (sem(x.descricao) === sem(l.descricao) || (l.fornecedor && sem(x.fornecedor) === sem(l.fornecedor))))));
  if (dup && !dlg.sei) { dlg.sei = 1; return errou(`Parece repetido: "${dup.descricao}", ${rs(dup.valor)}, de ${dt(dup.data)}. Toque em Salvar de novo se for outro.`); }
  if (a && !a.rascunho) {
    const m = [], c = (n, x, y) => { if (x !== y) m.push(`${n}: ${x || 'vazio'} para ${y || 'vazio'}`); };
    c('Valor', rs(a.valor), rs(l.valor)); c('Data', dt(a.data), dt(l.data)); c('Descrição', a.descricao, l.descricao); c('Tipo', a.tipo, l.tipo); c('Categoria', nomeCat(catDe(a)), nomeCat(catDe(l))); c('Fornecedor', a.fornecedor || '', l.fornecedor); c('Propriedade', nomeDe('propriedades', a.propId), nomeDe('propriedades', l.propId)); c('Safra', nomeDe('safras', a.safraId), nomeDe('safras', l.safraId));
    const z = x => (x.rateio || []).map(r => nomeDe('talhoes', r.talhaoId) + ' ' + rs(r.valor)).join(' + '), pz = x => parc(x).map(p => dt(p.venc) + ' ' + rs(p.valor)).join(' + '); c('Talhões', z(a), z(l)); c('Parcelas', pz(a), pz(l)); if (m.length) conta(l, m.join('; '));
  }
  return fimL(l, 'Lançamento salvo.');
}
async function fimL(l, t) { $('salvar').disabled = true; if (await grava('lancamentos', l)) { fecha(); avisa(t); } else { $('salvar').disabled = false; errou('Não foi salvo. O que você digitou continua aqui.'); } }

// ---------- ficha, pagamentos e estornos ----------
function ficha(id) {
  const l = pega('lancamentos', id); if (!l) return; if (l.rascunho) return abreL(id);
  const ln = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '', tr = l.tipo === 'Transferência', rec = l.tipo === 'Receita', ct = b => tr ? `de ${esc(nomeDe('contas', b.contaId))} para ${esc(nomeDe('contas', b.contaDest))}` : b.contaId ? esc(nomeDe('contas', b.contaId)) : '';
  janela(l.descricao, `<p style="margin:8px 0 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:26px">${rs(l.valor)}</b>${etq(stat(l))}<span class="tag">${esc(l.tipo)}</span></p>
  <dl>${ln('Data', dt(l.data))}${ln('Categoria', esc(nomeCat(catDe(l))))}${ln(rec ? 'Cliente' : 'Fornecedor', esc(l.fornecedor))}${ln('Quantidade', l.qtd ? `${nf(l.qtd, 3)} ${esc(l.unidade)}${l.unitario ? ' a ' + rs(l.unitario) : ''}` : '')}${ln('Ajuste no total', esc(l.ajuste))}${ln('Propriedade', esc(nomeDe('propriedades', l.propId)))}${ln('Safra', esc(nomeDe('safras', l.safraId)))}${ln('Máquina', esc(nomeDe('maquinas', l.maquinaId)))}${ln('Lote', esc(nomeDe('lotes', l.loteId)))}${ln('Talhões', (l.rateio || []).map(r => `${esc(nomeDe('talhoes', r.talhaoId))}: ${rs(r.valor)}`).join('<br>'))}${ln('Forma', esc(l.forma))}${ln('Documento', esc(l.documento))}${ln('Observações', esc(l.obs))}</dl>
  ${itensFicha(l)}<h2 style="margin:18px 0 6px">${tr ? 'Movimento' : 'Parcelas e pagamentos'}</h2>${parc(l).map((p, i) => `<div style="border-top:1px solid var(--line);padding:9px 0"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 180px">${i + 1}ª, vence ${dt(p.venc)}<br><b>${rs(p.valor)}</b>${falta(p) > 0 && falta(p) < p.valor ? `, faltam ${rs(falta(p))}` : ''}</span>${falta(p) > 0 && !l.cancelado ? `<button class="bt go" data-paga="${esc(id)}" data-p="${esc(p.id)}">${rec ? 'Receber' : 'Pagar'}</button>` : ''}</div>${(p.baixas || []).map(b => `<div class="rl" style="border:0"><span class="nota" style="flex:1">${b.est ? 'Estornado: ' : rec ? 'Recebido: ' : 'Pago: '}${rs(b.valor)} em ${dt(b.data)}${b.juros ? ', mais ' + rs(b.juros) + ' de juros' : ''}${ct(b) ? ', ' + ct(b) : ''}</span>${b.est || l.cancelado || tr ? '' : `<button class="bt" data-est="${esc(id)}" data-b="${esc(b.id)}">Estornar</button>`}</div>`).join('')}</div>`).join('')}
  ${(l.anexos || []).length ? `<h2 style="margin:18px 0 6px">Documentos</h2>${l.anexos.map(a => /^[\w-]+$/.test(a.id) ? `<p style="padding:6px 0"><a href="/_blob/${a.id}" target="_blank" rel="noopener" style="font-weight:600">${esc(a.nome)}</a></p>` : '').join('')}` : ''}
  <div style="margin-top:14px">${historico(l)}</div><p id="erro" role="alert"></p><div class="fim"><button class="bt bad" style="margin-right:auto" data-canc="${esc(id)}">${l.cancelado ? 'Reativar' : 'Cancelar lançamento'}</button>${l.cancelado ? '' : `${l.tipo === 'Transferência' ? '' : `<button class="bt" data-dup="${esc(id)}">Duplicar</button>`}${(l.itens || []).length ? `<button class="bt" data-edl="${esc(id)}">Parcelas</button><button class="bt" data-edc="${esc(id)}">Editar itens</button>` : `<button class="bt" data-edl="${esc(id)}">Editar</button>`}`}<button class="bt go" data-fecha>Fechar</button></div>`, {ficha:id});
}
function paga(id, pid) {
  const l = pega('lancamentos', id), p = parc(l).find(x => x.id === pid), rec = l.tipo === 'Receita';
  janela(rec ? 'Registrar recebimento' : 'Registrar pagamento', `<p class="dim" style="margin-top:6px">${esc(l.descricao)}, vence ${dt(p.venc)}. Faltam ${rs(falta(p))}.</p><form id="form" novalidate>${cx('pv', 'Valor (R$)', nIn('p-v', falta(p).toFixed(2)), 'Pode ser uma parte')}${cx('pd', 'Data', inp('p-d', hoje(), 'type="date"'))}${cx('pj', 'Juros ou multa (R$)', nIn('p-j', ''), 'Entra separado do valor original')}${cx('pc', 'Conta', `<select id="p-c"><option value="">Não informar</option>${opc(refs('contas', l.contaId), l.contaId)}</select>`)}${rodape('', rec ? 'Registrar recebimento' : 'Registrar pagamento')}</form>`, {fn:async () => {
    const v = V$('p-v'), j = V$('p-j'), n = limpo(pega('lancamentos', id)), q = parc(n).find(x => x.id === pid); if (!(v > 0) || Number.isNaN(j)) return errou('Digite valores como 1.234,56.'); if (cent(v) > cent(falta(q))) return errou(`O valor passa do que falta: ${rs(falta(q))}. O que passar é juros.`); if (!val('p-d')) return errou('Preencha a data.');
    const a = limpo(n), b = {id:novoId(), data:val('p-d'), valor:v, juros:num(j), contaId:val('p-c')}; q.baixas = [...(q.baixas || []), b]; conta(n, `${rec ? 'Recebimento' : 'Pagamento'} de ${rs(v)} em ${dt(b.data)}`); $('salvar').disabled = true;
    if (await grava('lancamentos', n)) { fecha(); avisa(rec ? 'Recebimento registrado.' : 'Pagamento registrado.', () => grava('lancamentos', a)); } else $('salvar').disabled = false;
  }});
}
async function estorna(id, bid) { const n = limpo(pega('lancamentos', id)); let v = 0; for (const p of parc(n)) for (const b of p.baixas || []) if (b.id === bid) { b.est = true; v = b.valor; } conta(n, `Estorno de ${rs(v)}`); if (await grava('lancamentos', n)) { avisa('Pagamento estornado.'); setTimeout(() => ficha(id), 60); } }
async function cancela(id, b) {
  const n = limpo(pega('lancamentos', id)); if (!n.cancelado && !dlg.certeza) { dlg.certeza = 1; b.textContent = 'Confirmar cancelamento'; return errou('O lançamento sai das contas, mas continua guardado em Cancelados.'); }
  n.cancelado = !n.cancelado; conta(n, n.cancelado ? 'Lançamento cancelado' : 'Lançamento reativado'); if (await grava('lancamentos', n)) { fecha(); avisa(n.cancelado ? 'Lançamento cancelado.' : 'Lançamento reativado.'); }
}

// ---------- plano de contas ----------
function editaCat(id) {
  const g = id ? limpo(pega('plano', id)) : {id:novoId(), nome:'', area:'', natureza:'Despesa', ordem:1 + Math.max(0, ...B.plano.map(x => num(x.ordem))), arq:false, subs:[]};
  janela(id ? 'Editar categoria' : 'Nova categoria', `<form id="form" novalidate>${cx('cn', 'Nome', inp('c-n', g.nome))}${cx('ca', 'Grupo', inp('c-a', g.area, 'list="c-as"') + `<datalist id="c-as">${[...new Set(B.plano.map(x => x.area))].map(a => `<option value="${esc(a)}">`).join('')}</datalist>`, 'Vazio: usa o próprio nome')}${id ? '' : cx('ct', 'Tipo', `<select id="c-t">${opc(TIPOS.slice(0, 5), g.natureza)}</select>`)}${rodape(id ? `<button type="button" class="bt" data-arqcat>${g.arq ? 'Desarquivar' : 'Arquivar'}</button>` : '')}</form>`, {arqcat:g, fn:async () => { g.nome = val('c-n'); if (!g.nome) return errou('Digite o nome.'); g.area = val('c-a') || g.nome; if (!id) g.natureza = val('c-t'); if (await grava('plano', g)) { fecha(); avisa('Categoria salva.'); } }});
}
function editaSub(cid, sid) {
  const g = limpo(pega('plano', cid)), s = sid ? g.subs.find(x => x.id === sid) : {id:cid + '.' + novoId(), nome:'', arq:false};
  janela(sid ? 'Editar subcategoria' : 'Nova subcategoria', `<p class="dim" style="margin-top:6px">${esc(g.nome)}</p><form id="form" novalidate>${cx('sn', 'Nome', inp('s-n', s.nome), 'Os lançamentos antigos acompanham o novo nome.', 'w')}${rodape(sid ? `<button type="button" class="bt" data-arqsub>${s.arq ? 'Desarquivar' : 'Arquivar'}</button>` : '')}</form>`, {arqsub:() => { s.arq = !s.arq; return g; }, fn:async () => { s.nome = val('s-n'); if (!s.nome) return errou('Digite o nome.'); if (!sid) g.subs.push(s); if (await grava('plano', g)) { fecha(); avisa('Subcategoria salva.'); } }});
}
