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

/* ===== Globo 3D (canvas), slider automático, inclinação e entrada ===== */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Globo: pontos em esfera + rotas do Rio de Janeiro para os 4 destinos
  var cv = document.getElementById("globe");
  if (cv) {
    var x = cv.getContext("2d"), S = cv.width, R = S * 0.42, N = 700, P = [];
    for (var i = 0; i < N; i++) {
      var y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), t = Math.PI * (1 + Math.sqrt(5)) * i;
      P.push([r * Math.cos(t), y, r * Math.sin(t)]);
    }
    var ll = function (la, lo) { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
    var RIO = ll(-22.9, -43.2), DEST = [ll(40.7, -74), ll(43.7, -79.4), ll(38.7, -9.1), ll(40.4, -3.7)];
    var arcs = DEST.map(function (B) {
      var w = Math.acos(RIO[0] * B[0] + RIO[1] * B[1] + RIO[2] * B[2]), pts = [];
      for (var k = 0; k <= 48; k++) {
        var u = k / 48, a = Math.sin((1 - u) * w) / Math.sin(w), b = Math.sin(u * w) / Math.sin(w), e = 1 + 0.22 * Math.sin(Math.PI * u);
        pts.push([(a * RIO[0] + b * B[0]) * e, (a * RIO[1] + b * B[1]) * e, (a * RIO[2] + b * B[2]) * e]);
      }
      return pts;
    });
    var tr = function (p, rot) {
      var c = Math.cos(rot), s = Math.sin(rot), X = p[0] * c + p[2] * s, Z = -p[0] * s + p[2] * c, k = 0.4;
      return [S / 2 + X * R, S / 2 - (p[1] * Math.cos(k) - Z * Math.sin(k)) * R, p[1] * Math.sin(k) + Z * Math.cos(k)];
    };
    var draw = function (ms) {
      var rot = 0.8 + (still ? 0 : 1.0 * Math.sin(ms / 5000));
      x.clearRect(0, 0, S, S);
      var g = x.createRadialGradient(S * 0.4, S * 0.38, R * 0.1, S / 2, S / 2, R);
      g.addColorStop(0, "#1b2d57"); g.addColorStop(1, "#0a1226");
      x.fillStyle = g; x.beginPath(); x.arc(S / 2, S / 2, R, 0, 7); x.fill();
      x.strokeStyle = "rgba(201,164,92,.35)"; x.lineWidth = 2; x.stroke();
      P.forEach(function (p) {
        var q = tr(p, rot); if (q[2] < 0) return;
        x.fillStyle = "rgba(201,164,92," + (0.15 + q[2] * 0.6) + ")";
        x.fillRect(q[0], q[1], 2.6, 2.6);
      });
      arcs.forEach(function (pts, n) {
        x.strokeStyle = "rgba(230,201,133,.85)"; x.lineWidth = 2.2; x.beginPath();
        var open = false;
        pts.forEach(function (p) {
          var q = tr(p, rot);
          if (q[2] < 0) { open = false; return; }
          open ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); open = true;
        });
        x.stroke();
        var f = ((ms / 3500) + n * 0.25) % 1, q = tr(pts[Math.floor(f * 48)], rot);
        if (q[2] > 0) { x.fillStyle = "#fff"; x.beginPath(); x.arc(q[0], q[1], 4, 0, 7); x.fill(); }
        var m = tr(pts[48], rot);
        if (m[2] > 0) { x.strokeStyle = "#c9a45c"; x.lineWidth = 2; x.beginPath(); x.arc(m[0], m[1], 9 + 3 * Math.sin(ms / 400 + n), 0, 7); x.stroke(); }
      });
      var o = tr(RIO, rot);
      if (o[2] > 0) { x.fillStyle = "#c9a45c"; x.beginPath(); x.arc(o[0], o[1], 9, 0, 7); x.fill(); }
      if (!still) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // Entrada ao rolar
  var els = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });
})();
