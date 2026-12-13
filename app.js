var KEY = "deni-v1";
var S = {
  cur: "KSh",
  dial: "254",
  lang: ((navigator.language || "en").slice(0, 2) === "sw" ? "sw" : "en"),
  theme: "",
  c: []
};

var L = {
  en: {
    heroLabel: 'Total Owed to You',
    add: 'Add customer',
    tabOwing: 'Owing',
    tabAll: 'All',
    name: 'Customer name',
    phone: 'Phone (optional)',
    search: 'Search customers...',
    cur: 'Currency',
    dial: 'Dial code',
    copy: 'Copy summary',
    copied: 'Copied!',
    copyfail: 'Copy failed',
    note: 'Saved on this device only. Clearing browser data erases it.',
    owed1: 'Owed by 1 customer',
    owedN: 'Owed by {n} customers',
    none: 'Nobody owes you right now',
    empty1: 'Add your first customer above, then record what they take on credit.',
    empty2: 'No customer matches that search.',
    nophone: 'No phone number',
    credit: 'Credit',
    settled: 'Settled',
    amt: 'Amount',
    notePh: 'Note (e.g. sugar, bread)',
    addCr: '+ Credit',
    pay: 'Record payment',
    remind: 'WhatsApp',
    del: 'Delete',
    noEntries: 'No entries yet.',
    delConfirm: 'Delete {n} and all their entries?',
    msg: 'Hello {n}, a friendly reminder that you have an outstanding balance of {b}. Thank you!',
    nobodyOwes: 'Nobody owes anything.'
  },
  sw: {
    heroLabel: 'Jumla Unayowadai',
    add: 'Ongeza mteja',
    tabOwing: 'Wanaodaiwa',
    tabAll: 'Wote',
    name: 'Jina la mteja',
    phone: 'Simu (si lazima)',
    search: 'Tafuta wateja...',
    cur: 'Sarafu',
    dial: 'Msimbo',
    copy: 'Nakili muhtasari',
    copied: 'Imenakiliwa!',
    copyfail: 'Imeshindwa kunakili',
    note: 'Data inahifadhiwa kwenye kifaa hiki pekee. Ukifuta data ya kivinjari, itapotea.',
    owed1: 'Unamdai mteja 1',
    owedN: 'Unawadai wateja {n}',
    none: 'Hakuna unayemdai sasa hivi',
    empty1: 'Ongeza mteja wako wa kwanza hapo juu, kisha andika deni analochukua.',
    empty2: 'Hakuna mteja anayelingana na utafutaji huo.',
    nophone: 'Hakuna namba ya simu',
    credit: 'Ziada',
    settled: 'Amelipa',
    amt: 'Kiasi',
    notePh: 'Maelezo (mf. sukari, mkate)',
    addCr: '+ Deni',
    pay: 'Weka malipo',
    remind: 'WhatsApp',
    del: 'Futa',
    noEntries: 'Hakuna rekodi bado.',
    delConfirm: 'Futa {n} na rekodi zake zote?',
    msg: 'Habari {n}, ni ukumbusho tu kwamba una deni la {b}. Asante!',
    nobodyOwes: 'Hakuna unayemdai.'
  }
};

function tr(k, v) {
  var s = (L[S.lang] || L.en)[k] || L.en[k] || k;
  if (v) {
    for (var i in v) {
      s = s.replace("{" + i + "}", function () { return v[i]; });
    }
  }
  return s;
}

function dt(x) {
  if (!x.ts) return x.d || "";
  var locale = S.lang === "sw" ? "sw-KE" : "en-GB";
  var d = new Date(x.ts);
  var dateStr = d.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
  var timeStr = d.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  }).replace(/\b(am|pm)\b/i, function (m) {
    return m.toUpperCase();
  });
  return dateStr + ", " + timeStr;
}

try {
  var raw = localStorage.getItem(KEY);
  if (raw) { S = Object.assign(S, JSON.parse(raw)); }
} catch (e) { }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
}

function $(id) { return document.getElementById(id); }

function applyTheme() {
  if (S.theme) {
    document.documentElement.setAttribute("data-theme", S.theme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

$("themeToggle").onclick = function () {
  var isDark = document.documentElement.getAttribute("data-theme") === "dark" ||
    (!S.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
  S.theme = isDark ? "light" : "dark";
  applyTheme();
  save();
};

function bal(c) { return c.t.reduce(function (a, x) { return a + x.a; }, 0); }

function fmt(n) { return S.cur + " " + Math.abs(n).toLocaleString(); }

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (m) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m];
  });
}

function wa(c) {
  var d = c.p.replace(/\D/g, "");
  if (!d) return "";
  if (d.charAt(0) === "0") d = S.dial + d.slice(1);
  var m = tr("msg", { n: c.n, b: fmt(bal(c)) });
  return "https://wa.me/" + d + "?text=" + encodeURIComponent(m);
}

var openId = null, view = "owing";

function render() {
  var q = $("q").value.toLowerCase(), tot = 0, n = 0;
  S.c.forEach(function (c) {
    var b = bal(c);
    if (b > 0) { tot += b; n++; }
  });

  $("total").textContent = fmt(tot);
  $("tOwe").textContent = tr("tabOwing") + " (" + n + ")";
  $("tAll").textContent = tr("tabAll") + " (" + S.c.length + ")";
  $("tOwe").className = "tab" + (view === "owing" ? " on" : "");
  $("tAll").className = "tab" + (view === "all" ? " on" : "");
  $("sub").textContent = n ? tr(n === 1 ? "owed1" : "owedN", { n: n }) : tr("none");

  var l = S.c.filter(function (c) {
    return c.n.toLowerCase().indexOf(q) > -1 && (q || view === "all" || bal(c) > 0);
  }).sort(function (a, b) { return bal(b) - bal(a); });

  if (!l.length) {
    $("list").innerHTML = '<p class="empty">' + (!S.c.length ? tr("empty1") : q ? tr("empty2") : tr("none")) + "</p>";
    return;
  }

  $("list").innerHTML = l.map(function (c) {
    var b = bal(c), link = wa(c);
    var entries = c.t.slice().reverse().slice(0, 12).map(function (x) {
      return '<div class="tx"><span>' + esc(dt(x)) + (x.m ? " · " + esc(x.m) : "") + '</span><span class="' + (x.a > 0 ? "cr" : "pd") + '">' + (x.a > 0 ? "+" : "−") + Math.abs(x.a).toLocaleString() + "</span></div>";
    }).join("");

    var txHtml = entries ? '<div class="tx-list">' + entries + '</div>' : '<p class="ph" style="margin:12px 0 0">' + tr("noEntries") + '</p>';

    return '<details data-id="' + c.id + '"' + (c.id === openId ? " open" : "") + '>' +
      '<summary>' +
        '<span class="cust-info"><span class="nm">' + esc(c.n) + '</span><span class="ph">' + esc(c.p || tr("nophone")) + '</span></span>' +
        '<span class="bal-wrap">' +
          '<span class="bal' + (b <= 0 ? " zero" : "") + '">' + (b > 0 ? fmt(b) : b < 0 ? tr("credit") + " " + fmt(b) : tr("settled")) + '</span>' +
          '<svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
        '</span>' +
      '</summary>' +
      '<div class="body">' +
        '<div class="row"><input class="amt" type="number" min="0" step="any" placeholder="' + tr("amt") + '" inputmode="decimal"><input class="note" placeholder="' + tr("notePh") + '"></div>' +
        '<div class="row">' +
          '<button data-act="cr">' + tr("addCr") + '</button>' +
          '<button class="pay" data-act="pd">' + tr("pay") + '</button>' +
          (link && b > 0 ? '<a class="btn ghost" target="_blank" rel="noopener" href="' + link + '">' + tr("remind") + '</a>' : "") +
          '<button class="danger" data-act="del">' + tr("del") + '</button>' +
        '</div>' +
        txHtml +
      '</div>' +
    '</details>';
  }).join("");
}

$("add").onclick = function () {
  var n = $("nm").value.trim();
  if (!n) { $("nm").focus(); return; }
  var c = {
    id: Date.now().toString(36),
    n: n,
    p: $("ph").value.trim(),
    createdTs: Date.now(),
    t: []
  };
  S.c.push(c);
  openId = c.id;
  view = "all";
  $("nm").value = "";
  $("ph").value = "";
  save();
  render();
};

$("q").oninput = render;
$("tOwe").onclick = function () { view = "owing"; render(); };
$("tAll").onclick = function () { view = "all"; render(); };

$("list").addEventListener("toggle", function (e) {
  if (e.target.open) openId = e.target.dataset.id;
}, true);

$("list").addEventListener("click", function (e) {
  var b = e.target.closest("button[data-act]");
  if (!b) return;
  var d = b.closest("details"), id = d.dataset.id, c = S.c.filter(function (x) { return x.id === id; })[0], act = b.dataset.act;
  if (act === "del") {
    if (confirm(tr("delConfirm", { n: c.n }))) {
      S.c = S.c.filter(function (x) { return x.id !== id; });
      save();
      render();
    }
    return;
  }
  var v = parseFloat(d.querySelector(".amt").value);
  if (!(v > 0)) {
    d.querySelector(".amt").focus();
    return;
  }
  c.t.push({ ts: Date.now(), a: act === "cr" ? v : -v, m: d.querySelector(".note").value.trim() });
  openId = id;
  save();
  render();
});

$("cur").value = S.cur;
$("dial").value = S.dial;

$("cur").onchange = function () {
  S.cur = this.value.trim() || "KSh";
  save();
  render();
};

$("dial").onchange = function () {
  S.dial = this.value.replace(/\D/g, "") || "254";
  save();
};

function applyLang() {
  document.documentElement.lang = S.lang;
  $("lang").value = S.lang;
  document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = tr(e.dataset.t); });
  document.querySelectorAll("[data-p]").forEach(function (e) { e.placeholder = tr(e.dataset.p); });
  render();
}

$("lang").onchange = function () {
  S.lang = this.value;
  save();
  applyLang();
};

$("copy").onclick = function () {
  var stamp = dt({ ts: Date.now() });
  var body = S.c.filter(function (c) { return bal(c) > 0; })
    .sort(function (a, b) { return bal(b) - bal(a); })
    .map(function (c) { return c.n + ": " + fmt(bal(c)); })
    .join("\n") || tr("nobodyOwes");
  var t = "Deni (" + stamp + ")\n" + body;
  var b = this;
  try {
    navigator.clipboard.writeText(t).then(function () {
      b.textContent = tr("copied");
    }, function () {
      b.textContent = tr("copyfail");
    });
  } catch (e) {
    b.textContent = tr("copyfail");
  }
  setTimeout(function () { b.textContent = tr("copy"); }, 1500);
};

applyTheme();
applyLang();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { });
  });
}