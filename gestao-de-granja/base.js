// ---------- utilidades ----------
const $ = i => document.getElementById(i);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => typeof v === 'number' && isFinite(v) ? v : 0;
const cent = v => Math.round(num(v) * 100);
const rs = v => (cent(v) / 100 || 0).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const nf = (v, d = 2) => num(v).toLocaleString('pt-BR', {maximumFractionDigits:d});
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoje = () => iso(new Date());
const dia = s => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, m - 1, d); };
const dt = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('/') : '';
const soma = (a, f) => a.reduce((t, x) => t + num(f(x)), 0);
const novoId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
const limpo = o => JSON.parse(JSON.stringify(o));
const junta = (...a) => a.filter(Boolean).join(', ');
const sem = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const paraCampo = v => v == null || v === '' ? '' : String(v).replace('.', ',');
// "1.234,56", "1234,56", "1.500" e "12.5" viram número; vazio vira null; texto inválido vira NaN
const ler = t => {
  t = String(t).replace(/R\$|\s/g, ''); if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d+)?$/.test(t) ? +t : NaN;
};
const IC = {
  blocos:'M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z',
  inicio:'M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10', folha:'M5 19c0-9 5-14 15-14 0 10-5 14-12 14H5zm0 0c3-5 6-7 9-9', gado:'M4 6c1 3 3 3 5 3h6c2 0 4 0 5-3M8 9l1 9c1 2 5 2 6 0l1-9M10 13h.01M14 13h.01',
  dinheiro:'M12 3v18M17 7c-1-2-9-3-9 1s9 3 9 7-8 4-10 1', trator:'M4 14V7h7l2 6h6v3M7 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM11 17h4M16 13V8',
  caixa:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9', pino:'M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', grafico:'M4 20h17M7 16v-5M12 16V6M17 16v-8',
  ajuste:'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', mais:'M12 5v14M5 12h14', menu:'M4 7h16M4 12h16M4 17h16', sino:'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  sobe:'M4 17l6-6 4 4 6-8M15 7h5v5', desce:'M4 7l6 6 4-4 6 8M15 17h5v-5', agenda:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', nota:'M5 4h14v12l-4 4H5zM8 9h8M8 13h5', balanca:'M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z', gota:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', saca:'M8 4h8l-2 3c4 3 5 6 5 9 0 4-2 5-7 5s-7-1-7-5c0-3 1-6 5-9zM9 14h6', lupa:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5', ia:'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16l1 2 2 1-2 1-1 2-1-2-2-1 2-1z', foto:'M4 8h4l2-3h4l2 3h4v11H4zM12 16.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', gente:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-8 12-8 12 0M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6'
};
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

// ---------- cadastros ----------
// campo: [chave, rótulo, tipo, opções]; tipo com * é obrigatório
const D = {
  propriedades:{um:'Propriedade', ic:'pino', arq:1, f:[['nome','Nome','texto*'],['area','Área total (ha)','num'],['municipio','Município','texto'],['valor','Valor da terra (R$)','num',{dica:'Para o patrimônio'}],['obs','Observações','longo']]},
  safras:{um:'Safra', ic:'folha', arq:1, f:[['nome','Nome','texto*',{dica:'Exemplo: Safra 2027/2028'}],['status','Situação','sel',{o:[['andamento','Em andamento'],['planejada','Planejada'],['concluida','Concluída']]}],['inicio','Começo','data',{dica:'Sem data, uso julho a junho'}],['fim','Fim','data']]},
  talhoes:{um:'Talhão', ic:'folha', arq:1, anx:1, f:[['nome','Nome','texto*'],['propId','Propriedade','ref',{r:'propriedades'}],['safraId','Safra','ref*',{r:'safras'}],['cultura','Cultura','sel',{o:['Soja','Milho','Trigo','Aveia','Cobertura','Outra']}],['area','Área (ha)','num'],['variedade','Variedade','texto'],['plantio','Data do plantio','data'],['populacao','População (sementes/ha)','num'],['meta','Meta de produtividade (sacas/ha)','num'],['estadio','Estádio da cultura','texto',{dica:'Exemplo: V3, R5'}],['prevColheita','Previsão de colheita','data'],['areaColhida','Área colhida (ha)','num'],['producao','Produção colhida (sacas)','num',{dica:'Só se não registrar as cargas da colheita'}],['obs','Observações','longo']]},
  operacoes:{um:'Operação', ic:'trator', anx:1, f:[['talhaoId','Talhão','ref*',{r:'talhoes'}],['sit','Situação','sel',{o:[['feita','Feita'],['plan','Planejada']]}],['tipo','Tipo','sel',{o:['Preparo de solo','Plantio','Adubação','Aplicação','Colheita','Análise de solo','Monitoramento','Outra']}],['data','Data','data*'],['produto','Produto ou serviço','texto'],['dose','Dose','texto',{dica:'Exemplo: 60 kg/ha'}],['maquinaId','Máquina','ref',{r:'maquinas'}],['itemId','Insumo do estoque','ref',{r:'estoque',dica:'A quantidade usada sai do estoque'}],['qtd','Quantidade usada','num'],['carencia','Carência (dias)','num',{dica:'Aviso na agenda quando puder colher'}],['custo','Custo da operação (R$)','num',{w:1,dica:'Vira despesa sozinho. Deixe vazio se já lançou no Financeiro.'}],['obs','Observações','longo']]},
  tarefas:{um:'Tarefa', ic:'agenda', f:[['descricao','O que fazer','texto*',{w:1}],['data','Prazo','data*'],['prioridade','Prioridade','sel',{o:['Normal','Alta','Baixa']}],['responsavelId','Responsável','ref',{r:'equipe'}],['modulo','Área','sel',{o:['Geral','Lavoura','Pecuária','Financeiro','Gestão']}],['propId','Propriedade','ref',{r:'propriedades'}],['feita','Situação','sel',{o:[['nao','Pendente'],['sim','Feita']]}],['obs','Observações','longo']]},
  notas:{um:'Anotação', ic:'nota', anx:1, f:[['texto','O que aconteceu','longo*'],['data','Data','data*'],['pasta','Pasta','sel',{o:['Resumo','Gado','Lavoura']}],['sub','Subdivisão','pasta'],['propId','Propriedade','ref',{r:'propriedades'}],['talhaoId','Talhão','ref',{r:'talhoes'}],['loteId','Lote','ref',{r:'lotes'}]]},
  pastagens:{um:'Pastagem', ic:'pino', arq:1, f:[['nome','Nome','texto*'],['propId','Propriedade','ref',{r:'propriedades'}],['area','Área (ha)','num'],['forrageira','Forrageira','texto',{dica:'Exemplo: braquiária, milheto'}],['obs','Observações','longo']]},
  lotes:{um:'Lote', ic:'gado', arq:1, anx:1, f:[['nome','Nome do lote','texto*'],['categoria','Categoria','sel',{o:['Terneiros','Novilhas','Garrotes','Bois','Vacas','Touros','Misto']}],['propId','Propriedade','ref',{r:'propriedades'}],['pastoId','Pastagem','ref',{r:'pastagens'}],['fase','Fase','sel',{o:['Cria','Recria','Engorda']}],['cabecas','Cabeças no começo','num*'],['entrada','Data de entrada','data'],['peso','Peso médio inicial (kg)','num'],['pesoMeta','Peso para venda (kg)','num'],['custoInicial','Valor do lote na entrada (R$)','num',{dica:'Só se não lançou a compra em Gastos'}],['origem','Origem','texto'],['obs','Observações','longo']]},
  movgado:{um:'Entrada ou saída de gado', ic:'gado', f:[['loteId','Lote','ref*',{r:'lotes'}],['tipo','Tipo','sel',{o:['Compra','Venda','Nascimento','Morte','Mudança de lote']}],['qtd','Cabeças','num*'],['data','Data','data*'],['destId','Lote de destino','ref',{r:'lotes',dica:'Só para mudança de lote'}],['peso','Peso médio (kg)','num'],['obs','Observações','longo',{dica:'O valor da compra ou venda entra no Financeiro, ligado ao lote.'}]]},
  manejos:{um:'Manejo ou pesagem', ic:'gado', f:[['loteId','Lote','ref*',{r:'lotes'}],['tipo','Tipo','sel',{o:['Pesagem','Vacinação','Vermifugação','Medicação','Alimentação','Castração','Identificação','Outro']}],['data','Data','data*'],['peso','Peso médio (kg)','num',{dica:'Para pesagens'}],['produto','Produto','texto'],['proxima','Repetir em','data',{dica:'Próxima dose ou pesagem'}],['carencia','Carência (dias)','num'],['custo','Custo (R$)','num',{dica:'Vira despesa sozinho. Deixe vazio se já lançou no Financeiro.'}],['obs','Observações','longo']]},
  maquinas:{um:'Máquina', ic:'trator', arq:1, anx:1, f:[['nome','Nome','texto*'],['tipo','Tipo','sel',{o:['Trator','Colheitadeira','Plantadeira','Pulverizador','Carreta','Caminhão','Caminhonete','Implemento','Outro']}],['marca','Marca','texto'],['modelo','Modelo','texto'],['ano','Ano','texto'],['serie','Número de série','texto'],['horas','Horímetro inicial (h)','num'],['revisao','Próxima revisão (h)','num'],['revData','Próxima revisão (data)','data'],['valor','Valor hoje (R$)','num'],['vida','Anos que ainda vai usar','num'],['valorFinal','Valor no fim desse tempo (R$)','num'],['aluguel','Quanto custaria contratar (R$ por hora)','num'],['propId','Propriedade','ref',{r:'propriedades'}],['obs','Observações','longo']]},
  manutencoes:{um:'Serviço de máquina', ic:'trator', anx:1, f:[['maquinaId','Máquina','ref*',{r:'maquinas'}],['tipo','Tipo','sel',{o:['Abastecimento','Manutenção preventiva','Conserto','Troca de óleo','Lubrificação','Troca de peça','Outro']}],['data','Data','data*'],['descricao','Serviço ou peça','texto'],['horas','Horímetro (h)','num'],['litros','Litros','num'],['custo','Custo (R$)','num',{w:1,dica:'Vira despesa sozinho. Deixe vazio se já lançou no Financeiro.'}],['obs','Observações','longo']]},
  estoque:{um:'Item de estoque', ic:'caixa', arq:1, anx:1, f:[['nome','Nome do item','texto*'],['grupo','Grupo','sel',{o:['Sementes','Fertilizantes','Defensivos','Combustíveis','Lubrificantes','Ração e sal','Medicamentos','Peças','Ferramentas','Outros']}],['unidade','Unidade','texto*',{dica:'Exemplo: kg, litro, saca'}],['inicial','Quantidade inicial','num'],['minimo','Avisar quando chegar a','num'],['preco','Preço por unidade (R$)','num',{dica:'Para o valor guardado e o consumo'}],['validade','Validade','data'],['local','Onde fica','texto'],['propId','Propriedade','ref',{r:'propriedades'}]]},
  movimentos:{um:'Movimento de estoque', ic:'caixa', f:[['itemId','Item','ref*',{r:'estoque'}],['tipo','Tipo','sel',{o:['Entrada','Saída','Devolução','Ajuste a mais','Ajuste a menos']}],['qtd','Quantidade','num*'],['data','Data','data*'],['maquinaId','Usado na máquina','ref',{r:'maquinas'}],['loteId','Usado no lote','ref',{r:'lotes'}],['obs','Observações','longo']]},
  pessoas:{um:'Destinatário', ic:'gente', arq:1, anx:1, f:[['nome','Nome','texto*'],['tipo','Tipo','sel',{o:['Loja','Cooperativa','Posto','Prestador de serviço','Funcionário','Banco','Governo','Vendedor de terra ou gado','Comprador','Outro']}],['telefone','Telefone','texto'],['extrato','Como aparece no extrato','longo',{dica:'Um nome por linha. O site reconhece sozinho ao importar.'}],['obs','Observações','longo']]},
  fixos:{um:'Gasto fixo', ic:'agenda', arq:1, f:[['nome','Nome','texto*',{dica:'Exemplo: salário, energia, internet'}],['tipo','Tipo','sel',{o:['Despesa','Pessoal','Receita']}],['valor','Valor (R$)','num*'],['dia','Dia do vencimento','num*'],['periodo','Repete','sel',{o:['Mensal','Anual']}],['inicio','Começa em','data*'],['fim','Termina em','data',{dica:'Vazio continua sempre'}],['fornecedor','Para quem','texto'],['categoria','Categoria','plano',{w:1}],['propId','Propriedade','ref',{r:'propriedades'}]]},
  dividas:{um:'Dívida', ic:'grafico', arq:1, anx:1, f:[['nome','Nome','texto*',{dica:'Exemplo: custeio da soja, trator'}],['credor','Banco ou credor','texto'],['valor','Valor emprestado (R$)','num*'],['jaPago','Principal já pago antes (R$)','num',{dica:'O que pagou antes de usar o site'}],['taxa','Juros (% ao ano)','num'],['data','Data do contrato','data'],['fim','Termina em','data'],['obs','Observações','longo']]},
  equipe:{um:'Pessoa da equipe', ic:'gente', arq:1, f:[['nome','Nome','texto*'],['vinculo','Vínculo','sel',{o:['Funcionário','Prestador','Família']}],['funcao','Função','texto'],['contato','Contato','texto'],['obs','Observações','longo']]},
  orcamento:{um:'Valor planejado', ic:'grafico', f:[['safraId','Safra','ref*',{r:'safras'}],['grupo','Grupo de despesa','grupo'],['valor','Valor planejado (R$)','num*'],['propId','Propriedade','ref',{r:'propriedades',dica:'Vazio vale para a fazenda toda'}],['obs','Observações','longo']]},
  contratos:{um:'Venda de grãos', ic:'saca', anx:1, f:[['nome','Comprador','texto*'],['safraId','Safra','ref*',{r:'safras'}],['cultura','Cultura','sel',{o:['Soja','Milho','Trigo','Aveia','Outra']}],['tipo','Tipo','sel',{o:['Preço fixo','Preço a fixar','Troca por insumos']}],['sacas','Sacas (60 kg)','num*'],['preco','Preço por saca (R$)','num',{dica:'Deixe vazio se ainda não fixou'}],['data','Data do negócio','data*'],['entrega','Entregar até','data'],['pagamento','Data do pagamento','data'],['propId','Propriedade','ref',{r:'propriedades'}],['numero','Número do contrato','texto'],['obs','Observações','longo']]},
  cargas:{um:'Carga da colheita', ic:'saca', anx:1, f:[['talhaoId','Talhão','ref*',{r:'talhoes'}],['data','Data','data*'],['liquido','Peso líquido (kg)','num*',{dica:'Já com os descontos do romaneio'}],['umidade','Umidade (%)','num'],['impureza','Impureza (%)','num'],['destino','Destino','texto',{dica:'Exemplo: cooperativa, silo próprio'}],['contratoId','Entregue na venda','ref',{r:'contratos'}],['romaneio','Romaneio','texto'],['placa','Placa','texto'],['obs','Observações','longo']]},
  chuvas:{um:'Chuva', ic:'gota', f:[['data','Data','data*'],['mm','Quantidade (mm)','num*'],['propId','Propriedade','ref',{r:'propriedades'}],['obs','Observações','longo']]},
  monitor:{um:'Monitoramento', ic:'lupa', anx:1, f:[['talhaoId','Talhão','ref*',{r:'talhoes'}],['data','Data','data*'],['tipo','O que é','sel',{o:['Praga','Doença','Planta daninha','Deficiência','Outro']}],['alvo','Nome','texto*',{dica:'Exemplo: lagarta, ferrugem, buva'}],['nivel','Nível','sel',{o:['Baixo','Médio','Alto']}],['acao','O que fazer','longo'],['obs','Observações','longo']]},
  documentos:{um:'Documento', ic:'nota', arq:1, anx:1, f:[['nome','Nome','texto*'],['tipo','Tipo','sel',{o:['CAR','ITR','CCIR','Matrícula','Licença ambiental','Outorga de água','Arrendamento','Financiamento','Seguro','Veículo ou máquina','Outro']}],['propId','Propriedade','ref',{r:'propriedades'}],['validade','Vence em','data'],['obs','Observações','longo']]},
  contas:{um:'Conta ou caixa', ic:'dinheiro', arq:1, f:[['nome','Nome','texto*',{dica:'Exemplo: Banco, Dinheiro em mãos'}],['inicial','Saldo inicial (R$)','num'],['desde','Saldo contado em','data',{dica:'Pagamentos antes dessa data não mudam o saldo'}]]}
};
const COM_SAFRA = ['talhoes','operacoes','orcamento','contratos','cargas','monitor'];
const DO_TALHAO = ['operacoes','cargas','monitor'];
const PAI = {operacoes:['talhoes','talhaoId'], cargas:['talhoes','talhaoId'], monitor:['talhoes','talhaoId'], manejos:['lotes','loteId'], movgado:['lotes','loteId'], manutencoes:['maquinas','maquinaId'], movimentos:['estoque','itemId']};
const MENU = [['visao-geral','Início','inicio'],['gastos','Gastos','dinheiro'],['financeiro','Financeiro','grafico'],['valeapena','Vale a pena?','balanca'],['paineis','Meus painéis','blocos'],['Dia a dia'],['agenda','Agenda','agenda'],['resumo','Resumo do dia','nota'],['Produção'],['lavoura','Lavoura','folha'],['pecuaria','Pecuária','gado'],['vendas','Vendas de grãos','saca'],['Estrutura',null,'dobra'],['maquinas','Máquinas','trator'],['estoque','Estoque e compras','caixa'],['terras','Terras','pino'],['seguros','Seguros','nota'],['equipe','Equipe','gente'],['documentos','Documentos','nota'],['mapas','Mapas','pino'],['Consultas'],['relatorios','Relatórios','grafico'],['configuracoes','Configurações','ajuste']];

// ---------- estado ----------
const S = {v:'visao-geral', prop:'', safra:'', per:'', de:'', ate:'', tab:{}, det:null, des:null, f:{tipo:'', sit:'', area:'', ord:'data', q:''}, max:60};
const B = {config:[], plano:[], lancamentos:[], analises:[], fechamentos:[]}; for (const k in D) B[k] = [];
let db = null, assets = null, down = null, ia = null, iaFoto = false, iaWeb = false, iaAge = false, estado = 'abrindo', dlg = null, ultima = null;
const pega = (c, id) => B[c].find(x => x.id === id);
const nomeDe = (c, id) => { const x = pega(c, id); return x ? x.nome : ''; };
const propDe = (c, r) => PAI[c] ? (pega(PAI[c][0], r[PAI[c][1]]) || {}).propId || '' : r.propId || (r.talhaoId ? (pega('talhoes', r.talhaoId) || {}).propId : '') || '';
const lista = c => B[c].filter(r => !r.arq && (!S.prop || propDe(c, r) === S.prop) && (!COM_SAFRA.includes(c) || !S.safra || r.safraId === S.safra));
const porData = (a, b) => String(b.data || '').localeCompare(String(a.data || ''));
function periodo() {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  if (S.per === 'mes') return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
  if (S.per === '30') return [iso(new Date(y, m, d.getDate() - 29)), hoje()];
  if (S.per === 'ano') return [y + '-01-01', y + '-12-31'];
  if (S.per === 'datas') return [S.de || '0000', S.ate || '9999'];
  return null;
}
const noPer = d => { const p = periodo(); return !p || (d >= p[0] && d <= p[1]); };
const saldo = i => saldoL(i);
const opFeita = o => !['plan','canc'].includes(o.sit);
const sacas = c => num(c.liquido) / 60;
const prod = t => { const c = B.cargas.filter(x => x.talhaoId === t.id); return c.length ? soma(c, sacas) : num(t.producao); };
// colheita encerrada: área colhida informada, ou produção digitada sem cargas
const fimC = t => num(t.areaColhida) > 0 || (num(t.producao) > 0 && !B.cargas.some(c => c.talhaoId === t.id));
const espera1 = t => fimC(t) ? prod(t) : Math.max(prod(t), num(t.meta) * num(t.area));
const horas = m => Math.max(num(m.horas), ...B.manutencoes.filter(x => x.maquinaId === m.id).map(x => num(x.horas)), ...B.operacoes.filter(x => x.maquinaId === m.id && opFeita(x)).map(x => num(x.hFim)));
const mais15 = () => { const d = new Date(); d.setDate(d.getDate() + 15); return iso(d); };
const revisar = m => (num(m.revisao) > 0 && m.revisao - horas(m) < 50) || (!!m.revData && m.revData <= mais15());
const vencido = i => (!!i.validade && i.validade < hoje() && saldo(i) > 0) || loteVencido(i);
const baixo = i => saldo(i) < 0 || (num(i.minimo) > 0 && saldo(i) <= i.minimo) || vencido(i);
const cabecas = l => num(l.cabecas) + soma(B.movgado, m => m.loteId === l.id ? (['Compra','Nascimento'].includes(m.tipo) ? m.qtd : -num(m.qtd)) : m.destId === l.id && m.tipo === 'Mudança de lote' ? m.qtd : 0);
const pesagens = l => { const a = B.manejos.filter(m => m.loteId === l.id && m.tipo === 'Pesagem' && num(m.peso)).map(m => ({data:m.data, peso:m.peso})); if (num(l.peso)) a.push({data:l.entrada || '', peso:l.peso}); return a.sort((p, q) => p.data.localeCompare(q.data)); };
const pesoDe = l => { const p = pesagens(l); return p.length ? p[p.length - 1].peso : 0; };
// ganho médio diário: (último peso - primeiro peso) / dias entre as duas datas
function gmd(l) { const p = pesagens(l).filter(x => x.data); if (p.length < 2) return null; const a = p[0], b = p[p.length - 1], d = Math.round((dia(b.data) - dia(a.data)) / 864e5); return d > 0 ? {v:(b.peso - a.peso) / d, d, a, b} : null; }

// ---------- gravação ----------
let tt; function avisa(t, f) { const e = $('toast'); e.textContent = t; if (f) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.onclick = () => { e.hidden = true; f(); }; e.append(b); } e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, f ? 8000 : 4500); }
// Sem internet, registros novos esperam neste aparelho e sobem quando a conexão volta. Edições não, para não apagar o que mudou em outro lugar.
let espera = []; try { espera = JSON.parse(localStorage.getItem('granja-fila')) || []; } catch (e) {}
const guardaFila = () => { try { localStorage.setItem('granja-fila', JSON.stringify(espera)); return true; } catch (e) { return false; } };
let subindo = false;
async function sobeFila() {
  if (subindo || !db || estado !== 'ok' || navigator.onLine === false || !espera.length) return; subindo = true; let n = 0;
  while (espera.length) { const {c, r} = espera[0]; try { if (!(await db.doc(c + '/' + r.id).get()).exists) await db.doc(c + '/' + r.id).set(r); espera.shift(); guardaFila(); n++; } catch (e) { break; } }
  subindo = false; if (n) { avisa(n === 1 ? '1 registro enviado para a nuvem.' : n + ' registros enviados para a nuvem.'); logo(); }
}
async function grava(c, r) {
  if (c === 'lancamentos') { const m = fechadoMuda(r); if (m) { avisa(`${nomeMes(m)} está fechado. Reabra em Financeiro, Fechar o mês.`); return false; } }
  if (navigator.onLine === false && db && estado === 'ok') {
    if (pega(c, r.id) || c === 'config' || c === 'plano') { avisa('Sem internet: só dá para criar registros novos. Edite quando a conexão voltar.'); return false; }
    espera.push({c, r:limpo(r)}); if (!guardaFila()) { espera.pop(); avisa('Sem internet e sem espaço neste aparelho. Nada foi salvo.'); return false; }
    B[c].push(limpo(r)); logo(); setTimeout(() => avisa('Guardado neste aparelho. Sobe quando a internet voltar.'), 0); return true;
  }
  if (!db || estado !== 'ok') { avisa('Sem conexão com os dados. Nada foi salvo.'); return false; }
  try { await db.doc(c + '/' + r.id).set(limpo(r)); return true; } catch (e) { avisa('Não consegui salvar. Confira a internet e tente de novo.'); return false; }
}
const conta = (r, t) => { r.hist = [...(r.hist || []), {em:new Date().toISOString(), t}].slice(-60); return r; };
function usos(c, id) {
  const u = []; for (const k in D) for (const f of D[k].f) if (f[2].startsWith('ref') && f[3].r === c) { const n = B[k].filter(r => r[f[0]] === id).length; if (n) u.push(n + ' em ' + D[k].um.toLowerCase()); }
  const n = B.lancamentos.filter(l => [l.propId, l.safraId, l.maquinaId, l.loteId, l.contaId, l.contaDest, l.contratoId, l.fixoId, l.dividaId].includes(id) || (l.rateio || []).some(x => x.talhaoId === id) || (l.parcelas || []).some(p => (p.baixas || []).some(b => b.contaId === id || b.contaDest === id))).length;
  if (n) u.push(n + ' em lançamento'); usosNovos(c, id, u); return u;
}

// ---------- janelas ----------
const opc = (o, v) => o.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`; }).join('');
const refs = (c, v) => B[c].filter(x => x.id === v || (!x.arq && (c !== 'talhoes' || !S.safra || x.safraId === S.safra))).map(x => [x.id, x.nome + (c === 'talhoes' && x.propId ? ' (' + nomeDe('propriedades', x.propId) + ')' : c === 'lotesest' ? ' (' + nomeDe('estoque', x.itemId) + ')' : '')]);
const errou = t => { $('erro').textContent = t; };
const fecha = () => { dlg = null; if ($('dlg').open) $('dlg').close(); };
function janela(t, corpo, d) { dlg = d || {}; $('dtit').textContent = t; $('dcorpo').innerHTML = corpo; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; }
const rodape = (esq = '', ok = 'Salvar') => `<p id="erro" class="w" role="alert"></p><div class="fim w">${esq ? `<span style="margin-right:auto;display:flex;gap:8px;flex-wrap:wrap">${esq}</span>` : ''}<button type="button" class="bt" data-fecha>Cancelar</button><button class="bt go" id="salvar">${ok}</button></div>`;
const historico = r => r && r.hist && r.hist.length ? `<details><summary>Histórico de alterações</summary>${[...r.hist].reverse().map(h => `<p class="nota">${esc(new Date(h.em).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}))}: ${esc(h.t)}</p>`).join('')}</details>` : '';
const extras = c => ((pega('config', 'campos') || {})[c] || []);
const PASTAS = {Resumo:['Observações'], Gado:['Itu Mirim','Cândida Vargas','Monoel de Freitas'], Lavoura:['Pasto','Soja']};
const subs = p => { const c = pega('config', 'pastas'); return ((c && c[p]) || PASTAS[p] || []); };
function abre(c, id, pre) {
  if (c === 'lancamentos') return id ? ficha(id) : abreL(null, pre);
  const falta = D[c].f.find(f => f[2] === 'ref*' && !B[f[3].r].some(x => !x.arq));
  if (falta && !id) { avisa('Primeiro cadastre: ' + D[falta[3].r].um.toLowerCase() + '.'); c = falta[3].r; pre = null; }
  const r = {...(id ? pega(c, id) : {data:hoje(), safraId:S.safra || (B.safras[0] || {}).id, propId:S.prop}), ...pre};
  const campos = agrupaF(c, r, D[c].f.map(([k, l, t, o = {}]) => {
    const T = t.replace('*', ''), v = r[k], i = `id="f-${k}" ${t.endsWith('*') ? 'required' : ''}`; let e;
    const nv = campoNovo(T, k, l, v, r, c, o); if (nv != null) return nv;
    if (T === 'sel') e = `<select ${i}>${opc(o.o.some(x => (Array.isArray(x) ? x[0] : x) === v) || v == null ? o.o : [v, ...o.o], v)}</select>`;
    else if (T === 'pasta') e = `<select ${i}>${opc(subs(r.pasta || 'Resumo'), v)}</select>`;
    else if (T === 'ref') e = `<select ${i}>${t.endsWith('*') ? '' : '<option value="">Não informar</option>'}${opc(refs(o.r, v), v)}</select>`;
    else if (T === 'plano') { const g = pega('plano', r.catId), z = g && g.subs.find(x => x.id === r.subId); e = `<input ${i} list="dl-pl" autocomplete="off" placeholder="Digite: energia, salários" value="${z ? esc(rotCat(g, z)) : ''}"><datalist id="dl-pl">${todasCat().map(x => `<option value="${esc(x.r)}">`).join('')}</datalist>`; }
    else if (T === 'grupo') { const g = [...new Set(B.plano.filter(x => x.natureza === 'Despesa' && !x.arq).map(x => x.area))]; e = `<select ${i}>${opc(v && !g.includes(v) ? [v, ...g] : g, v)}</select>`; }
    else if (T === 'longo') e = `<textarea ${i} rows="${t.endsWith('*') ? 4 : 2}">${esc(v)}</textarea>`;
    else if (T === 'data') e = `<input type="date" ${i} value="${esc(v)}">`;
    else if (T === 'num') e = `<input ${i} inputmode="decimal" autocomplete="off" value="${esc(paraCampo(v))}">`;
    else e = `<input ${i} autocomplete="off" value="${esc(v)}">`;
    return `<label class="${o.w || T === 'longo' ? 'w' : ''}">${l}${e}${o.dica ? `<small>${o.dica}</small>` : ''}</label>`;
  })) + extras(c).map(x => `<label>${esc(x.nome)}<input id="x-${esc(x.id)}" value="${esc((r.extra || {})[x.id])}"></label>`).join('');
  janela((id ? 'Editar: ' : 'Cadastrar: ') + D[c].um.toLowerCase(), `<form id="form" novalidate>${campos}${D[c].anx ? '<div class="w" id="l-anx"></div>' : ''}${historico(id && r)}${rodape(id ? `<button type="button" class="bt bad" data-x>Excluir</button>${D[c].arq ? `<button type="button" class="bt" data-arq>${r.arq ? 'Desarquivar' : 'Arquivar'}</button>` : ''}` : '')}</form>`, {c, id:id || null, fn:salva});
  if (D[c].anx) { FL = {anexos:limpo(r.anexos || [])}; montaAnx(); }
}
async function salva() {
  const {c, id} = dlg, r = id ? limpo(pega(c, id)) : {id:novoId(), criadoEm:new Date().toISOString()}, mud = [];
  for (const [k, l, t, o = {}] of D[c].f) {
    if (/^(itens|multi)/.test(t)) { const q = leNovo(t, k); if (q === false) return; if (id && JSON.stringify(r[k] || []) !== JSON.stringify(q)) mud.push(l + ' alterado'); r[k] = q; continue; }
    const e = $('f-' + k); let v = e.value.trim();
    if (t.startsWith('num')) { v = ler(v); if (Number.isNaN(v)) { errou(`${l}: digite só números, como 1.234,56.`); foca(e); return; } }
    if (t.endsWith('*') && (v === '' || v == null)) { errou(`Preencha: ${l}.`); foca(e); return; }
    if (id && (r[k] ?? '') !== (v ?? '')) { const n = x => o.r ? nomeDe(o.r, x) : t.startsWith('data') ? dt(x) : typeof x === 'number' ? nf(x, 4) : x; mud.push(`${l}: ${n(r[k]) || 'vazio'} para ${n(v) || 'vazio'}`); }
    if (t === 'plano') { const c = achaCat(v); if (v && !c) { errou('Escolha uma categoria da lista.'); e.focus(); return; } r.catId = c ? c.g.id : ''; r.subId = c ? c.s.id : ''; }
    r[k] = v;
  }
  if (c === 'fixos' && (r.dia < 1 || r.dia > 31)) return errou('O dia vai de 1 a 31.');
  const pb = antesSalva(c, r, id); if (pb) return errou(pb);
  const ex = extras(c); if (ex.length) { r.extra = {...r.extra}; for (const x of ex) r.extra[x.id] = $('x-' + x.id).value.trim(); }
  if (D[c].anx) r.anexos = FL.anexos;
  if (DO_TALHAO.includes(c)) r.safraId = (pega('talhoes', r.talhaoId) || {}).safraId || '';
  if (c === 'safras' && r.inicio && r.fim && r.fim <= r.inicio) return errou('O fim da safra precisa ser depois do começo.');
  if (c === 'movgado') {
    if (r.tipo === 'Mudança de lote' && (!r.destId || r.destId === r.loteId)) return errou('Escolha um lote de destino diferente.');
    if (r.tipo !== 'Mudança de lote') r.destId = '';
    const l = pega('lotes', r.loteId), a = id && pega(c, id), antes = a && a.loteId === r.loteId && !['Compra','Nascimento'].includes(a.tipo) ? num(a.qtd) : 0;
    if (!['Compra','Nascimento'].includes(r.tipo) && r.qtd > cabecas(l) + antes) return errou(`Esse lote tem ${nf(cabecas(l) + antes, 0)} cabeças.`);
  }
  // saída maior que o saldo pede confirmação
  if (!dlg.sei) { const z = semSaldo(c, r, id && pega(c, id)); if (z) { dlg.sei = 1; return errou(z); } }
  if (mud.length) conta(r, mud.join('; '));
  $('salvar').disabled = true;
  const era = id && c === 'pessoas' ? pega(c, id).nome : '';
  if (await grava(c, r)) { if (era && era !== r.nome) { for (const l of B.lancamentos.filter(x => sem(x.fornecedor).trim() === sem(era).trim())) await grava('lancamentos', {...limpo(l), fornecedor:r.nome}); if (S.forn) S.forn = r.nome; } fecha(); avisa(D[c].um + ': salvo.'); depoisSalva(c, r, !id); } else { $('salvar').disabled = false; errou('Não foi salvo. O que você digitou continua aqui.'); }
}
async function apaga(b) {
  const {c, id} = dlg, u = usos(c, id);
  if (u.length) return errou('Não dá para excluir: está em uso (' + u.join(', ') + ').' + (D[c].arq ? ' Você pode arquivar.' : ''));
  if (!dlg.certeza) { dlg.certeza = 1; b.textContent = 'Confirmar exclusão'; return; }
  const r = limpo(pega(c, id));
  try { await db.doc(c + '/' + id).delete(); } catch (e) { return errou('Não consegui excluir. Tente de novo.'); }
  fecha(); if (S.det === id) S.det = null; pinta(); avisa(D[c].um + ': excluído.', () => grava(c, r));
}
