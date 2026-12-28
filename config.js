// Dados do seu site. Rode "npm run configurar" para preencher, ou edite aqui.
// As chaves do Firebase abaixo não são segredo: quem protege os dados são as regras em firestore.rules.
window.CONFIG = {
  nome: 'Gestão de Granja',
  responsavel: 'PREENCHER_RESPONSAVEL',
  contato: 'PREENCHER_CONTATO',
  regiao: 'São Paulo, Brasil',
  vigencia: 'PREENCHER_DATA',
  cadastroAberto: false, // true mostra "Criar conta" na capa. Quem pode criar fazenda está em firestore.rules
  firebase: {
    apiKey: 'PREENCHER_API_KEY',
    authDomain: 'PREENCHER_PROJETO.firebaseapp.com',
    projectId: 'PREENCHER_PROJETO',
    appId: 'PREENCHER_APP_ID'
  }
};
