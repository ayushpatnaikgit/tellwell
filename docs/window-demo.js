// Mac window demo: hold the key, the words appear, then the cleanup. Used on / and /mac/.
document.addEventListener("DOMContentLoaded", function () {
  // The demo: press the key, type what was said, then clean it up the way TellWell does.
  (function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var SCENES = [{"app": "Mail", "label": "To: team", "ctx": "Seen on screen: Grafana", "tokens": [["um", ""], ["so", ""], ["let's", "Let's"], ["meet", "meet"], ["at", "at"], ["five", ""], ["no", ""], ["wait", ""], ["six", "6"], ["on", "on"], ["thursday", "Thursday"], ["and", "and"], ["loop", "loop"], ["in", "in"], ["the", "the"], ["graph ana", "Grafana", "ctx"], ["dashboard", "dashboard"], ["team", "team."]]}, {"app": "Messages", "label": "To: Priya", "ctx": null, "tokens": [["can", "Can"], ["you", "you"], ["can", ""], ["you", ""], ["send", "send"], ["me", "me"], ["the", "the"], ["the", ""], ["slides", "slides"], ["from", "from"], ["yesterday's", "yesterday's"], ["talk", "talk?"]]}, {"app": "Notes", "label": "Deploy checklist", "ctx": "Seen on screen: OAuth", "tokens": [["use", "Use"], ["kubectl", "kubectl"], ["get", "get"], ["pods", "pods"], ["dash n", "-n", "ctx"], ["staging", "staging"], ["to", "to"], ["check", "check"], ["if", "if"], ["the", "the"], ["oauth", "OAuth", "ctx"], ["proxy", "proxy"], ["restarted", "restarted."]]}];
    var stage = document.getElementById("stage"), key = document.getElementById("key");
    var field = document.getElementById("field"), app = document.getElementById("app"), label = document.getElementById("label");
    var ctx = document.getElementById("ctx");
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

    async function play(scene) {
      app.textContent = scene.app; label.textContent = scene.label; ctx.textContent = scene.ctx || ""; ctx.classList.remove("show");
      field.textContent = "";
      var line = el("span", "raw"), caret = el("span", "caret"), toks = [];
      field.appendChild(line); field.appendChild(caret);
      await wait(500);
      key.classList.add("down"); stage.classList.add("listening");
      for (var i = 0; i < scene.tokens.length; i++) {
        var t = scene.tokens[i], tok = el("span", "tok");
        tok.appendChild(el("span", "old", t[0])); tok.appendChild(el("span", "new", t[1]));
        if (t[2] === "ctx") tok.classList.add("ctx");
        line.appendChild(tok); line.appendChild(document.createTextNode(" "));
        toks.push([tok, t]);
        await wait(110 + Math.random() * 90);
      }
      await wait(350);
      key.classList.remove("down"); stage.classList.remove("listening");
      await wait(300);
      line.className = "clean";
      if (scene.ctx) ctx.classList.add("show");
      for (var j = 0; j < toks.length; j++) {
        var tk = toks[j][0], tt = toks[j][1];
        if (!tt[1]) { tk.classList.add("drop"); (function (x) { setTimeout(function () { x.classList.add("gone"); if (x.nextSibling) x.nextSibling.remove(); }, 380); })(tk); }
        else if (tt[1] !== tt[0]) tk.classList.add("swapped");
        await wait(45);
      }
      await wait(3200);
    }

    async function loop() { for (var n = 0; ; n = (n + 1) % SCENES.length) await play(SCENES[n]); }
    loop();

  })();
});
