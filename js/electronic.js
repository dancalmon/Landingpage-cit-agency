/* Case "CIT Electronic Music": lê data/electronic.json e preenche <div data-electronic>. */
(function () {
  var alvo = document.querySelector('[data-electronic]');
  if (!alvo) return;
  var base = alvo.getAttribute('data-electronic') || 'data/electronic.json';
  fetch(base, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;
      function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
      var labels = d.labels || [], collabs = d.collabs || [], artistas = d.artistas || [];
      var topo = el('div', 'ele-topo');
      var tit = el('div', 'ele-titulo');
      if (d.rotulo) tit.appendChild(el('p', 'ele-rotulo', d.rotulo));
      tit.appendChild(el('h3', null, d.titulo || 'CIT Electronic Music'));
      if (d.texto) tit.appendChild(el('p', 'ele-texto', d.texto));
      topo.appendChild(tit);
      var nums = el('dl', 'ele-numeros');
      [[labels.length, labels.length === 1 ? 'label' : 'labels'], [collabs.length, collabs.length === 1 ? 'collab' : 'collabs'], [artistas.length, 'artistas']].forEach(function (n) {
        if (!n[0]) return;
        var b = el('div'); b.appendChild(el('dd', null, String(n[0]))); b.appendChild(el('dt', null, n[1])); nums.appendChild(b);
      });
      topo.appendChild(nums);
      alvo.appendChild(topo);
      if (artistas.length) {
        alvo.appendChild(el('p', 'ele-sub', 'Já passaram pela nossa pista'));
        var ul = el('ul', 'ele-artistas');
        artistas.forEach(function (a) { ul.appendChild(el('li', a.destaque ? 'grande' : null, a.nome)); });
        alvo.appendChild(ul);
      }
      function grupo(onde, titulo, itens) {
        if (!itens.length) return;
        var g = el('div', 'ele-grupo');
        g.appendChild(el('span', 'ele-grupo-nome', titulo));
        var lb = el('ul', 'ele-labels');
        itens.forEach(function (l) {
          var li = el('li'); li.appendChild(el('strong', null, l.nome));
          if (l.detalhe) li.appendChild(el('span', null, l.detalhe));
          lb.appendChild(li);
        });
        g.appendChild(lb);
        onde.appendChild(g);
      }
      var rodape = el('div', 'ele-rodape');
      grupo(rodape, 'Labels CIT', labels);
      grupo(rodape, 'Em collab', collabs);
      if (rodape.children.length) alvo.appendChild(rodape);
      alvo.hidden = false;
    })
    .catch(function () {});
})();
