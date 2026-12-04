/* ===== CONFIGURAÇÃO: edite só aqui ===== */
var CFG = { phone: "5571984241279" }; // DDI + DDD + número, sem espaços

(function () {
  "use strict";

  // Guarda UTM/gclid da campanha para anexar à mensagem do WhatsApp
  var utm = "";
  try {
    var q = location.search.slice(1);
    if (/utm_|gclid|fbclid/.test(q)) sessionStorage.setItem("utm", q);
    utm = sessionStorage.getItem("utm") || "";
  } catch (e) {}

  window.dataLayer = window.dataLayer || [];

  // Todo botão com data-wa="mensagem" vira link de WhatsApp
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var text = a.getAttribute("data-wa") + (utm ? " [origem: " + utm + "]" : "");
    a.href = "https://wa.me/" + CFG.phone + "?text=" + encodeURIComponent(text);
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function () {
      window.dataLayer.push({ event: "clique_whatsapp", origem: a.getAttribute("data-src") || "geral" });
    });
  });

  // Aprimora o botão flutuante do WhatsApp automaticamente também nas páginas internas
  var waFloat = document.querySelector(".wa-float");
  if (waFloat && !waFloat.querySelector("svg")) {
    var label = waFloat.textContent.trim() || "WhatsApp";
    waFloat.setAttribute("aria-label", "Falar no WhatsApp");
    waFloat.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">' +
      '<path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41ZM12.07 21.82h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.72.98.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.47 4.45-9.92 9.92-9.92 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 0 1 2.9 7.02c0 5.47-4.45 9.86-9.92 9.86Zm5.44-7.42c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/>' +
      "</svg><span>" + label + "</span>";
  }

  // Menu mobile (com ícone hambúrguer também nas páginas internas + fecha com ESC/clique fora)
  var btn = document.getElementById("menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    if (!btn.querySelector(".menu-bars")) {
      var txt = btn.textContent.trim() || "Menu";
      btn.setAttribute("aria-label", "Abrir menu");
      btn.innerHTML = '<span class="menu-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="menu-txt">' + txt + "</span>";
    }

    function closeMenu() {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !btn.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // Sombra sutil no cabeçalho ao rolar + destaque da seção ativa no menu
  var hd = document.querySelector(".hd");
  if (hd) {
    var onScrollHd = function () {
      hd.classList.toggle("scrolled", window.scrollY > 18);
    };
    onScrollHd();
    window.addEventListener("scroll", onScrollHd, { passive: true });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href*="#"]'));
  var trackedSections = [];
  navLinks.forEach(function (link) {
    var hash = link.getAttribute("href").split("#")[1];
    if (!hash) return;
    var sec = document.getElementById(hash);
    if (sec) trackedSections.push({ sec: sec, link: link });
  });

  if (trackedSections.length && "IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          trackedSections.forEach(function (item) {
            item.link.classList.toggle("active", item.sec === entry.target);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    trackedSections.forEach(function (item) {
      navObserver.observe(item.sec);
    });
  }
})();

/* ===== Globo 3D Estilizado Interativo (continentes reais + destinos clicáveis) + entrada ===== */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cv = document.getElementById("globe");
  if (cv) {
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var S = 640;
    cv.width = S * dpr;
    cv.height = S * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var CX = S / 2;
    var CY = S / 2;
    var R = S * 0.42;
    var PI = Math.PI;
    var DEG = PI / 180;

    // Converte latitude/longitude em coordenadas 3D na esfera unitária
    function ll(lat, lon) {
      var la = lat * DEG;
      var lo = lon * DEG;
      return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    }

    // 1) Malha de pontos reais dos continentes (esfera de Fibonacci filtrada por máscara de terra)
    var DOT_TOTAL = 7200;
    var LAND_MASK_B64 = "AAAAICEEJISAgJIQCBNyZQAOzIAZODMSZnLMKJvJvbOt9ffv9tbf3nr/e3vv78/t7bk99ben9v7dnJr7U2J6TkzJnTk1IXen5cScm5Azc3JCzszL2Tk/J2fn7Kycn5ezc3ZWzs7bWTk5L2fn5KycnbezcnJWTs7JWTk7Lmfl7KyYHZOzcnZWzMzJeTE5K2bl5ZyYGBUzYnJUTsiKGTk5K2fk5IyMmJUzMmJUTsiKGRkxKydlxJyckBGzMmJOTMqJWREhLyZlxKyYkBezMkJWTMrIWTEpKyZlhKyclJWSclJSTspISTkpKSdlpKCclJSyYlJSTspKQTkpKUVlpKSclJSCclBSDspKSTkoKSXFoKQUlJSSMlBSyopKSQkoKSVhoKQEBIWSElBSQsJCWQkIKyEhqKwEBKWSElBWAkJAWQkICiUhIKwEhISyEBBQikJAWQkICUUhIKQUhIaAEBASikJAQAkICQEhICQUhKCQEhASgkJQSAkIQSEhKCQFhKCSEBCKAkJQSAoIQSUlKBQFhKKQFBCCClJQCAoAQSEoIAQFoKISFACCClARCApAQSUoAAQVoKJQFACCClARCApARQGoAAQVoKIQFICCAlERCipARQEoABUFoiIEVIiCElEwCipEQQgoEBUnoGAEVICCEVAwCkpAwQioEAUloGIUFICCEFAgKkpAQYgoAAUhoAAUFICCEFAACkpAASgoAAUhoAAUFIiCEFAACkpEgSgoEAUhogAUFIoCUVAACkpEgSgoFAVgogAUFIoCEVEgCkBEgSgoFAUiokAUgIoCEVEgCkREgaggFAUiokBUCIoCEVEgCkREgagQFAUiokBUCIgCEVEgCgREgagQEAUCokBUCIgCETEgCgREgagQEAUCYkAUCIgCESEgCgREgQgQEAUCYgAUCIgCESEACgREAAgQAAUCIgAECIAAACAAAgRAAAgQAAEAIAAECIEAAAAAAgBAAAAAAgEAIAAAAIAAACAAAABAAAAAAAEAAAAAAIAAAAAAAIBAAAAAAAEAAAAAAIAAAAAAAABAAAAAAAEAAAAAAIAAEAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
    var maskRaw = atob(LAND_MASK_B64);
    var golden = PI * (1 + Math.sqrt(5));
    var landDots = [];
    for (var i = 0; i < DOT_TOTAL; i++) {
      if ((maskRaw.charCodeAt(i >> 3) >> (i & 7)) & 1) {
        var y = 1 - 2 * (i + 0.5) / DOT_TOTAL;
        var r = Math.sqrt(1 - y * y);
        var t = golden * i;
        landDots.push([r * Math.sin(t), y, r * Math.cos(t)]);
      }
    }

    // 2) Contornos reais dos continentes (Natural Earth simplificado, pares [lon*2, lat*2])
    var RAW_COASTS = [[-156,17,-154,8,-162,-2,-162,-4,-160,-5,-163,-9,-162,-12,-160,-14,-152,-29,-143,-35,-140,-40,-143,-65,-147,-74,-149,-86,-145,-85,-146,-89,-149,-88,-151,-93,-148,-94,-151,-97,-150,-105,-142,-108,-142,-106,-136,-105,-138,-101,-132,-96,-131,-94,-135,-93,-135,-91,-131,-90,-130,-87,-127,-85,-130,-82,-125,-82,-125,-78,-118,-77,-114,-74,-117,-68,-112,-70,-108,-69,-98,-57,-95,-50,-82,-44,-77,-26,-70,-18,-70,-11,-80,-6,-89,-5,-90,-3,-96,-1,-97,-2,-97,0,-101,0,-100,3,-103,8,-108,12,-114,12,-125,20,-124,21,-136,21,-140,24,-143,22,-143,18,-144,25,-150,22,-154,17,-159,19,-164,18,-168,22,-167,31,-178,32,-174,43,-181,42,-183,38,-189,36,-192,38,-196,45,-195,55,-188,59,-179,58,-179,60,-173,61,-167,60,-163,52,-161,50,-163,63,-151,71,-154,76,-153,78,-152,74,-150,77,-151,79,-150,78,-148,82,-144,82,-147,82,-140,83,-141,86,-134,90,-129,91,-132,89,-131,87,-120,92,-121,94,-123,92,-129,92,-130,96,-128,97,-130,98,-142,94,-133,100,-120,100,-111,104,-112,107,-124,113,-123,114,-129,121,-135,116,-139,118,-139,122,-148,125,-156,125,-155,120,-157,118,-153,113,-160,109,-157,105,-160,102,-164,107,-165,110,-185,114,-186,118,-189,118,-188,122,-172,133,-163,134,-164,136,-162,137,-171,140,-175,134,-178,139,-181,137,-181,139,-185,139,-183,140,-188,144,-193,142,-193,140,-188,138,-192,135,-192,136,-195,137,-203,135,-216,137,-218,137,-216,136,-218,135,-256,141,-273,138,-313,143,-334,137,-323,132,-329,133,-336,131,-330,129,-322,130,-323,129,-322,128,-331,124,-331,121,-325,120,-324,117,-314,118,-315,115,-330,109,-317,112,-301,123,-303,118,-294,122,-268,116,-256,105,-255,102,-246,98,-245,94,-249,96,-248,91,-249,81,-241,69,-235,66,-228,57,-230,55,-225,52,-224,49,-219,46,-229,60,-230,64,-226,62,-224,58,-212,46,-211,40,-207,37,-175,27,-171,20,-162,14,-159,18],[-311,38,-310,39,-312,41],[-257,102,-251,98,-247,97,-252,101],[-266,108,-264,105,-262,104,-263,108],[-309,115,-309,114,-304,115],[-164,125,-167,126,-168,125,-166,124],[-339,126,-337,127,-343,128],[-166,128,-160,127,-172,131,-174,127,-171,126],[-346,129,-345,131,-340,132,-344,134,-349,134,-349,133,-360,138,-360,130,-357,132],[-196,140,-200,139,-191,138],[-204,138,-205,139,-202,140,-209,142,-211,145,-215,146,-217,146,-216,143,-220,146,-230,147,-239,143,-232,143,-236,141,-225,141,-235,140,-227,137],[-360,142,-355,143,-358,143],[-193,143,-193,145,-196,146,-195,148,-205,146,-199,143],[-246,142,-231,147,-250,149,-248,147,-252,144],[-192,146,-189,144,-181,148,-189,148],[-211,146,-209,147,-214,147],[-187,150,-190,151,-194,150,-191,149],[-228,149,-211,151,-219,154,-221,153,-218,151,-231,153,-235,150,-224,150],[-193,154,-186,152,-185,150,-160,150,-162,151,-178,151,-183,154],[-205,153,-205,151,-200,150,-195,151,-197,153],[-232,155,-246,152,-243,152],[-220,155,-220,156,-227,155],[-191,157,-194,158,-197,158,-195,156],[-208,157,-210,157,-199,156,-211,159],[-185,163,-193,160,-182,156,-172,159],[-137,-111,-130,-109,-139,-105,-142,-108,-149,-106],[-122,-104,-119,-104,-116,-103,-117,-102],[-18,10,-4,9,9,13,12,9,17,10,20,6,18,-2,24,-10,26,-17,27,-24,23,-33,29,-44,30,-54,36,-63,37,-68,39,-70,52,-68,60,-62,65,-57,65,-51,71,-48,70,-40,80,-32,81,-22,78,-17,78,-9,81,-5,95,8,102,21,102,24,89,21,85,23,87,25,75,37,74,44,65,60,68,55,70,60,70,59,70,59,69,56,85,34,87,25,111,34,115,38,120,45,114,48,113,53,108,48,104,48,103,52,102,50,96,60,100,60,103,56,109,53,113,54,115,51,133,51,141,42,145,43,147,32,155,16,160,21,161,32,173,40,174,43,183,46,189,36,188,32,194,34,198,23,197,16,200,13,203,6,208,3,206,11,198,18,200,27,210,20,210,17,218,23,219,27,212,40,217,43,221,41,222,43,232,46,243,56,244,63,238,70,245,75,238,75,235,77,236,78,243,82,244,81,242,78,251,79,249,76,254,74,252,73,253,69,258,70,259,74,255,80,265,87,270,87,276,93,283,104,280,108,270,109,284,118,310,118,308,120,313,123,319,124,320,121,329,125,327,122,312,114,311,111,314,102,324,110,326,115,324,116,327,120,338,121,341,120,347,123,358,125,355,129,360,130,360,138,341,140,342,138,339,137,336,139,322,139,318,142,306,142,299,144,281,146,278,145,280,143,265,144,263,142,254,147,247,147,246,146,219,148,228,152,214,153,209,155,202,153,174,150,172,149,174,148,161,147,163,144,155,145,152,144,153,142,149,146,150,144,146,143,149,141,147,139,150,138,150,136,145,132,143,133,147,137,144,143,146,144,140,146,133,142,134,139,138,137,137,136,121,140,122,138,120,137,107,136,109,138,107,138,93,133,91,134,94,135,93,136,87,137,89,134,88,132,84,133,80,131,81,130,79,129,74,130,74,128,70,129,70,132,66,133,77,132,82,135,62,139,60,140,63,141,56,142,38,140,10,124,11,117,17,117,21,119,26,111,32,112,34,117,38,120,34,123,36,125,48,132,51,130,43,126,43,121,46,120,58,120,47,118,49,117,48,114,43,115,43,110,39,109,22,108,19,111,22,113,21,115,17,114,16,107,9,106,3,100,-4,100,-3,97,-9,97,-2,92,-3,88,-19,86,-18,74,-13,74,-11,72,-4,73,0,77,2,82,6,84,6,86,13,86,18,89,31,80,32,76,34,81,37,80,25,88,25,91,26,91,39,83,39,81,45,73,46,76,48,75,45,81,58,82,55,85,61,93,67,92,65,91,68,89,73,90,70,93,78,95,73,90,83,85,83,83,77,82,67,84,52,79,55,73,72,73,68,62,58,62,43,66,38,61,21,68,22,74,19,75,3,73,-4,70,-12,72,-19,65,-19,60,-29,53,-34,42,-32,36,-35,29,-33,24],[-156,37,-154,35,-152,36,-154,37],[-138,38,-146,40,-145,37,-149,37,-143,35,-137,36],[-161,46,-170,44,-164,45,-157,43,-154,41,-156,40,-149,40],[-128,93,-126,92,-124,93,-127,93],[-107,98,-114,100,-112,103,-119,96,-111,94,-108,96,-106,93],[-128,100,-129,100,-124,98],[-13,110,-19,108,-18,106,-20,104,-14,105,-11,109],[-44,129,-46,128,-37,127,-27,130,-29,133,-49,131,-44,131,-48,130],[-150,135,-152,137,-154,135,-154,134],[-156,145,-161,144,-165,148,-172,145,-173,146,-172,148,-177,147,-180,144,-180,142,-177,142,-179,142,-177,141,-158,140,-147,136,-145,135,-148,131,-157,129,-150,129,-132,124,-138,127,-130,125,-129,127,-136,133,-128,130,-124,134,-138,137,-134,138],[-42,165,-70,167,-94,165,-89,163,-121,164,-136,160,-131,159,-147,156,-134,155,-143,154,-137,152,-117,151,-109,145,-112,143,-103,141,-109,142,-109,139,-102,140,-108,134,-103,127,-97,122,-87,120,-86,125,-80,131,-45,140,-53,140,-50,142,-51,143,-44,141,-50,145,-45,144,-47,147,-39,149,-41,150,-39,150,-40,152,-43,153,-37,154,-39,158,-35,160,-40,160,-24,163,-64,164],[-153,146,-162,147,-160,146],[-183,164,-175,161,-164,161,-174,161,-170,159,-176,157,-170,155,-177,156,-176,154,-179,153,-161,152,-151,157,-154,159,-142,160,-124,165,-146,166],[25,75,30,73,31,76],[16,82,17,78,19,78,18,82],[19,86,17,85,18,83],[-10,112,-6,108,-9,107,-8,105,-11,104,-7,103,-12,100,3,103,3,105,-6,112,-4,115,-8,115,-6,117,-12,116,-11,111],[22,111,24,110,25,111,25,112],[32,154,43,158,34,160,21,159,29,155,28,155],[65,69,69,71,67,71],[47,71,47,71,52,70],[45,155,49,156,42,157],[35,161,46,159,55,160,46,161],[138,-97,137,-100,141,-99,141,-98],[101,-30,98,-24,95,-29,89,-32,89,-40,87,-44,88,-50,94,-50],[231,-17,222,-13,212,-12,211,-14,217,-16],[212,-12,212,-6,207,-1,208,0,195,10,191,11,203,-6],[236,2,238,2,235,6,238,11,234,14,222,4,219,4,218,1,220,-6,230,-8,232,-8],[160,20,161,12,163,13],[221,37,222,40,217,39,217,37],[138,153,132,154,111,150,103,144,107,142,115,141,111,145,117,149],[199,156,210,157,211,157,204,159],[182,161,196,158,200,158,200,160,192,163],[103,161,90,161,95,160],[346,-81,344,-82,333,-92,341,-92,343,-88,346,-88,348,-84,348,-82],[292,-87,296,-86,297,-82,289,-81],[348,-78,350,-83,357,-75,352,-75,345,-69,349,-75],[263,-63,269,-65,272,-70,276,-66,274,-71,276,-69,276,-71,281,-76,287,-78,290,-76,293,-78,300,-75,307,-56,301,-45,293,-38,291,-30,288,-29,285,-21,280,-35,271,-30,273,-24,265,-22,265,-24,261,-25,259,-30,254,-28,251,-28,242,-39,227,-45,228,-53,227,-52,232,-64,230,-68,236,-70],[328,-40,331,-43,334,-44,330,-41],[355,-35,355,-36,357,-36],[240,-19,238,-19,241,-20],[248,-19,247,-21,255,-17],[234,-17,233,-18,238,-17],[240,-18,246,-17,246,-16,244,-17],[294,-15,295,-12,289,-8,277,-3,271,-7,268,-2,261,-2,267,-4,264,-6,266,-8,267,-7,276,-11,277,-15,275,-17,285,-19,289,-15,296,-20,301,-21],[309,-10,310,-13,312,-14,312,-13],[297,-11,300,-13,305,-9,303,-8],[301,-5,306,-10,306,-9,304,-6],[256,-7,262,-8,261,-6],[240,0,247,0,250,3,242,3,240,0,238,-6,239,-11,241,-11,242,-5,245,-11,246,-9,243,-4,247,-1,242,-3],[257,-2,257,1,256,4,255,2],[251,11,252,15,252,13,252,19,251,20,251,18,244,14,247,16],[239,21,239,23,234,17],[247,19,248,21,248,22,245,19],[244,21,246,23,244,24],[250,20,250,23,252,22,250,25,249,25],[243,30,244,37,241,37,240,33,241,28,248,25,248,28],[243,51,240,47,241,44,242,46],[266,65,268,66,269,68,266,68],[270,68,281,70,284,78,283,83,280,81,279,76,275,74,273,75,271,71,265,71,259,67,261,62,264,66,262,68,270,69],[280,85,280,83,283,85,286,84,291,87,291,89,288,88,284,91,283,87],[285,93,287,92,285,96,286,99,289,98,285,109,283,104,284,92],[282,148,280,147,287,146],[299,149,301,150,293,151],[290,151,278,152,274,151,278,149]];
    var coasts = RAW_COASTS.map(function (ring) {
      var pts = [];
      for (var j = 0; j < ring.length; j += 2) {
        pts.push(ll(ring[j + 1] / 2, ring[j] / 2));
      }
      if (pts.length) pts.push(pts[0]);
      return pts;
    });

    // 3) Grade cartográfica sutil (paralelos e meridianos a cada 30°)
    var graticule = [];
    for (var latG = -60; latG <= 60; latG += 30) {
      var row = [];
      for (var lonG = -180; lonG <= 180; lonG += 6) row.push(ll(latG, lonG));
      graticule.push(row);
    }
    for (var lonM = -180; lonM < 180; lonM += 30) {
      var col = [];
      for (var latM = -78; latM <= 78; latM += 6) col.push(ll(latM, lonM));
      graticule.push(col);
    }

    // 4) Origem (Rio de Janeiro) e os 4 destinos clicáveis
    var RIO = {
      nome: "Rio",
      p: ll(-22.9, -43.2),
      dx: 12,
      dy: 5,
      align: "left"
    };

    var DESTS = [
      {
        id: "eua",
        nome: "EUA",
        titulo: "Estados Unidos",
        url: "estados-unidos.html",
        p: ll(40.7, -74.0),
        dx: -12,
        dy: 13,
        align: "right"
      },
      {
        id: "canada",
        nome: "Canadá",
        titulo: "Canadá",
        url: "canada.html",
        p: ll(43.7, -79.4),
        dx: -12,
        dy: -10,
        align: "right"
      },
      {
        id: "portugal",
        nome: "Portugal",
        titulo: "Portugal",
        url: "portugal.html",
        p: ll(38.7, -9.1),
        dx: -12,
        dy: 13,
        align: "right"
      },
      {
        id: "espanha",
        nome: "Espanha",
        titulo: "Espanha",
        url: "espanha.html",
        p: ll(40.4, -3.7),
        dx: 12,
        dy: -9,
        align: "left"
      }
    ];

    // Arcos 3D elevados saindo do Rio de Janeiro para cada destino
    var ARC_STEPS = 56;
    var arcs = DESTS.map(function (dest) {
      var A = RIO.p;
      var B = dest.p;
      var dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
      var w = Math.acos(dot);
      var sinW = Math.sin(w) || 1;
      var pts = [];
      for (var k = 0; k <= ARC_STEPS; k++) {
        var u = k / ARC_STEPS;
        var a = Math.sin((1 - u) * w) / sinW;
        var b = Math.sin(u * w) / sinW;
        var elev = 1 + 0.21 * Math.sin(PI * u);
        pts.push([(a * A[0] + b * B[0]) * elev, (a * A[1] + b * B[1]) * elev, (a * A[2] + b * B[2]) * elev]);
      }
      return { dest: dest, pts: pts };
    });

    // Estado de rotação e interação
    var rot = 0.72;
    var tilt = 0.22;
    var dragging = false;
    var dragDist = 0;
    var lastX = 0;
    var lastY = 0;
    var velX = 0;
    var lastTime = 0;
    var hoveredIdx = -1;
    var projectedDests = [];

    cv.style.cursor = "grab";
    cv.style.touchAction = "pan-y";

    // Converte coordenada do ponteiro para o espaço lógico 640x640 do canvas
    function getCanvasPoint(e) {
      var rect = cv.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / rect.width) * S,
        ((e.clientY - rect.top) / rect.height) * S
      ];
    }

    // Detecta se o ponteiro está sobre o pino ou o rótulo de um dos 4 destinos
    function hitTestDest(cx, cy) {
      var bestIdx = -1;
      var bestDist = Infinity;
      for (var i = 0; i < projectedDests.length; i++) {
        var item = projectedDests[i];
        if (!item || item.z <= 0.08) continue;

        // Área circular ao redor do marcador
        var dx = cx - item.x;
        var dy = cy - item.y;
        var dPin = Math.hypot(dx, dy);

        // Caixa do rótulo clicável
        var inLabel =
          cx >= item.lx1 && cx <= item.lx2 && cy >= item.ly1 && cy <= item.ly2;

        if (dPin <= 22 || inLabel) {
          var score = inLabel ? Math.min(dPin, 10) : dPin;
          if (score < bestDist) {
            bestDist = score;
            bestIdx = i;
          }
        }
      }
      return bestIdx;
    }

    function updateHover(e) {
      if (dragging) return;
      var pt = getCanvasPoint(e);
      var hit = hitTestDest(pt[0], pt[1]);
      hoveredIdx = hit;
      cv.style.cursor = hit >= 0 ? "pointer" : "grab";
    }

    function pointerDown(e) {
      dragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      if (hoveredIdx < 0) cv.style.cursor = "grabbing";
      if (cv.setPointerCapture && e.pointerId != null) {
        try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }

    function pointerMove(e) {
      if (!dragging) {
        updateHover(e);
        return;
      }
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      if (dragDist > 4) {
        hoveredIdx = -1;
        cv.style.cursor = "grabbing";
      }
      rot += dx * 0.007;
      tilt = Math.max(-0.65, Math.min(0.85, tilt + dy * 0.005));
      velX = dx * 0.006;
    }

    function pointerUp(e) {
      if (!dragging) return;
      var wasClick = dragDist < 6;
      dragging = false;

      if (wasClick) {
        var pt = getCanvasPoint(e);
        var hit = hitTestDest(pt[0], pt[1]);
        if (hit >= 0 && DESTS[hit] && DESTS[hit].url) {
          window.location.href = DESTS[hit].url;
          return;
        }
      }

      updateHover(e);
    }

    cv.addEventListener("pointerdown", pointerDown);
    cv.addEventListener("pointermove", updateHover);
    cv.addEventListener("pointerleave", function () {
      if (!dragging) {
        hoveredIdx = -1;
        cv.style.cursor = "grab";
      }
    });
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointercancel", function () {
      dragging = false;
      hoveredIdx = -1;
      cv.style.cursor = "grab";
    });

    // Projeção ortográfica 3D -> 2D
    var cosR, sinR, cosT, sinT;
    function project(p) {
      var X = p[0] * cosR + p[2] * sinR;
      var Z1 = -p[0] * sinR + p[2] * cosR;
      var Y = p[1] * cosT - Z1 * sinT;
      var Z = p[1] * sinT + Z1 * cosT;
      return [CX + X * R, CY - Y * R, Z];
    }

    // Desenha uma polilinha 3D com recorte suave exatamente no horizonte (Z = 0)
    function strokePath3D(pts) {
      var prev = null;
      var started = false;
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var cur = project(pts[i]);
        if (prev) {
          var pVis = prev[2] >= 0;
          var cVis = cur[2] >= 0;
          if (pVis && cVis) {
            if (!started) { ctx.moveTo(prev[0], prev[1]); started = true; }
            ctx.lineTo(cur[0], cur[1]);
          } else if (pVis && !cVis) {
            var t1 = prev[2] / (prev[2] - cur[2]);
            var ix1 = prev[0] + (cur[0] - prev[0]) * t1;
            var iy1 = prev[1] + (cur[1] - prev[1]) * t1;
            if (!started) ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(ix1, iy1);
            started = false;
          } else if (!pVis && cVis) {
            var t2 = cur[2] / (cur[2] - prev[2]);
            var ix2 = cur[0] + (prev[0] - cur[0]) * t2;
            var iy2 = cur[1] + (prev[1] - cur[1]) * t2;
            ctx.moveTo(ix2, iy2);
            ctx.lineTo(cur[0], cur[1]);
            started = true;
          }
        }
        prev = cur;
      }
      ctx.stroke();
    }

    // Desenha rótulo elegante (com destaque quando o destino está sob o cursor)
    function drawLabel(text, x, y, align, alpha, active) {
      if (alpha <= 0.05) return null;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = (active ? "700 13px " : "600 12px ") + "Raleway, system-ui, sans-serif";
      ctx.textAlign = align;
      ctx.textBaseline = "middle";

      var w = ctx.measureText(text).width;
      var padX = 7;
      var bx = align === "right" ? x - w - padX : x - padX;
      var by = y - 10;
      var bw = w + padX * 2;
      var bh = 20;

      if (active) {
        ctx.fillStyle = "rgba(201, 164, 92, 0.96)";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 10);
        else ctx.rect(bx, by, bw, bh);
        ctx.fill();
        ctx.fillStyle = "#0a1226";
        ctx.fillText(text, x, y + 0.5);
      } else {
        ctx.lineWidth = 3.8;
        ctx.strokeStyle = "rgba(10, 18, 38, 0.9)";
        ctx.strokeText(text, x, y);
        ctx.fillStyle = "#f2dfb0";
        ctx.fillText(text, x, y);
      }
      ctx.restore();

      return [bx - 4, by - 4, bx + bw + 4, by + bh + 4];
    }

    // Desenha tooltip discreto na base da esfera quando um país está sob o cursor
    function drawTooltip(dest) {
      var msg = "Ver vistos · " + dest.titulo + "  →";
      ctx.save();
      ctx.font = "600 12.5px Raleway, system-ui, sans-serif";
      var tw = ctx.measureText(msg).width;
      var pw = tw + 26;
      var ph = 30;
      var px = CX - pw / 2;
      var py = S - 40;

      ctx.fillStyle = "rgba(10, 18, 38, 0.92)";
      ctx.strokeStyle = "rgba(201, 164, 92, 0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(px, py, pw, ph, 15);
      else ctx.rect(px, py, pw, ph);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f7e6b8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(msg, CX, py + ph / 2 + 0.5);
      ctx.restore();
    }

    function draw(ms) {
      var dt = lastTime ? Math.min(ms - lastTime, 50) : 16;
      lastTime = ms;

      // Pausa a rotação automática suavemente enquanto o usuário mira em um destino clicável
      if (!dragging) {
        if (!still && hoveredIdx < 0) {
          rot += 0.00017 * dt + velX;
        } else {
          rot += velX;
        }
        velX *= 0.93;
        if (Math.abs(velX) < 0.00005) velX = 0;
      }

      cosR = Math.cos(rot);
      sinR = Math.sin(rot);
      cosT = Math.cos(tilt);
      sinT = Math.sin(tilt);

      ctx.clearRect(0, 0, S, S);

      // 1) Halo atmosférico externo sutil
      var halo = ctx.createRadialGradient(CX, CY, R * 0.88, CX, CY, R * 1.15);
      halo.addColorStop(0, "rgba(56, 98, 184, 0.28)");
      halo.addColorStop(0.55, "rgba(201, 164, 92, 0.08)");
      halo.addColorStop(1, "rgba(10, 18, 38, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(CX, CY, R * 1.15, 0, PI * 2);
      ctx.fill();

      // 2) Esfera dos oceanos com iluminação 3D
      var ocean = ctx.createRadialGradient(CX - R * 0.32, CY - R * 0.28, R * 0.08, CX, CY, R);
      ocean.addColorStop(0, "#1f3568");
      ocean.addColorStop(0.58, "#101e3e");
      ocean.addColorStop(1, "#060c1b");
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, PI * 2);
      ctx.fill();

      // Recorta camadas internas estritamente dentro da esfera
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, R - 0.5, 0, PI * 2);
      ctx.clip();

      // 3) Grade cartográfica (paralelos e meridianos)
      ctx.strokeStyle = "rgba(201, 164, 92, 0.09)";
      ctx.lineWidth = 0.85;
      for (var g = 0; g < graticule.length; g++) {
        strokePath3D(graticule[g]);
      }

      // 4) Pontos dourados reais nos continentes
      for (var d = 0; d < landDots.length; d++) {
        var q = project(landDots[d]);
        if (q[2] < 0) continue;
        var depth = q[2];
        ctx.fillStyle = "rgba(58, 96, 168, " + (0.16 + depth * 0.28).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(q[0], q[1], 3.3, 0, PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(218, 183, 110, " + (0.22 + depth * 0.68).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(q[0], q[1], 1.15 + depth * 0.75, 0, PI * 2);
        ctx.fill();
      }

      // 5) Contornos reais dos continentes em dourado refinado
      ctx.strokeStyle = "rgba(224, 189, 120, 0.52)";
      ctx.lineWidth = 1.15;
      ctx.lineJoin = "round";
      for (var c = 0; c < coasts.length; c++) {
        strokePath3D(coasts[c]);
      }

      // 6) Sombra interna de borda para reforçar o volume esférico
      var shade = ctx.createRadialGradient(CX - R * 0.28, CY - R * 0.25, R * 0.45, CX, CY, R);
      shade.addColorStop(0, "rgba(0, 0, 0, 0)");
      shade.addColorStop(0.78, "rgba(4, 9, 22, 0.18)");
      shade.addColorStop(1, "rgba(3, 7, 18, 0.62)");
      ctx.fillStyle = shade;
      ctx.fillRect(CX - R, CY - R, R * 2, R * 2);

      ctx.restore();

      // 7) Anel dourado fino no contorno do planeta
      ctx.strokeStyle = "rgba(201, 164, 92, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, PI * 2);
      ctx.stroke();

      // 8) Rotas em arco do Rio de Janeiro para EUA, Canadá, Portugal e Espanha
      projectedDests = [];
      for (var n = 0; n < arcs.length; n++) {
        var arc = arcs[n];
        var pts = arc.pts;
        var isHovered = hoveredIdx === n;
        var isDimmed = hoveredIdx >= 0 && !isHovered;

        // Brilho suave sob a rota
        ctx.strokeStyle = isHovered
          ? "rgba(244, 215, 138, 0.44)"
          : isDimmed
            ? "rgba(201, 164, 92, 0.08)"
            : "rgba(201, 164, 92, 0.22)";
        ctx.lineWidth = isHovered ? 7.5 : 5;
        strokePath3D(pts);

        // Linha dourada principal
        ctx.strokeStyle = isHovered
          ? "rgba(255, 240, 194, 0.98)"
          : isDimmed
            ? "rgba(235, 206, 138, 0.35)"
            : "rgba(235, 206, 138, 0.88)";
        ctx.lineWidth = isHovered ? 2.6 : 1.8;
        strokePath3D(pts);

        // Pulso luminoso tipo cometa percorrendo o trajeto
        if (!still) {
          var prog = ((ms / 3400) + n * 0.25) % 1;
          var headIdx = Math.floor(prog * ARC_STEPS);
          for (var tail = 7; tail >= 0; tail--) {
            var idx = headIdx - tail;
            if (idx < 0) continue;
            var tp = project(pts[idx]);
            if (tp[2] < 0) continue;
            var frac = 1 - tail / 8;
            var alphaMul = isDimmed ? 0.35 : 1;
            ctx.fillStyle = tail === 0
              ? "rgba(255, 250, 235, " + (0.98 * alphaMul).toFixed(2) + ")"
              : "rgba(236, 204, 128, " + (frac * 0.65 * alphaMul).toFixed(2) + ")";
            ctx.beginPath();
            ctx.arc(tp[0], tp[1], (isHovered ? 1.5 : 1.2) + frac * 2.6, 0, PI * 2);
            ctx.fill();
          }
        }

        // Marcador e rótulo clicável do destino
        var m = project(arc.dest.p);
        if (m[2] > 0) {
          var pulse = isHovered
            ? 12 + 2.5 * Math.sin(ms / 240)
            : still
              ? 9
              : 8 + 3.5 * Math.sin(ms / 420 + n * 1.4);

          ctx.strokeStyle = isHovered
            ? "rgba(255, 236, 179, 0.95)"
            : "rgba(201, 164, 92, " + ((0.35 + m[2] * 0.55) * (isDimmed ? 0.45 : 1)).toFixed(2) + ")";
          ctx.lineWidth = isHovered ? 2.2 : 1.6;
          ctx.beginPath();
          ctx.arc(m[0], m[1], pulse, 0, PI * 2);
          ctx.stroke();

          ctx.fillStyle = isHovered ? "#fff8e1" : "#f4dc9e";
          ctx.beginPath();
          ctx.arc(m[0], m[1], isHovered ? 5.2 : 3.8, 0, PI * 2);
          ctx.fill();

          var labelAlpha = Math.max(0, Math.min(1, (m[2] - 0.1) * 2.4)) * (isDimmed ? 0.55 : 1);
          var box = drawLabel(
            arc.dest.nome,
            m[0] + arc.dest.dx,
            m[1] + arc.dest.dy,
            arc.dest.align,
            labelAlpha,
            isHovered
          );

          projectedDests[n] = {
            x: m[0],
            y: m[1],
            z: m[2],
            lx1: box ? box[0] : m[0] - 18,
            ly1: box ? box[1] : m[1] - 18,
            lx2: box ? box[2] : m[0] + 18,
            ly2: box ? box[3] : m[1] + 18
          };
        } else {
          projectedDests[n] = null;
        }
      }

      // 9) Marcador e rótulo do Rio de Janeiro (origem)
      var o = project(RIO.p);
      if (o[2] > 0) {
        var rioPulse = still ? 11 : 9 + 4 * Math.sin(ms / 380);
        ctx.strokeStyle = "rgba(235, 206, 138, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(o[0], o[1], rioPulse, 0, PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#c9a45c";
        ctx.beginPath();
        ctx.arc(o[0], o[1], 5.5, 0, PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff8e7";
        ctx.beginPath();
        ctx.arc(o[0], o[1], 2.2, 0, PI * 2);
        ctx.fill();

        var rioAlpha = Math.max(0, Math.min(1, (o[2] - 0.1) * 2.4));
        drawLabel(RIO.nome, o[0] + RIO.dx, o[1] + RIO.dy, RIO.align, rioAlpha, false);
      }

      // 10) Tooltip elegante quando um país está sob o cursor
      if (hoveredIdx >= 0 && projectedDests[hoveredIdx]) {
        drawTooltip(DESTS[hoveredIdx]);
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  // Entrada ao rolar
  var els = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();