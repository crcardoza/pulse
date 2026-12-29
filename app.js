const $ = (id) => document.getElementById(id);
const key = "pulse";
const host = /(^|\.)carlosrcardoza\.uk$/.test(location.hostname);
function preference() {
  return host
    ? document.cookie.split("; ").includes("cc_lang=es")
    : localStorage.getItem("cc_lang") === "es";
}
let es = preference();
const t = (en, sp) => (es ? sp : en);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) =>
  new Intl.NumberFormat(es ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(n / 100);
const btn = (action, label, value = "", alt = false) =>
  `<button type="button" data-action="${action}" data-id="${esc(value)}" class="${alt ? "alt" : ""}">${label}</button>`;
const notice = (text) => ($("notice").textContent = text);
function show() {
  document.documentElement.lang = es ? "es" : "en";
  $("lang").textContent = t("Español", "English");
  $("tag").textContent = t("Sales analytics", "Análisis de ventas");
  $("intro").textContent = t(
    "Explore sales by market and export filtered data.",
    "Explora ventas por región y exporta los datos filtrados.",
  );
  $("note").textContent = t(
    "Portfolio demo · Use fictional data only.",
    "Demo del portafolio · Usa solo datos ficticios.",
  );
  notice("");
  const drafts = [...document.querySelectorAll("input,select")]
    .filter((e) => e.id && e.type !== "file")
    .map((e) => [e.id, e.value]);
  render();
  for (const [id, value] of drafts) if ($(id)) $(id).value = value;
}
$("lang").onclick = () => {
  es = !es;
  const lang = t("en", "es");
  if (host)
    document.cookie =
      "cc_lang=" +
      lang +
      "; Domain=carlosrcardoza.uk; Path=/; Max-Age=31536000; Secure; SameSite=Lax";
  else localStorage.setItem("cc_lang", lang);
  show();
};
window.addEventListener("focus", () => {
  if (es !== preference()) {
    es = preference();
    show();
  }
});
function failure() {
  notice(
    t(
      "Could not complete this action. Check inputs or try again later.",
      "No se pudo completar la acción. Revisa los datos o vuelve a intentarlo.",
    ),
  );
}
$("stage").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  notice("");
  try {
    await action(b.dataset.action, b.dataset.id);
  } catch {
    failure();
  }
});
$("stage").addEventListener("submit", async (e) => {
  e.preventDefault();
  notice("");
  const b = e.target.querySelector("button:not([type=button])");
  if (b) b.disabled = true;
  try {
    await action(e.target.dataset.form, new FormData(e.target));
  } catch {
    failure();
  } finally {
    if (b) b.disabled = false;
  }
});
const rows = Array.from({ length: 12 }, (_, i) =>
  ["East", "West", "South"].map((market, j) => ({
    month: i + 1,
    market,
    sales: 12000 + ((i * 93 + j * 39 + i * j * 77) % 160) * 100,
    orders: 3 + ((i + j * 5) % 13),
  })),
).flat();
let market = "",
  period = 0;
const region = (m) =>
  es ? { East: "Este", West: "Oeste", South: "Sur" }[m] : m;
function filtered() {
  return rows.filter(
    (r) =>
      (!market || market === r.market) &&
      (!period || Math.ceil(r.month / 3) === period),
  );
}
function render() {
  const data = filtered(),
    sum = (k) => data.reduce((n, r) => n + r[k], 0);
  const values = Array.from(new Set(data.map((r) => r.month)), (month) => [
    month,
    data.filter((r) => r.month === month).reduce((n, r) => n + r.sales, 0),
  ]);
  $("stage").innerHTML =
    `<div class="tools"><label class="control" for="market"><span>${t("Market","Región")}</span><select id="market" aria-label="${t("Market", "Región")}"><option value="">${t("All markets", "Todas las regiones")}</option>${["East", "West", "South"].map((m) => `<option value="${m}">${region(m)}</option>`).join("")}</select></label><label class="control" for="quarter"><span>${t("Quarter","Trimestre")}</span><select id="quarter" aria-label="${t("Quarter", "Trimestre")}"><option value="0">2026</option>${[1, 2, 3, 4].map((q) => `<option value="${q}">${t("Q", "T")}${q}</option>`).join("")}</select></label>${btn("csv", t("Export", "Exportar"))}</div>
 <div class="grid">${[
   [t("Revenue", "Ventas"), money(sum("sales"))],
   [t("Orders", "Pedidos"), sum("orders")],
   [t("Average order", "Pedido promedio"), money(sum("sales") / sum("orders"))],
 ]
   .map(
     ([label, v], i) =>
       `<article><small>${label}</small><div class="big" id="${i ? "metric" + i : "total"}">${v}</div></article>`,
   )
   .join("")}</div>
 <section><h2>${t("Monthly revenue · Sample data", "Ventas mensuales · Ejemplo")}</h2>${values.map(([m, v]) => `<div><div class="line">${new Date(2026, m - 1, 1).toLocaleDateString(t("en", "es"), { month: "long" })}<strong>${money(v)}</strong></div><meter value="${v}" max="${Math.max(...values.map((a) => a[1]))}"></meter></div>`).join("")}</section>`;
  $("market").value = market;
  $("quarter").value = period;
  $("market").onchange = $("quarter").onchange = () => {
    market = $("market").value;
    period = +$("quarter").value;
    render();
  };
}
function action() {
  const csv = [
    t("month,market,sales_usd,orders", "mes,region,ventas_usd,pedidos"),
    ...filtered().map((r) =>
      [r.month, region(r.market), r.sales / 100, r.orders].join(","),
    ),
  ].join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "pulse.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
show();
