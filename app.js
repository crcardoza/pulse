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

/* Bilingual form controls */
;(() => {
'use strict';
const tr=(en,es)=>document.documentElement.lang.startsWith('es')?es:en;
function node(tag,cls='',text=''){
  const result=document.createElement(tag);
  result.className=cls;
  result.textContent=text;
  return result;
}
function commit(field,value){
  if(field.value===value)return;
  field.value=value;
  for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
}
// Keep form values on the original control. A top-layer list also works inside the recipe dialog.
if (HTMLElement.prototype.showPopover) {
  const suggestions=document.querySelector('input[list="targets"]');
  const targets=suggestions?.list;
  if(targets){
    suggestions.removeAttribute('list');
    suggestions.setAttribute('role','combobox');
    suggestions.setAttribute('aria-autocomplete','list');
    suggestions.setAttribute('aria-expanded','false');
    suggestions.autocomplete='off';
  }
  const menu=node('div','cc-options');
  menu.id='cc-options';
  menu.popover='manual';
  menu.setAttribute('role','listbox');
  let field,active=-1,letters='',reset;
  const isField=el=>el.matches('select:not([multiple]):enabled')||el===suggestions;
  function dismiss(){
    if(!field)return;
    menu.hidePopover();menu.remove();
    field.setAttribute('aria-expanded','false');
    field.removeAttribute('aria-controls');
    field.removeAttribute('aria-activedescendant');
    field=null;active=-1;letters='';
    clearTimeout(reset);
  }
  function highlight(index){
    const items=menu.children;
    if(index<0||index>=items.length)return;
    items[active]?.classList.remove('cc-active');
    active=index;
    const item=items[index];
    item.classList.add('cc-active');
    if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop;
    if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight;
    field.setAttribute('aria-activedescendant',item.id);
  }
  function choose(item){
    const source=field;
    dismiss();
    source.focus({preventScroll:true});
    commit(source,item.dataset.value);
    if(!source.isConnected)document.getElementById(source.id)?.focus({preventScroll:true});
  }
  function place(){
    const r=field.getBoundingClientRect();
    const width=Math.min(innerWidth-24,Math.max(r.width,215));
    const above=r.top-16,below=innerHeight-r.bottom-16;
    const space=Math.max(above,below);
    menu.style.width=width+'px';
    menu.style.maxHeight=Math.min(380,Math.max(120,space))+'px';
    menu.style.left=Math.max(12,Math.min(innerWidth-width-12,r.left))+'px';
    const h=menu.offsetHeight;
    const y=h<=below||below>=above?r.bottom+6:r.top-6-h;
    menu.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';
  }
  function options(el,filter=false){
    const data=el===suggestions?targets:el;
    const list=Array.from(data.options).filter(o=>!o.disabled&&!o.hidden&&(!filter||o.value.toLowerCase().includes(el.value.toLowerCase())));
    if(!list.length){dismiss();return}
    if(field!==el){
      dismiss();field=el;
      (el.closest('dialog')||document.body).append(menu);
    }
    menu.setAttribute('aria-label',el.getAttribute('aria-label')||el.labels?.[0]?.firstChild?.textContent?.trim()||tr('Options','Opciones'));
    menu.replaceChildren();
    active=-1;
    list.forEach((o,i)=>{
      const item=node('div','cc-option',o.label||o.value);
      item.id='cc-option-'+i;
      item.dataset.value=o.value;
      item.setAttribute('role','option');
      item.setAttribute('aria-selected',o.value===el.value);
      item.onclick=()=>choose(item);
      menu.append(item);
    });
    el.setAttribute('aria-expanded','true');
    el.setAttribute('aria-controls',menu.id);
    if(!menu.matches(':popover-open'))menu.showPopover();
    place();
    highlight(Math.max(0,list.findIndex(o=>o.value===el.value)));
  }
  function keyboard(e) {
    const el=e.target;
    if(!isField(el))return;
    if(field!==el){
      if(['ArrowDown','ArrowUp','F4'].includes(e.key)||(el!==suggestions&&['Enter',' '].includes(e.key))){
        e.preventDefault();options(el);
      }
      return;
    }
    if(e.key==='Tab'){dismiss();return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();return}
    if(e.key==='Enter'||(e.key===' '&&el!==suggestions)){
      e.preventDefault();choose(menu.children[active]);return;
    }
    const last=menu.children.length-1;
    const moves={ArrowDown:Math.min(last,active+1),ArrowUp:Math.max(0,active-1),Home:0,End:last};
    if(Object.hasOwn(moves,e.key)&&(el!==suggestions||e.key.startsWith('Arrow'))){
      e.preventDefault();highlight(moves[e.key]);return;
    }
    if(el===suggestions||e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    letters+=e.key.toLocaleLowerCase();
    clearTimeout(reset);reset=setTimeout(()=>letters='',700);
    highlight(Array.from(menu.children).findIndex(item=>item.textContent.toLocaleLowerCase().startsWith(letters)));
  }
  document.addEventListener('pointerdown',e=>{
    if(field&&field!==e.target&&!menu.contains(e.target))dismiss();
  },true);
  document.addEventListener('mousedown',e=>{
    if(menu.contains(e.target)){e.preventDefault();return}
    if(e.target.matches('select:enabled:not([multiple])')){
      e.preventDefault();e.target.focus({preventScroll:true});
    }
  },true);
  document.addEventListener('click',e=>{
    const el=e.target;
    if(!isField(el))return;
    if(el!==suggestions)e.preventDefault();
    if(field===el)dismiss();else options(el);
  },true);
  document.addEventListener('keydown',keyboard,true);
  document.addEventListener('focusin',e=>{if(field&&e.target!==field)dismiss()});
  suggestions?.addEventListener('input',e=>{if(e.isTrusted)options(suggestions,true)});
  document.addEventListener('scroll',e=>{
    if(!field||menu.contains(e.target))return;
    const r=field.getBoundingClientRect();
    if(!field.isConnected||r.bottom<=0||r.top>=innerHeight)dismiss();
    else place();
  },true);
  window.addEventListener('resize',dismiss);
  document.documentElement.classList.add('cc-menus');
}

})();
