// Phone demo: in a chat, tap the globe key, TellWell listens, a tap, and the clean sentence lands in the text box.
// Every <div class="ph" data-demo='{...}'> on the page runs it. The config holds what was said and what was typed:
//   {"before": "Sure! ", "words": [["um", 1], ["I"], ...], "clean": "I think ...", "steps": ["Tap the globe key.", ...]}
// A word marked 1 is struck out (a filler, or what a correction replaced). Strings are set with textContent only.
(function () {
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function setup(ph) {
    var cfg = JSON.parse(ph.getAttribute("data-demo"));
    var q = function (s) { return ph.querySelector(s); };
    var screen = q(".ph-screen"), field = q(".ph-field"), said = q(".ph-said"), state = q(".ph-state"), tap = q(".ph-tap"),
        globe = q(".ph-globe"), stem = q(".ph-wave .stem"), cap = ph.parentNode.querySelector(".ph-caption");
    var steps = cfg.steps || ["Tap the globe key.", "TellWell listens.", "Tap when you're done.", "It types what you meant, and you're back on your keyboard."];
    var labels = cfg.labels || ["Listening…", "Writing…", "Done"];

    function fieldText(cleanCls, caret) {
      field.textContent = cfg.before || "";
      if (cleanCls != null) field.appendChild(el("span", cleanCls, cfg.clean));
      if (caret) { field.appendChild(document.createTextNode(" ")); field.appendChild(el("span", "ph-caret")); }
    }
    function saidReset() { said.textContent = ""; said.appendChild(el("small", null, cfg.youSay || "YOU SAY")); }
    function tapAt(target) {
      var a = screen.getBoundingClientRect(), b = target.getBoundingClientRect();
      tap.style.left = (b.left - a.left + b.width / 2) + "px"; tap.style.top = (b.top - a.top + b.height / 2) + "px";
      tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
    }
    function finalState() {
      ph.classList.add("tw"); state.textContent = labels[2]; saidReset();
      cfg.words.forEach(function (w) { said.appendChild(w[1] ? el("s", null, w[0]) : document.createTextNode(w[0])); said.appendChild(document.createTextNode(" ")); });
      fieldText("ph-new settled", false); if (cap) cap.textContent = steps[3];
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finalState(); return; }

    var visible = false;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.3 }).observe(ph);
    async function play() {
      ph.classList.remove("tw", "listening"); fieldText(null, true); saidReset(); state.textContent = labels[0];
      if (cap) cap.textContent = steps[0]; await wait(1400);
      tapAt(globe); await wait(450);
      ph.classList.add("tw", "listening"); if (cap) cap.textContent = steps[1]; await wait(500);
      var spans = [];
      for (var i = 0; i < cfg.words.length; i++) {
        var w = el("span", "w", cfg.words[i][0]); said.appendChild(w); said.appendChild(document.createTextNode(" ")); spans.push(w);
        void w.offsetWidth; w.classList.add("on"); await wait(230 + Math.random() * 120);
      }
      await wait(500); tapAt(stem); ph.classList.remove("listening"); state.textContent = labels[1]; if (cap) cap.textContent = steps[2];
      for (var j = 0; j < cfg.words.length; j++) if (cfg.words[j][1]) { var s = el("s", null, spans[j].textContent); spans[j].textContent = ""; spans[j].appendChild(s); await wait(70); }
      await wait(500); fieldText("ph-new", true); if (cap) cap.textContent = steps[3]; await wait(500);
      ph.classList.remove("tw"); await wait(900); field.querySelector(".ph-new").classList.add("settled"); await wait(2800);
    }
    (async function () { for (;;) { while (!visible) await wait(300); await play(); } })();
  }
  document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll(".ph[data-demo]").forEach(setup); });
})();
