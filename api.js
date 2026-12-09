/* How the tester pages talk to Michael's Google Sheet. The personal code comes from the link (?t=CODE) and is
   kept on this device, so the pages work without it in the address after the first visit. */
(function () {
  var KEY = "dawn-beta.code";
  var RE = /^[A-HJ-NP-Z2-9]{12}$/;
  var WHY = {
    "not-configured": "The tester pages aren't switched on yet. Michael is setting them up; try again later.",
    "not-set-up": "The tester pages aren't switched on yet. Michael is setting them up; try again later.",
    "bad-code": "Open this page from the personal link in Michael's email.",
    "unknown-code": "This link isn't recognised. Use the personal link from Michael's email, or ask him for a new one.",
    "not-signed": "Sign the agreement first.",
    "old-version": "The agreement has changed. Reload the page to read the new one.",
    "busy": "Michael's list is busy. Try again in a moment."
  };
  function code() {
    var c = "";
    try { c = (new URL(location.href).searchParams.get("t") || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); } catch (e) {}
    if (RE.test(c)) { try { localStorage.setItem(KEY, c); } catch (e) {} return c; }
    try { c = localStorage.getItem(KEY) || ""; } catch (e) { c = ""; }
    return RE.test(c) ? c : "";
  }
  function call(action, data) {
    var api = (window.DAWN_BETA && window.DAWN_BETA.api || "").trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(api)) {
      var e0 = new Error("not-configured"); e0.code = "not-configured"; return Promise.reject(e0);
    }
    var body = Object.assign({}, data || {}, { action: action, code: code() });
    // text/plain keeps this a simple request, so the browser sends it straight to Google with no pre-check
    return fetch(api, { method: "POST", body: JSON.stringify(body), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { var e = new Error((j && j.error) || "failed"); e.code = (j && j.error) || "failed"; throw e; }
        return j;
      });
  }
  function why(e) {
    return WHY[e && e.code] || "Couldn't reach Michael's list. Check your connection and try again.";
  }
  window.DawnBeta = { code: code, call: call, why: why };
})();
