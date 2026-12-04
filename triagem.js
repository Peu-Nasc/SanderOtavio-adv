/* ===== TRIAGEM INTERATIVA -> WHATSAPP =====
   Para editar as opções, mude só as listas abaixo (OBJETIVOS, DESTINOS, AREAS, PRAZOS).
   O telefone vem do CFG.phone do site.js. */
(function () {
  "use strict";
  var root = document.getElementById("triagem");
  if (!root) return;

  var OBJETIVOS = ["Estudar fora", "Trabalhar no exterior", "Empreender ou investir", "Família e cidadania", "Questão jurídica no Brasil"];
  var DESTINOS = ["Estados Unidos", "Portugal", "Canadá", "Espanha", "Ainda não sei"];
  var AREAS = ["Cível e ação revisional", "Previdenciário", "Empresarial", "Criminal"];
  var PRAZOS = ["O quanto antes", "Em até 3 meses", "Entre 3 e 6 meses", "Só estou pesquisando"];

  var phone = (window.CFG && window.CFG.phone) || "5571984241279";
  var resp = [], etapa = 0;
  window.dataLayer = window.dataLayer || [];

  function utm() { try { return sessionStorage.getItem("utm") || ""; } catch (e) { return ""; } }
  function juridico() { return resp[0] === OBJETIVOS[4]; }
  function passos() {
    return [
      { t: "Qual é o seu objetivo?", k: "Objetivo", o: OBJETIVOS },
      juridico() ? { t: "Em qual área?", k: "Área", o: AREAS } : { t: "Qual país te interessa?", k: "Destino", o: DESTINOS },
      { t: "Quando pretende começar?", k: "Prazo", o: PRAZOS }
    ];
  }
  function mensagem() {
    var p = passos();
    var m = "Olá, Dr. Sander! Preenchi a triagem do site.\n\n" +
      p.map(function (x, i) { return x.k + ": " + resp[i]; }).join("\n") +
      "\n\nGostaria de agendar uma avaliação.";
    return m + (utm() ? " [origem: " + utm() + "]" : "");
  }
  function render() {
    var p = passos(), h = '<div class="tri-box">';
    if (etapa < 3) {
      h += '<div class="tri-prog" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= etapa ? "on" : "") + '"></i>'; }).join("") + '</div>' +
        '<p class="tri-step">Etapa ' + (etapa + 1) + ' de 3</p><h3 id="tri-q" tabindex="-1">' + p[etapa].t + '</h3><div class="tri-opts">' +
        p[etapa].o.map(function (o) { return '<button type="button" data-v="' + o + '">' + o + '</button>'; }).join("") + '</div>' +
        (etapa ? '<button type="button" class="tri-back" data-back>Voltar</button>' : "");
    } else {
      h += '<p class="tri-step">Tudo pronto</p><h3 id="tri-q" tabindex="-1">Confira o resumo e envie pelo WhatsApp</h3><dl class="tri-sum">' +
        p.map(function (x, i) { return "<dt>" + x.k + "</dt><dd>" + resp[i] + "</dd>"; }).join("") + '</dl>' +
        '<a class="btn btn-gold" id="tri-go" target="_blank" rel="noopener" href="https://wa.me/' + phone + "?text=" + encodeURIComponent(mensagem()) + '">Enviar pelo WhatsApp</a>' +
        '<button type="button" class="tri-back" data-reset>Refazer</button>' +
        '<p class="tri-nota">Nada é enviado até você tocar no botão. A conversa continua pelo WhatsApp.</p>';
    }
    root.querySelector(".tri-live").innerHTML = h + "</div>";
    var q = document.getElementById("tri-q"); if (q && etapa) q.focus();
    var go = document.getElementById("tri-go");
    if (go) go.addEventListener("click", function () {
      window.dataLayer.push({ event: "clique_whatsapp", origem: "triagem" });
    });
  }

  var s = document.createElement("style");
  s.textContent = ".tri-sec{background:var(--navy-2,#121f3d);color:#fff;padding:4rem 0;border-block:1px solid #25365c}" +
    ".tri-sec h2{color:#fff;margin-bottom:.4rem}.tri-sec .lead{color:#c3cadb;margin-bottom:1.6rem}" +
    ".tri-box{background:var(--navy,#0a1226);border:1px solid #25365c;border-top:3px solid var(--gold,#c9a45c);border-radius:var(--r,6px);padding:1.6rem;max-width:720px}" +
    ".tri-prog{display:flex;gap:.4rem;margin-bottom:1rem}.tri-prog i{flex:1;height:3px;background:#25365c;transition:background .3s}.tri-prog i.on{background:var(--gold,#c9a45c)}" +
    ".tri-step{font-size:.82rem;color:#a9b2c4;margin-bottom:.2rem}.tri-box h3{color:#fff;font-size:1.3rem;margin-bottom:1rem;outline:0}" +
    ".tri-opts{display:grid;grid-template-columns:repeat(2,1fr);gap:.6rem}" +
    ".tri-opts button{font:600 .95rem var(--sans,sans-serif);text-align:left;padding:.9rem 1rem;border:1px solid #25365c;border-radius:var(--r,6px);background:#16264c;color:#fff;cursor:pointer;transition:border-color .2s,background .2s}" +
    ".tri-opts button:hover{border-color:var(--gold,#c9a45c);background:#1b2d57}" +
    ".tri-back{background:none;border:0;color:#a9b2c4;font:inherit;text-decoration:underline;cursor:pointer;margin:1rem 0 0 0}.tri-box .btn+.tri-back{margin-left:1rem}" +
    ".tri-sum{display:grid;grid-template-columns:auto 1fr;gap:.4rem 1.2rem;margin-bottom:1.4rem}.tri-sum dt{color:#a9b2c4}.tri-sum dd{margin:0;font-weight:600}" +
    ".tri-nota{font-size:.8rem;color:#a9b2c4;margin-top:1rem}@media(max-width:560px){.tri-opts{grid-template-columns:1fr}}";
  document.head.appendChild(s);

  root.className = "tri-sec";
  root.innerHTML = '<div class="wrap"><p class="sec-kicker sec-kicker-light">Pré-Atendimento Rápido</p><h2>Avalie seu caso em 3 cliques</h2><p class="lead">Responda rapidamente e já abrimos o WhatsApp com o resumo pronto, para o atendimento começar organizado.</p><div class="tri-live" aria-live="polite"></div></div>';
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-back")) { etapa--; resp.length = etapa; }
    else if (b.hasAttribute("data-reset")) { etapa = 0; resp = []; }
    else if (b.hasAttribute("data-v")) {
      resp[etapa] = b.getAttribute("data-v");
      window.dataLayer.push({ event: etapa === 2 ? "triagem_concluida" : "triagem_etapa", etapa: etapa + 1, resposta: resp[etapa] });
      etapa++;
    } else return;
    render();
  });
  render();
})();