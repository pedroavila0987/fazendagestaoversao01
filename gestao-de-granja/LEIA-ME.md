# Gestão de Granja 3.0

HTML, CSS e JavaScript, sem etapa de compilação. A página começa em `index.html`.

## Para só abrir e usar
Abra `abrir-no-navegador.html` com dois cliques. Os dados ficam só naquele navegador. Fotos, anexos e assistente não funcionam nessa cópia. PDF e Excel precisam de internet.

`index.html` aberto direto do computador não carrega os dados, porque depende dos serviços do Claude (veja abaixo).

## Arquivos, na ordem em que carregam
- `index.html`: estrutura e estilos
- `base.js`: cadastros, estado e gravação
- `financeiro.js`: lançamentos, parcelas, pagamentos e divisão entre talhões
- `telas.js`: telas principais e relatórios
- `novo.js`: agenda, vendas, mapas, documentos e assistente
- `gastos.js`: tabela de gastos, destinatários, extrato OFX e página do talhão
- `v3.js`: Vale a pena, fluxo previsto, dívidas, patrimônio e fechamento
- `paineis.js`: painéis, regras e radar
- `campo.js`: compra com itens, estoque, custo do talhão, terras, seguros e adiantamentos
- `app.js`: menu, eventos e início
- `cena.jpg`: paisagem do topo
- `dados-iniciais.json`: plano de contas, propriedades e safra

## Para publicar em outro lugar, como o Firebase
O código usa `window.claude.use(nome)`, que só existe dentro do Claude. Troque estes quatro serviços:
- `db`: `collection(c).onSnapshot`, `doc("c/id").get`, `.set` e `.delete`
- `assets`: `upload(arquivo)` devolve `{id}`; a imagem é lida em `/_blob/id`
- `downloads`: `save({filename, data})`
- `sample`: assistente do Claude, também com `.json()` e `.limits()`. Chame a partir de um servidor e nunca ponha a chave na página.

O começo de `abrir-no-navegador.html` traz uma troca simples de `db` e `downloads` que serve de modelo.

Antes de guardar documentos financeiros reais fora do Claude, faltam: login, permissões por pessoa, regras de acesso no servidor e backup automático.

Bibliotecas buscadas na internet só ao exportar: jspdf 2.5.1, jspdf-autotable 3.8.2 e xlsx 0.18.5. Fonte: Figtree, do Google Fonts.
