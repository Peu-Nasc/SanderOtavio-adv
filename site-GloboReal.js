/* ===== CONFIGURAÇÃO: edite só aqui ===== */
var CFG = {
  phone: "5571984241279", // DDI + DDD + número, sem espaços
  globeTema: "satelite"   // "satelite" (Terra realista azul) ou "noite" (Terra à noite com luzes)
};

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

  // Menu mobile
  var btn = document.getElementById("menu-btn"), nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }
})();

/* ===== Globo 3D Realista (WebGL / Globe.gl) + entrada ao rolar ===== */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var globeEl = document.getElementById("globe");

  if (globeEl) {
    // Injeta estilos corrigidos: trava o tamanho na coluna do Grid e isola o WebGL em position:absolute
    if (!document.getElementById("globe-3d-styles")) {
      var st = document.createElement("style");
      st.id = "globe-3d-styles";
      st.textContent =
        ".hero .grid>*{min-width:0}" +
        ".globe-3d{position:relative;width:100%;max-width:460px;aspect-ratio:1;margin:0 auto;justify-self:center;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none}" +
        ".globe-3d:active{cursor:grabbing}" +
        ".globe-3d .globe-mount{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .65s ease}" +
        ".globe-3d.ready .globe-mount{opacity:1}" +
        ".globe-3d .globe-mount>div,.globe-3d .globe-mount canvas{max-width:100%!important;max-height:100%!important}" +
        ".globe-3d::before{content:'';position:absolute;inset:12%;border-radius:50%;background:radial-gradient(circle at 35% 32%,#1f3568 0%,#0f1c3b 60%,#070d1e 100%);box-shadow:0 0 36px rgba(90,155,255,.22),inset 0 0 2px rgba(201,164,92,.45);transition:opacity .45s ease;pointer-events:none}" +
        ".globe-3d.ready::before{opacity:0}" +
        ".globe-pin{pointer-events:auto;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:rgba(10,18,38,.84);border:1px solid rgba(201,164,92,.75);color:#f7e5b7;font:600 11px/1.1 Raleway,system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;text-decoration:none;box-shadow:0 4px 12px rgba(0,0,0,.45);transition:transform .18s ease,background .18s ease,border-color .18s ease}" +
        ".globe-pin::before{content:'';width:6px;height:6px;border-radius:50%;background:#e6c985;flex-shrink:0}" +
        ".globe-pin.is-origin{background:rgba(201,164,92,.94);color:#0a1226;border-color:#fff3d1}" +
        ".globe-pin.is-origin::before{background:#0a1226}" +
        "a.globe-pin:hover{background:#c9a45c;color:#0a1226;border-color:#fff3d1;transform:scale(1.08)}" +
        "a.globe-pin:hover::before{background:#0a1226}" +
        "@media(max-width:860px){.globe-3d{max-width:360px}}";
      document.head.appendChild(st);
    }

    // Substitui o <canvas id="globe"> por um container travado + camada interna absoluta para o WebGL
    var container = document.createElement("div");
    container.id = globeEl.id;
    container.className = (globeEl.className ? globeEl.className + " " : "") + "globe-3d";
    container.setAttribute("role", "img");
    container.setAttribute(
      "aria-label",
      globeEl.getAttribute("aria-label") ||
        "Globo terrestre 3D com rotas do Rio de Janeiro para EUA, Canadá, Portugal e Espanha"
    );

    var mount = document.createElement("div");
    mount.className = "globe-mount";
    container.appendChild(mount);

    globeEl.parentNode.replaceChild(container, globeEl);

    // Origem (Rio de Janeiro) e os 4 destinos com coordenadas reais e link para cada página
    var RIO = {
      nome: "Rio de Janeiro",
      curto: "Rio",
      lat: -22.9068,
      lng: -43.1729,
      origem: true,
      dx: "10px",
      dy: "4px"
    };

    var DESTINOS = [
      {
        nome: "Estados Unidos",
        curto: "EUA",
        lat: 40.7128,
        lng: -74.006,
        url: "estados-unidos.html",
        dx: "10px",
        dy: "14px",
        gap: 0.0
      },
      {
        nome: "Canadá",
        curto: "Canadá",
        lat: 43.6532,
        lng: -79.3832,
        url: "canada.html",
        dx: "-10px",
        dy: "-16px",
        gap: 0.25
      },
      {
        nome: "Portugal",
        curto: "Portugal",
        lat: 38.7223,
        lng: -9.1393,
        url: "portugal.html",
        dx: "-12px",
        dy: "14px",
        gap: 0.5
      },
      {
        nome: "Espanha",
        curto: "Espanha",
        lat: 40.4168,
        lng: -3.7038,
        url: "espanha.html",
        dx: "10px",
        dy: "-14px",
        gap: 0.75
      }
    ];

    var MARCADORES = [RIO].concat(DESTINOS);

    var ARCOS = DESTINOS.map(function (d) {
      return {
        nome: "Rio → " + d.nome,
        startLat: RIO.lat,
        startLng: RIO.lng,
        endLat: d.lat,
        endLng: d.lng,
        gap: d.gap,
        color: ["rgba(201, 164, 92, 0.95)", "rgba(255, 245, 214, 0.98)"]
      };
    });

    // Carrega Globe.gl via CDN com fallback automático
    function loadScript(urls, onSuccess, onError) {
      if (typeof window.Globe === "function") {
        onSuccess();
        return;
      }
      var idx = 0;
      function tryNext() {
        if (idx >= urls.length) {
          if (onError) onError();
          return;
        }
        var s = document.createElement("script");
        s.src = urls[idx++];
        s.async = true;
        s.onload = function () {
          if (typeof window.Globe === "function") onSuccess();
          else tryNext();
        };
        s.onerror = tryNext;
        document.head.appendChild(s);
      }
      tryNext();
    }

    function getBoxSize() {
      var rect = container.getBoundingClientRect();
      var w = Math.round(rect.width || container.clientWidth || 420);
      return Math.max(240, Math.min(w, 460));
    }

    function initGlobe() {
      var isNight = CFG.globeTema === "noite";
      var imgBase = "https://cdn.jsdelivr.net/npm/three-globe/example/img/";
      var textureUrl = imgBase + (isNight ? "earth-night.jpg" : "earth-blue-marble.jpg");
      var bumpUrl = imgBase + "earth-topology.png";

      var size = getBoxSize();

      var world = window.Globe()(mount)
        .width(size)
        .height(size)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl(textureUrl)
        .bumpImageUrl(bumpUrl)
        .showAtmosphere(true)
        .atmosphereColor(isNight ? "#4f86f7" : "#6bb0ff")
        .atmosphereAltitude(0.16)
        // Rotas em arco 3D saindo do Rio de Janeiro
        .arcsData(ARCOS)
        .arcStartLat("startLat")
        .arcStartLng("startLng")
        .arcEndLat("endLat")
        .arcEndLng("endLng")
        .arcColor("color")
        .arcAltitude(0.22)
        .arcStroke(0.75)
        .arcDashLength(0.42)
        .arcDashGap(0.22)
        .arcDashInitialGap("gap")
        .arcDashAnimateTime(still ? 0 : 2800)
        // Anéis dourados pulsantes na origem e nos destinos
        .ringsData(MARCADORES)
        .ringLat("lat")
        .ringLng("lng")
        .ringColor(function (d) {
          return function (t) {
            return d.origem
              ? "rgba(255, 236, 179, " + (1 - t).toFixed(2) + ")"
              : "rgba(201, 164, 92, " + (1 - t).toFixed(2) + ")";
          };
        })
        .ringMaxRadius(function (d) { return d.origem ? 4.8 : 3.8; })
        .ringPropagationSpeed(still ? 0 : 1.7)
        .ringRepeatPeriod(1500)
        // Pinos luminosos na superfície do planeta
        .pointsData(MARCADORES)
        .pointLat("lat")
        .pointLng("lng")
        .pointColor(function (d) { return d.origem ? "#fff3cf" : "#e6c985"; })
        .pointAltitude(0.025)
        .pointRadius(function (d) { return d.origem ? 0.62 : 0.5; })
        .onPointClick(function (d) {
          if (d.url) window.location.href = d.url;
        })
        // Etiquetas nítidas e clicáveis (levam direto para a página do país)
        .htmlElementsData(MARCADORES)
        .htmlLat("lat")
        .htmlLng("lng")
        .htmlAltitude(0.04)
        .htmlElement(function (d) {
          var el = document.createElement(d.url ? "a" : "span");
          el.className = "globe-pin" + (d.origem ? " is-origin" : "");
          el.textContent = d.curto;
          el.style.transform = "translate(" + d.dx + ", " + d.dy + ")";
          if (d.url) {
            el.href = d.url;
            el.title = "Ver vistos para " + d.nome;
          }
          return el;
        })
        .onGlobeReady(function () {
          world.pointOfView({ lat: 14, lng: -40, altitude: 2.35 }, 0);
          container.classList.add("ready");
        });

      // Ajusta relevo e brilho suave dos oceanos
      var mat = world.globeMaterial();
      if (mat) {
        mat.bumpScale = 6;
        if (!isNight) mat.shininess = 18;
      }

      // Enquadramento inicial focado no Atlântico (Rio, EUA, Canadá, Portugal e Espanha visíveis)
      world.pointOfView({ lat: 14, lng: -40, altitude: 2.35 }, 0);

      // Controles: rotação suave + arraste livre sem travar a rolagem da página
      var controls = world.controls();
      controls.autoRotate = !still;
      controls.autoRotateSpeed = 0.65;
      controls.enableZoom = false;
      controls.enablePan = false;

      // Sincroniza tamanho apenas com o container travado (sem loop de crescimento)
      var lastSize = size;
      function syncSize() {
        var next = getBoxSize();
        if (Math.abs(next - lastSize) > 2) {
          lastSize = next;
          world.width(next).height(next);
        }
      }
      if ("ResizeObserver" in window) {
        new ResizeObserver(syncSize).observe(container);
      } else {
        window.addEventListener("resize", syncSize);
      }

      setTimeout(function () { container.classList.add("ready"); }, 1200);
    }

    loadScript(
      [
        "https://cdn.jsdelivr.net/npm/globe.gl@2.32.1/dist/globe.gl.min.js",
        "https://unpkg.com/globe.gl@2.32.1/dist/globe.gl.min.js"
      ],
      initGlobe
    );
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