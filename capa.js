// Nome, contato e textos legais nas páginas públicas
(() => {
  const c = window.CONFIG, falta = v => !v || /PREENCHER/.test(v), e = t => String(t).replace(/[&<>"]/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  document.querySelectorAll('[data-nome]').forEach(x => x.textContent = c.nome); if (c.cadastroAberto) document.querySelectorAll('[data-aberto]').forEach(x => x.hidden = false);
  if (!falta(c.contato)) document.querySelectorAll('[data-contato]').forEach(x => x.href = 'mailto:' + c.contato);
  const l = document.getElementById('lei'); if (l) {
    const t = LEGAL({modo:'site', nome:e(c.nome), responsavel:falta(c.responsavel) ? '[nome do responsável]' : e(c.responsavel), contato:falta(c.contato) ? '[e-mail de contato]' : e(c.contato), regiao:e(c.regiao || ''), vigencia:falta(c.vigencia) ? '[data]' : e(c.vigencia)});
    l.innerHTML = LEGAL.html(t[l.dataset.k]); document.getElementById('vig').textContent = 'Em vigor desde ' + (falta(c.vigencia) ? '[data]' : c.vigencia);
    if ([c.responsavel, c.contato, c.vigencia].some(falta)) document.getElementById('rasc').innerHTML = '<p class="aviso">Rascunho: falta preencher o responsável, o contato e a data em config.js.</p>';
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
