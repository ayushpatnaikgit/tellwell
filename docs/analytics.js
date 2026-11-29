// Google Analytics for tellwell.dev, only with consent.
// Google Analytics never loads until a visitor clicks Accept. "No thanks", or a browser sending Global Privacy Control,
// means Analytics never loads. The choice is kept in this browser; "Cookie choices" in the footer reopens it.
// The TellWell apps themselves send nothing: this file is only about the website.
(function () {
  var ID = "G-SQHZKY8ZC8", KEY = "tw-analytics";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }
  function clearCookies() {
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        ["", "; domain=.tellwell.dev", "; domain=tellwell.dev"].forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
        });
      }
    });
  }

  function banner() {
    if (document.getElementById("consent")) return;
    var b = document.createElement("div");
    b.id = "consent"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Analytics cookies");
    var p = document.createElement("p");
    p.appendChild(document.createTextNode("May this website count visits with Google Analytics cookies? It helps me see which pages are useful. The TellWell apps never send what you say. "));
    var a = document.createElement("a"); a.href = "/privacy/"; a.textContent = "Website privacy";
    p.appendChild(a);
    var row = document.createElement("div"); row.className = "consent-actions";
    var no = document.createElement("button"); no.type = "button"; no.className = "btn"; no.textContent = "No thanks";
    var yes = document.createElement("button"); yes.type = "button"; yes.className = "btn primary"; yes.textContent = "Accept";
    no.addEventListener("click", function () { set("denied"); clearCookies(); b.remove(); });
    yes.addEventListener("click", function () { set("granted"); b.remove(); load(); });
    row.appendChild(no); row.appendChild(yes);
    b.appendChild(p); b.appendChild(row);
    document.body.appendChild(b);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-consent-open]").forEach(function (l) {
      l.addEventListener("click", function (e) { e.preventDefault(); banner(); });
    });
    if (/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent)) return;
    var choice = get();
    if (choice === "granted") { load(); return; }
    if (choice === "denied") return;
    if (navigator.globalPrivacyControl) { set("denied"); return; }
    banner();
  });
})();
