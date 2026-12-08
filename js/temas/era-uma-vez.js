// Tema Era Uma Vez: jardim ilustrado sobre papel claro, igual à pré-venda.
// Monograma EUV entre flores que balançam, pétalas caindo, cantos dourados
// e contagem regressiva ao vivo.
(function () {
  var d = window.CITEvento || {};
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var J = '/eventos/era-uma-vez/img/jardim/';

  function el(tag, classe, html) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function img(arquivo, classe, w, h) {
    return '<img class="' + classe + '" src="' + J + arquivo + '" alt="" width="' + w + '" height="' + h + '">';
  }

  // O fundo decorativo genérico dos temas não é usado aqui: o fundo é o papel
  var fundo = document.querySelector('.ev-tema-fundo');
  if (fundo) fundo.remove();

  // ---------- Abertura: monograma entre as flores ----------
  var card = document.querySelector('.ev-card');
  if (card) {
    var cena = el('div', 'jardim-cena');
    cena.setAttribute('aria-hidden', 'true');
    cena.innerHTML =
      img('trepadeira-a.webp', 'planta balanca p-trepa-e', 328, 1067) +
      img('trepadeira-c.webp', 'planta balanca p-trepa-d', 360, 1100) +
      img('margaridas-a.webp', 'planta balanca p-margarida', 422, 544) +
      img('espiral-a.webp', 'planta balanca p-espiral', 353, 569) +
      img('monograma-euv.webp', 'monograma', 726, 1300) +
      img('flor-amarela.webp', 'planta balanca p-amarela', 510, 748) +
      img('hibisco.webp', 'planta balanca p-hibisco', 398, 563);
    card.insertBefore(cena, card.firstChild);
  }

  // Cantos dourados num elemento (moldura de cartão)
  function cantos(alvo) {
    ['c1', 'c2', 'c3', 'c4'].forEach(function (c) {
      alvo.insertAdjacentHTML('beforeend', img('canto-ouro.webp', 'canto-ouro ' + c, 129, 169));
    });
    alvo.classList.add('com-cantos');
  }

  // ---------- Contagem regressiva ao vivo ----------
  var partes = String(d.data || '').split('-').map(Number);
  var hora = parseInt(String(d.horario || '22').replace(/\D/g, ''), 10) || 22;
  if (partes.length === 3) {
    var alvo = new Date(partes[0], partes[1] - 1, partes[2], hora, 0, 0);
    var caixa = el('section', 'ev-largura relogio');
    caixa.setAttribute('aria-label', 'Contagem regressiva para o evento');
    caixa.innerHTML = '<div class="relogio-cartao">' + img('ornamento-ouro.webp', 'ornamento', 231, 73) +
      '<p class="relogio-titulo">A história começa em</p><div class="relogio-numeros">' +
      ['dias', 'horas', 'min', 'seg'].map(function (u) {
        return '<div class="relogio-casa"><span class="relogio-n" data-u="' + u + '">00</span><span class="relogio-u">' + u + '</span></div>';
      }).join('') + '</div></div>';
    var abertura = document.querySelector('.ev-abertura');
    abertura.parentNode.insertBefore(caixa, abertura.nextSibling);
    cantos(caixa.querySelector('.relogio-cartao'));
    var casas = {};
    [].forEach.call(caixa.querySelectorAll('.relogio-n'), function (c) { casas[c.dataset.u] = c; });
    var anterior = {};
    var tick = function () {
      var ms = Math.max(0, alvo - new Date());
      var v = { dias: Math.floor(ms / 864e5), horas: Math.floor(ms / 36e5) % 24, min: Math.floor(ms / 6e4) % 60, seg: Math.floor(ms / 1e3) % 60 };
      Object.keys(v).forEach(function (k) {
        var txt = String(v[k]).padStart(2, '0');
        if (anterior[k] !== txt) {
          casas[k].textContent = txt;
          if (!calmo) { casas[k].classList.remove('vira'); void casas[k].offsetWidth; casas[k].classList.add('vira'); }
          anterior[k] = txt;
        }
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  // Flores pequenas que balançam ao lado dos atalhos e das informações
  var atalhos = document.getElementById('ev-atalhos');
  if (atalhos) {
    atalhos.parentNode.classList.add('com-flor');
    atalhos.parentNode.insertAdjacentHTML('afterbegin', img('margaridas-e.webp', 'flor-lateral balanca f-dir', 565, 674));
  }
  var infos = document.getElementById('ev-infos');
  if (infos) {
    infos.parentNode.classList.add('com-flor');
    infos.parentNode.insertAdjacentHTML('afterbegin', img('galho-c.webp', 'flor-lateral balanca f-esq', 469, 745));
  }

  // Plantas acompanham a rolagem
  addEventListener('scroll', function () {
    document.documentElement.style.setProperty('--rolar', Math.min(scrollY / innerHeight, 1.5).toFixed(3));
  }, { passive: true });

  // ---------- Pétalas caindo ----------
  if (!calmo) {
    var tela = el('canvas', 'petalas');
    tela.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tela);
    var x = tela.getContext('2d');
    var W, H, dpr = Math.min(devicePixelRatio || 1, 2);
    var medir = function () { W = innerWidth; H = innerHeight; tela.width = W * dpr; tela.height = H * dpr; tela.style.width = W + 'px'; tela.style.height = H + 'px'; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    medir();
    addEventListener('resize', medir);
    var CORES = ['#F4A08F', '#F7C6B8', '#F6D36B', '#FFFFFF', '#F0715A'];
    var r = function (a, z) { return a + Math.random() * (z - a); };
    var nova = function (espalha) { return { x: r(-20, W + 20), y: espalha ? r(-H, H) : r(-60, -10), vy: r(.3, .8), o: r(0, 6.28), a: r(.3, 1), rot: r(0, 6.28), vr: r(-.02, .02), w: r(5, 10), cor: CORES[Math.floor(r(0, CORES.length))] }; };
    var ps = [];
    for (var i = 0; i < (W < 600 ? 12 : 20); i++) ps.push(nova(true));
    (function loop() {
      x.clearRect(0, 0, W, H);
      ps.forEach(function (p, i) {
        p.o += .012; p.y += p.vy; p.x += Math.sin(p.o) * p.a; p.rot += p.vr;
        if (p.y > H + 30) ps[i] = nova(false);
        x.save(); x.translate(p.x, p.y); x.rotate(p.rot);
        x.globalAlpha = .85; x.fillStyle = p.cor; x.strokeStyle = 'rgba(184,137,46,.35)'; x.lineWidth = .6;
        x.beginPath(); x.ellipse(0, 0, p.w, p.w * .55, 0, 0, 6.28); x.fill(); x.stroke();
        x.restore();
      });
      requestAnimationFrame(loop);
    })();
  }

  // ---------- Blocos que surgem ao rolar ----------
  if ('IntersectionObserver' in window && !calmo) {
    var alvos = document.querySelectorAll('.ev-atalho, .ev-bloco, .relogio');
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('surgiu'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(alvos, function (a, i) { a.style.setProperty('--ordem', i % 4); a.classList.add('vai-surgir'); obs.observe(a); });
  }
})();
