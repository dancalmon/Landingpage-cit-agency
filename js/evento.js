// Monta a página de evento a partir do evento.json da mesma pasta.
// Para criar ou mudar um evento, edite só o evento.json — este código serve para todos.
(function () {
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  var ICONES = {
    ingresso: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>',
    bolo: '<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M5 16c1.5 1 2.5 1 3.5 0s2.5-1 3.5 0 2.5 1 3.5 0 2.5-1 3.5 0"/><path d="M12 12V8M12 5.5c-.8-.8-.8-1.7 0-2.5.8.8.8 1.7 0 2.5Z"/>',
    taca: '<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0Z"/><path d="M12 12.5V20M8.5 20h7"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
    conversa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };

  var dados = null;
  var janela = document.getElementById('ev-janela');
  var corpoJanela = document.getElementById('ev-janela-corpo');

  function $(id) { return document.getElementById(id); }

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) preencher(n, texto);
    return n;
  }

  // Texto entre [colchetes] aparece marcado como pendente
  function preencher(n, texto) {
    String(texto).split(/(\[[^\]]*\])/).forEach(function (parte) {
      if (!parte) return;
      if (/^\[.*\]$/.test(parte)) n.appendChild(el('span', 'ph', null)).textContent = parte;
      else n.appendChild(document.createTextNode(parte));
    });
  }

  function svg(nome) {
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONES[nome] || ICONES.info) + '</svg>';
  }

  function linkWhats(mensagem) {
    return 'https://wa.me/' + dados.whatsapp + (mensagem ? '?text=' + encodeURIComponent(mensagem) : '');
  }

  // Liga um <a> a uma ação { tipo: 'whatsapp' | 'link', mensagem, link }
  function ligar(a, acao) {
    var url = acao.tipo === 'whatsapp' ? linkWhats(acao.mensagem) : acao.link;
    if (url) {
      a.href = url;
      if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    } else {
      a.removeAttribute('href');
      a.classList.add('is-breve');
      a.setAttribute('aria-disabled', 'true');
      a.textContent = a.textContent + ' · em breve';
    }
    return a;
  }

  function lerData(t) {
    var p = String(t || '').split('-').map(Number);
    return p.length === 3 ? new Date(p[0], p[1] - 1, p[2]) : null;
  }

  function aplicarVisual(v) {
    var c = v.cores || {};
    var raiz = document.documentElement.style;
    var mapa = { moldura: '--ev-moldura', fundo: '--ev-fundo', texto: '--ev-texto', destaque: '--ev-destaque', botao: '--ev-botao', botao_texto: '--ev-botao-texto', cartao: '--ev-cartao' };
    Object.keys(mapa).forEach(function (k) { if (c[k]) raiz.setProperty(mapa[k], c[k]); });
    var meta = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(el('meta'));
    meta.name = 'theme-color';
    meta.content = c.fundo || '#13143A';

    var familias = [v.fonte_titulo, v.fonte_texto].filter(Boolean);
    if (familias.length) {
      var link = el('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?' + familias.map(function (f) {
        return 'family=' + f.trim().replace(/ /g, '+') + (f === v.fonte_texto ? ':wght@400;600;800' : '');
      }).join('&') + '&display=swap';
      document.head.appendChild(link);
    }
    if (v.fonte_titulo) raiz.setProperty('--ev-fonte-titulo', '"' + v.fonte_titulo + '", "Arial Black", system-ui, sans-serif');
    if (v.fonte_texto) raiz.setProperty('--ev-fonte-texto', '"' + v.fonte_texto + '", system-ui, sans-serif');

    var faixa = $('ev-faixa');
    (c.faixa || []).forEach(function (cor) {
      var s = el('span');
      s.style.background = cor;
      faixa.appendChild(s);
    });
  }

  function montarTopo(d) {
    var data = lerData(d.data);
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    if (data) {
      var MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      $('ev-quando').textContent = d.data_longa
        ? data.getDate() + ' ' + MESES_LONGOS[data.getMonth()] + ' · ' + DIAS[data.getDay()] + (d.horario ? ' · ' + d.horario : '')
        : DIAS[data.getDay()].slice(0, 3) + ' · ' + String(data.getDate()).padStart(2, '0') + ' ' + MESES[data.getMonth()] + (d.horario ? ' · ' + d.horario : '');
      var dias = Math.round((data - hoje) / 86400000);
      $('ev-contagem').textContent = dias > 1 ? 'Faltam ' + dias + ' dias' : dias === 1 ? 'É amanhã' : dias === 0 ? 'É hoje' : 'Evento realizado';
    }
    $('ev-onde').textContent = [d.local, d.cidade].filter(Boolean).join(' · ');
    var nome = $('ev-nome');
    // A arte já traz o logo: o logo só aparece quando o evento não tem arte
    if (d.logo && (!d.arte || d.tema)) {
      var logo = el('img', 'ev-logo');
      logo.src = d.logo;
      logo.alt = d.nome;
      nome.appendChild(logo);
    } else {
      nome.textContent = d.nome;
    }
    var chamada = $('ev-chamada');
    preencher(chamada, [d.chamada, d.subchamada].filter(Boolean).join('. ').replace(/\.\./g, '.'));
    var arte = $('ev-arte');
    if (d.arte) { arte.src = d.arte; arte.alt = 'Arte do evento ' + d.nome; } else { arte.parentNode.hidden = true; }

    // Selo girando sobre a arte, símbolo decorativo nos títulos e ícone da aba (todos opcionais)
    if (d.selo && d.arte) {
      var selo = el('img', 'ev-selo');
      selo.src = d.selo;
      selo.alt = '';
      arte.parentNode.appendChild(selo);
    }
    if (d.simbolo) {
      // Endereço completo: dentro do CSS, um caminho relativo seria lido a partir da pasta css/
      document.documentElement.style.setProperty('--ev-simbolo', 'url("' + new URL(d.simbolo, location.href).href + '")');
      document.body.classList.add('tem-simbolo');
    }
    // Borda decorativa da abertura: moldura com cantos de flores (opcional)
    if (d.borda) {
      var abertura = document.querySelector('.ev-abertura');
      abertura.classList.add('tem-borda');
      [['sup', 'ev-canto-sup'], ['inf', 'ev-canto-inf']].forEach(function (c) {
        if (!d.borda[c[0]]) return;
        var img = el('img', 'ev-canto ' + c[1]);
        img.src = d.borda[c[0]];
        img.alt = '';
        abertura.appendChild(img);
      });
    }
    // Quando a arte já mostra o nome, o título fica só para leitores de tela
    if (d.nome_na_arte && d.arte) $('ev-nome').classList.add('so-leitor');
    if (d.fundo_claro) document.body.classList.add('fundo-claro');
    // Coprodutores: logo pequeno ao lado da CIT no topo e nome no rodapé
    if (d.coproducao && d.coproducao.length) {
      var raizCo = (document.querySelector('meta[name="ev-raiz"]') || {}).content || '';
      var topo = document.querySelector('.ev-voltar');
      var grupo = el('span', 'ev-coproducao');
      d.coproducao.forEach(function (c) {
        grupo.appendChild(el('span', 'ev-coproducao-x', '×'));
        var img = el('img');
        img.src = raizCo + c.logo;
        img.alt = c.nome;
        grupo.appendChild(img);
      });
      topo.parentNode.insertBefore(grupo, topo.nextSibling);
      var assinatura = document.querySelector('.ev-rodape p');
      if (assinatura) {
        var cit = assinatura.querySelector('a');
        d.coproducao.forEach(function (c) { cit.parentNode.insertBefore(document.createTextNode(' × ' + c.nome), cit.nextSibling); });
      }
    }
    // Tema visual próprio do evento (css/temas/<tema>.css), com fundo decorativo
    if (d.tema) {
      var raizTema = (document.querySelector('meta[name="ev-raiz"]') || {}).content || '';
      var css = el('link');
      css.rel = 'stylesheet';
      css.href = raizTema + 'css/temas/' + d.tema + '.css?v=' + Date.now().toString().slice(0, 7);
      document.head.appendChild(css);
      document.body.classList.add('tema-' + d.tema);
      // Interações próprias do tema (js/temas/<tema>.js), quando existir
      if (d.tema_script) {
        window.CITEvento = d;
        var js = el('script');
        js.src = raizTema + 'js/temas/' + d.tema + '.js?v=' + Date.now().toString().slice(0, 7);
        document.body.appendChild(js);
      }
      var fundo = el('div', 'ev-tema-fundo');
      fundo.setAttribute('aria-hidden', 'true');
      fundo.innerHTML = '<span class="orbe"></span><span class="orbe orbe-2"></span><span class="aro a1"></span><span class="aro a2"></span><span class="aro a3"></span><span class="grao"></span>';
      document.body.insertBefore(fundo, document.body.firstChild);
      // A luz acompanha o dedo/mouse de leve
      var raf = 0;
      window.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          document.documentElement.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
          document.documentElement.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
          raf = 0;
        });
      }, { passive: true });
      window.addEventListener('scroll', function () {
        document.documentElement.style.setProperty('--rolagem', Math.min(scrollY / innerHeight, 3).toFixed(3));
      }, { passive: true });
    }
    // Música do evento (player do Spotify) logo depois da abertura
    if (d.musica) {
      var id = (String(d.musica).match(/track\/([A-Za-z0-9]+)/) || [])[1];
      if (id) {
        var trilha = el('section', 'ev-largura ev-trilha');
        trilha.setAttribute('aria-label', 'Música do evento');
        trilha.innerHTML = '<p class="ev-trilha-titulo">✦ Dê o play e entre no clima ✦</p>' +
          '<iframe title="Música do evento no Spotify" src="https://open.spotify.com/embed/track/' + id + '?utm_source=generator&theme=0" width="100%" height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
        var ab = document.querySelector('.ev-abertura');
        ab.parentNode.insertBefore(trilha, ab.nextSibling);
      }
    }
    // Foto do local e seção de lounges (opcionais), antes das Informações
    var antesInfos = document.getElementById('ev-infos') ? document.getElementById('ev-infos').closest('section') : null;
    if (d.lounges && antesInfos) {
      var L = d.lounges;
      var sec = el('section', 'ev-largura ev-bloco ev-lounges');
      sec.id = 'lounges';
      sec.appendChild(el('h2', null, L.titulo || 'Lounges'));
      if (L.subtitulo) sec.appendChild(el('p', 'ev-lounges-sub', L.subtitulo));
      if (L.mapa) {
        var fig = el('figure', 'ev-lounges-mapa');
        var im = el('img'); im.src = L.mapa; im.alt = 'Mapa dos lounges'; im.loading = 'lazy';
        fig.appendChild(im);
        if (L.legenda) fig.appendChild(el('figcaption', null, L.legenda.join('   ·   ')));
        sec.appendChild(fig);
      }
      var ops = el('ul', 'ev-lounges-opcoes');
      (L.opcoes || []).forEach(function (o) {
        var li = el('li', 'ev-lounge ' + (o.tipo || ''));
        li.appendChild(el('strong', 'ev-lounge-cod', o.codigo));
        li.appendChild(el('span', 'ev-lounge-onde', o.onde));
        li.appendChild(el('span', 'ev-lounge-valor', o.valor));
        li.appendChild(el('span', 'ev-lounge-cons', o.consumacao));
        ops.appendChild(li);
      });
      sec.appendChild(ops);
      if (L.incluem) sec.appendChild(el('p', 'ev-lounges-incluem', 'Todos incluem: ' + L.incluem.join(' · ')));
      if (L.pagamento) {
        var pg = el('div', 'ev-lounges-pag');
        pg.appendChild(el('span', 'ev-lounges-pag-t', 'Condições de pagamento'));
        L.pagamento.forEach(function (p) { var b = el('span', 'ev-pag'); b.appendChild(el('strong', null, p.pct)); b.appendChild(el('span', null, p.quando)); pg.appendChild(b); });
        sec.appendChild(pg);
      }
      if (L.acao) sec.appendChild(ligar(el('a', 'ev-botao ev-lounges-botao', L.acao.texto), L.acao));
      antesInfos.parentNode.insertBefore(sec, antesInfos);
    }
    if (d.local_foto && antesInfos) {
      var lf = el('section', 'ev-largura ev-bloco ev-local');
      lf.appendChild(el('h2', null, d.local_foto.titulo || 'O local'));
      var fi = el('figure', 'ev-local-foto');
      var ii = el('img'); ii.src = d.local_foto.imagem; ii.alt = d.local_foto.texto || 'Foto do local'; ii.loading = 'lazy';
      fi.appendChild(ii);
      if (d.local_foto.texto) fi.appendChild(el('figcaption', null, d.local_foto.texto));
      lf.appendChild(fi);
      antesInfos.parentNode.insertBefore(lf, antesInfos);
    }
    if (d.frase_final) {
      var frase = el('section', 'ev-largura ev-frase');
      d.frase_final.forEach(function (l) { frase.appendChild(el('p', null, l)); });
      frase.appendChild(el('span', 'ev-estrelas', '✦ ✦ ✦'));
      var ref = document.querySelector('.ev-rodape');
      ref.parentNode.insertBefore(frase, ref);
    }
    if (d.icone) {
      var icone = document.querySelector('link[rel="icon"]');
      if (icone) icone.href = d.icone;
    }

    var bp = d.botao_principal || {};
    var principal = $('ev-principal');
    principal.textContent = bp.texto || 'Comprar ingresso';
    ligar(principal, bp);
    ligar($('ev-rodape-concierge'), { tipo: 'whatsapp', mensagem: 'Oi! Tenho uma dúvida sobre o ' + d.nome + '.' });
  }

  // Barra fixa de ingresso no celular: aparece quando o botão principal sai da tela
  function montarBarra(d) {
    var bp = d.botao_principal || {};
    var barra = el('div', 'ev-barra');
    barra.setAttribute('aria-hidden', 'true');
    var txt = el('div', 'ev-barra-texto');
    txt.appendChild(el('strong', null, d.nome));
    txt.appendChild(el('span', null, $('ev-quando').textContent));
    barra.appendChild(txt);
    var a = el('a', 'ev-botao ev-barra-botao', bp.texto_curto || 'Comprar ingresso');
    a.tabIndex = -1;
    ligar(a, bp);
    barra.appendChild(a);
    document.body.appendChild(barra);
    document.body.classList.add('tem-barra');

    var principal = $('ev-principal');
    var principalVisivel = true;
    function atualizar() {
      var mostrar = !principalVisivel && !(janela && janela.open);
      barra.classList.toggle('is-visivel', mostrar);
      barra.setAttribute('aria-hidden', mostrar ? 'false' : 'true');
      a.tabIndex = mostrar ? 0 : -1;
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        principalVisivel = entradas[0].isIntersecting || entradas[0].boundingClientRect.top > 0;
        atualizar();
      }).observe(principal);
    } else {
      principalVisivel = false;
      atualizar();
    }
    janela.addEventListener('close', atualizar);
    return atualizar;
  }
  var atualizarBarra = function () {};

  function montarAtalhos(lista) {
    var ul = $('ev-atalhos');
    lista.filter(function (b) { return b.ativo !== false; }).forEach(function (b) {
      var li = el('li');
      var a = el('a', 'ev-atalho');
      a.innerHTML = '<span class="ev-atalho-icone">' + svg(b.icone) + '</span>';
      var txt = el('span', 'ev-atalho-texto');
      txt.appendChild(el('strong', null, b.titulo));
      if (b.subtitulo) txt.appendChild(el('span', null, b.subtitulo));
      a.appendChild(txt);
      if (b.janela) {
        a.href = '#' + b.id;
        a.addEventListener('click', function (e) { e.preventDefault(); abrir(b); });
      } else if (b.acao_direta) {
        ligar(a, b.acao_direta);
      }
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  function abrir(b) {
    var j = b.janela;
    corpoJanela.innerHTML = '';
    if (j.imagem) {
      var img = el('img', 'ev-janela-imagem');
      img.src = j.imagem;
      img.alt = j.titulo || '';
      corpoJanela.appendChild(img);
    }
    var cab = el('div', 'ev-janela-cab');
    cab.innerHTML = '<span class="ev-atalho-icone">' + svg(b.icone) + '</span>';
    var h = el('h2', null, j.titulo || b.titulo);
    h.id = 'ev-janela-titulo';
    cab.appendChild(h);
    corpoJanela.appendChild(cab);
    if (j.texto) corpoJanela.appendChild(el('p', 'ev-janela-texto', j.texto));
    if (j.itens && j.itens.length) {
      var ul = el('ul', 'ev-janela-itens');
      j.itens.forEach(function (i) { ul.appendChild(el('li', null, i)); });
      corpoJanela.appendChild(ul);
    }
    if (j.formulario === 'aniversario' && window.CITAniversario) {
      var raizNiver = (document.querySelector('meta[name="ev-raiz"]') || {}).content || '';
      CITAniversario.montar(corpoJanela, { raiz: raizNiver, evento: dados.nome });
    }
    if (j.formulario === 'embaixadores' && window.CITCadastro) {
      var raiz = (document.querySelector('meta[name="ev-raiz"]') || {}).content || '';
      CITCadastro.montar(corpoJanela, { raiz: raiz, eventoAtual: dados.nome, soEventoAtual: true });
    }
    var acoes = el('div', 'ev-janela-acoes');
    (j.acoes || []).forEach(function (ac) { acoes.appendChild(ligar(el('a', 'ev-botao', ac.texto), ac)); });
    corpoJanela.appendChild(acoes);

    if (janela.showModal) { if (!janela.open) janela.showModal(); } else { janela.setAttribute('open', ''); }
    atualizarBarra();
    try { history.replaceState(null, '', '#' + b.id); } catch (e) {}
  }

  janela.addEventListener('close', function () {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  });
  // Fecha ao tocar fora da janela
  janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });

  function montarGaleria(itens) {
    var trilho = $('ev-galeria');
    if (!itens || !itens.length) { $('ev-vibe-secao').hidden = true; return; }
    function quadro(item, i, copia) {
      var f = el('figure', 'ev-quadro');
      f.style.setProperty('--giro', ((i % 2 ? 1 : -1) * (1.5 + (i % 3))) + 'deg');
      if (copia) f.setAttribute('aria-hidden', 'true');
      if (item.video) {
        var v = el('video');
        v.src = item.video;
        if (item.capa) v.poster = item.capa;
        v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none';
        f.appendChild(v);
      } else if (item.foto) {
        var img = el('img');
        img.src = item.foto; img.alt = item.legenda || ''; img.loading = 'lazy';
        f.appendChild(img);
      } else {
        f.classList.add('is-vazio');
        f.appendChild(el('span', 'ph', '[foto ' + (i + 1) + ']'));
      }
      return f;
    }
    itens.forEach(function (it, i) { trilho.appendChild(quadro(it, i, false)); });
    // Segunda volta para o movimento contínuo
    itens.forEach(function (it, i) { trilho.appendChild(quadro(it, i, true)); });
  }

  function montarLineup(lista, titulo) {
    lista = lista || [];
    if (!lista.length) return;
    // Em destaque no topo: nomes das atrações ou estilos
    var toca = $('ev-toca');
    $('ev-toca-titulo').textContent = titulo || 'Line-up';
    lista.forEach(function (a) {
      var li = el('li', a.logo ? 'tem-logo' : null);
      if (a.logo) {
        var img = el('img');
        img.src = a.logo;
        img.alt = a.nome;
        li.appendChild(img);
      } else {
        li.textContent = a.nome;
      }
      $('ev-toca-lista').appendChild(li);
    });
    toca.hidden = false;
    // Seção com fotos só quando alguma atração tem foto
    if (!lista.some(function (a) { return a.foto; })) return;
    $('ev-lineup-secao').hidden = false;
    if (titulo) $('ev-lineup-titulo').textContent = titulo;
    var ul = $('ev-lineup');
    lista.forEach(function (a) {
      var li = el('li', 'ev-artista');
      if (a.foto) { var img = el('img'); img.src = a.foto; img.alt = ''; img.loading = 'lazy'; li.appendChild(img); }
      li.appendChild(el('strong', null, a.nome));
      ul.appendChild(li);
    });
  }

  function montarInfos(lista) {
    var dl = $('ev-infos');
    (lista || []).forEach(function (i) {
      var d = el('div');
      d.appendChild(el('dt', null, i.rotulo));
      d.appendChild(el('dd', null, i.valor));
      dl.appendChild(d);
    });
  }

  function montarDuvidas(lista) {
    var box = $('ev-duvidas');
    (lista || []).forEach(function (q) {
      var det = el('details');
      det.appendChild(el('summary', null, q.pergunta));
      det.appendChild(el('p', null, q.resposta));
      box.appendChild(det);
    });
  }

  fetch('evento.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      dados = d;
      aplicarVisual(d.visual || {});
      montarTopo(d);
      montarAtalhos(d.botoes || []);
      montarGaleria(d.galeria);
      montarLineup(d.atracoes, d.titulo_atracoes);
      montarInfos(d.infos);
      montarDuvidas(d.duvidas);
      atualizarBarra = montarBarra(d);
      document.body.classList.remove('ev-carregando');
      // Link direto para uma janela, ex.: .../#aniversario
      var alvo = (location.hash || '').slice(1);
      var b = (d.botoes || []).filter(function (x) { return x.id === alvo && x.janela && x.ativo !== false; })[0];
      if (b) abrir(b);
    })
    .catch(function () {
      document.body.classList.remove('ev-carregando');
      $('ev-nome').textContent = 'Não foi possível carregar o evento agora.';
    });
})();
