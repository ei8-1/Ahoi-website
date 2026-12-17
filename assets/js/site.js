/* AHOi Wellness v3: WhatsApp links, time-zone card, plan finder, week, cart, assistant. No tracking, nothing stored on a server. */
(() => {
  const C = window.AHOI || { products: [], whatsapp: "" };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "Rs " + n.toLocaleString("en-IN");
  const waUrl = (text) => (C.whatsapp ? `https://wa.me/${C.whatsapp}?text=` : "https://wa.me/?text=") + encodeURIComponent(text);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* WhatsApp links */
  const wireWa = (root = document) => $$("[data-wa]", root).forEach((a) => {
    a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener";
  });
  wireWa();
  if (C.whatsapp) $$("[data-wa-number]").forEach((e) => (e.textContent = "+" + C.whatsapp.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3")));
  if (C.whatsapp) $$("[data-todo-wa]").forEach((e) => e.remove());
  if (C.emailConfirmed) $$("[data-todo-email]").forEach((e) => e.remove());
  $$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));

  /* Header */
  const head = $(".site-head");
  const onScroll = () => head && head.classList.toggle("scrolled", scrollY > 12);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const tog = $(".menu-toggle"), nav = $("#nav");
  /* Measured nav fallback: drawer whenever brand + links + right group do not fit */
  const fitNav = () => {
    const row = $(".site-head .wrap"), brandEl = $(".site-head .brand"), right = $(".head-right"), H = document.documentElement;
    if (!row || !nav) return;
    H.classList.remove("nav-compact");
    if (innerWidth <= 1020) { H.classList.add("nav-compact"); return; }
    const cs = getComputedStyle(row), inner = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const need = brandEl.offsetWidth + $("ul", nav).scrollWidth + right.offsetWidth + 3 * parseFloat(cs.columnGap || 24) + 8;
    if (need > inner) H.classList.add("nav-compact");
  };
  fitNav(); addEventListener("resize", fitNav); addEventListener("load", fitNav);
  document.fonts && document.fonts.ready.then(fitNav);
  tog && tog.addEventListener("click", () => {
    const open = tog.getAttribute("aria-expanded") !== "true";
    tog.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); tog.textContent = open ? "Close" : "Menu";
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav && nav.classList.contains("open")) tog.click(); });

  /* Reveal */
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal,.stagger").forEach((el) => io.observe(el));
  } else $$(".reveal,.stagger").forEach((el) => el.classList.add("in"));

  /* Time zones: coaching hours Mon to Sat, 9:00 to 19:00 IST (to be confirmed) */
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })();
  const place = tz && tz !== "Asia/Calcutta" && tz !== "Asia/Kolkata" ? tz.split("/").pop().replace(/_/g, " ") : "";
  const fmt = (d, zone) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone });
  const istAt = (h) => { const n = new Date(); const ist = new Date(n.getTime() + 330 * 60000); return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), h, 0) - 330 * 60000); };
  const inHours = () => { const ist = new Date(Date.now() + 330 * 60000); const h = ist.getUTCHours(), d = ist.getUTCDay(); return d !== 0 && h >= 9 && h < 19; };
  const tick = () => {
    const now = new Date();
    $$("[data-clock]").forEach((box) => {
      $("[data-you-label]", box).textContent = place ? `You, ${place}` : "You";
      $("[data-you]", box).textContent = fmt(now, undefined);
      $("[data-ist]", box).textContent = fmt(now, "Asia/Kolkata");
      const on = inHours();
      $(".dot", box).classList.toggle("on", on);
      $("[data-state]", box).textContent = on ? "Within coaching hours" : "Outside coaching hours";
      $("[data-span]", box).textContent = place
        ? `Coaching hours, Mon to Sat: ${fmt(istAt(9))} to ${fmt(istAt(19))} your time. Leave a message any time.`
        : "Coaching hours, Mon to Sat: 09:00 to 19:00 IST. Leave a message any time.";
    });
    $$("[data-zone-line]").forEach((e) => (e.textContent = place ? `Coaching runs on India time. For you in ${place}, that is ${fmt(istAt(9))} to ${fmt(istAt(19))}, Monday to Saturday.` : "Coaching hours: Monday to Saturday, 09:00 to 19:00 IST."));
  };
  if ($("[data-clock],[data-zone-line]")) { tick(); setInterval(tick, 20000); }

  /* Program rail arrows */
  $$("[data-rail]").forEach((wrap) => {
    const rail = $(".rail", wrap);
    $$("[data-dir]", wrap).forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" })));
  });

  /* Example week */
  $$("[data-week]").forEach((w) => {
    const data = JSON.parse(w.dataset.week), tabs = $$("[role=tab]", w), card = $(".day-card", w);
    const show = (i, focus) => {
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; });
      const d = data[i];
      card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
      card.innerHTML = `<span class="when">${esc(d[0])}</span><h3>${esc(d[1])}</h3><p>${esc(d[2])}</p><span class="ic" aria-hidden="true">${esc(d[3])}</span>`;
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => show(i));
      t.addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); show((i + k + tabs.length) % tabs.length, true); } });
    });
  });

  /* How-it-works timeline fill */
  const tl = $(".tl");
  if (tl && !reduce) {
    const fill = $(".fill", tl), items = $$("li", tl);
    const upd = () => {
      const r = tl.getBoundingClientRect(), mid = innerHeight * 0.6;
      fill.style.height = Math.max(0, Math.min(r.height - 10, mid - r.top)) + "px";
      items.forEach((li) => li.classList.toggle("lit", li.getBoundingClientRect().top < mid));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  } else if (tl) $$("li", tl).forEach((li) => li.classList.add("lit"));

  /* Plan finder */
  const quiz = $("#quiz");
  if (quiz) {
    const P = window.AHOI_PROGRAMS || {};
    const steps = $$(".q-step", quiz), bar = $(".q-bar i", quiz), count = $("[data-count-step]", quiz), back = $(".q-back", quiz), next = $("[data-next]", quiz), res = $("#q-result");
    let i = 0;
    quiz.hidden = false; $(".q-fallback") && $(".q-fallback").remove();
    const go = (n) => {
      i = n; steps.forEach((s, j) => { s.hidden = j !== i; s.classList.toggle("in", j === i); });
      bar.style.width = ((i + 1) / steps.length) * 100 + "%"; count.textContent = `Question ${i + 1} of ${steps.length}`;
      back.disabled = i === 0; next.textContent = i === steps.length - 1 ? "See my plan" : "Next";
    };
    const val = (s) => { const c = $("input:checked", s); return c && c.value; };
    quiz.addEventListener("change", (e) => { if (e.target.type === "radio" && i < steps.length - 1) setTimeout(() => go(i + 1), reduce ? 0 : 280); });
    back.addEventListener("click", () => go(i - 1));
    quiz.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!val(steps[i])) { $("legend", steps[i]).animate?.([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 300); return; }
      if (i < steps.length - 1) return go(i + 1);
      const a = steps.map(val), goal = $("input:checked", steps[0]).dataset.track, p = P[goal];
      const msg = `Hello AHOi Wellness, I used the plan finder on your website.\n\nGoal: ${a[0]}\nWhat gets in the way: ${a[1]}\nHow I eat: ${a[2]}\nBest time for calls (my time): ${a[3]}${place ? `\nI am based in: ${place}` : ""}\n\nSuggested program: ${p.name}. Could we talk it through?`;
      quiz.hidden = true;
      res.hidden = false;
      res.innerHTML = `<div class="result"><span class="tag">Your starting point</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
        <ul>${p.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="why"><strong>Why this fits:</strong> you chose “${esc(a[0])}”. Your plan is built for ${esc(a[2].toLowerCase())} eating${a[1].startsWith("Nothing") ? ", starting fresh" : `, and around ${esc(a[1].toLowerCase())}`}. ${a[3].startsWith("It changes") ? "Calls can move with your week." : `Calls can be set for your ${esc(a[3].toLowerCase())}.`}</p>
        <div class="actions"><a class="btn wa" data-wa="${esc(msg)}" href="contact.html">Send this to a coach on WhatsApp <span class="arr" aria-hidden="true">&rarr;</span></a><button type="button" class="link" data-restart>Start again</button></div>
        <p class="fine" style="margin-top:1rem">A conversation starter, not health advice. Nothing is sent until you press send in WhatsApp.</p></div>`;
      wireWa(res); res.focus();
      $("[data-restart]", res).addEventListener("click", () => { quiz.reset(); res.hidden = true; quiz.hidden = false; go(0); $("input", steps[0]).focus(); });
    });
    go(0);
  }
  $$("[data-start-quiz]").forEach((b) => b.addEventListener("click", (e) => {
    const q = $("#plan");
    if (!q) return;
    e.preventDefault(); q.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(() => { const f = $("#quiz input"); f && f.focus({ preventScroll: true }); }, reduce ? 0 : 600);
  }));

  /* Cart */
  const KEY = "ahoi-order-v1";
  let cart = []; try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const prod = (id) => C.products.find((p) => p.id === id);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(); };
  const count = () => cart.reduce((s, l) => s + l.q, 0);
  const lineInfo = (l) => { const p = prod(l.id); const v = p && p.variants.find((x) => x.sku === l.sku); return p && v ? { p, v } : null; };
  cart = cart.filter(lineInfo);
  const drawer = document.createElement("aside");
  drawer.className = "drawer"; drawer.setAttribute("aria-label", "Your order"); drawer.setAttribute("aria-modal", "true"); drawer.setAttribute("role", "dialog"); drawer.hidden = true;
  drawer.innerHTML = `<header><h2>Your <em>order</em></h2><button class="x" type="button" data-close aria-label="Close order">&times;</button></header><ul class="lines"></ul><footer></footer>`;
  const scrim = document.createElement("div"); scrim.className = "scrim";
  document.body.append(scrim, drawer);
  let lastFocus;
  const openD = () => { lastFocus = document.activeElement; drawer.hidden = false; requestAnimationFrame(() => { drawer.classList.add("on"); scrim.classList.add("on"); $(".x", drawer).focus(); }); };
  const closeD = () => { drawer.classList.remove("on"); scrim.classList.remove("on"); setTimeout(() => (drawer.hidden = true), reduce ? 0 : 500); lastFocus && lastFocus.focus(); };
  scrim.addEventListener("click", closeD); $("[data-close]", drawer).addEventListener("click", closeD);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("on")) closeD(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-basket]")) openD(); });
  function render() {
    const n = count();
    $$("[data-count]").forEach((e) => (e.textContent = n));
    $$(".bag").forEach((b) => (b.hidden = n === 0));
    $$(".order-bar").forEach((b) => (b.hidden = n === 0));
    const ul = $(".lines", drawer), ft = $("footer", drawer);
    if (!n) { ul.innerHTML = `<li class="empty" style="display:block;border:0">Nothing here yet. <a class="link" href="products.html">Browse products</a></li>`; ft.innerHTML = ""; return; }
    let total = 0;
    ul.innerHTML = cart.map((l, k) => { const { p, v } = lineInfo(l); total += v.price * l.q;
      return `<li><img src="assets/img/${p.id}-400.webp" alt="" width="58" height="72"><div><h3>${esc(p.name)}</h3><small>${esc(v.label)}</small><span class="qty" style="margin-top:.4rem"><button type="button" data-dq="${k}" data-d="-1" aria-label="One less ${esc(p.name)}">&minus;</button><output>${l.q}</output><button type="button" data-dq="${k}" data-d="1" aria-label="One more ${esc(p.name)}">+</button></span></div><div style="text-align:right"><b>${inr(v.price * l.q)}</b><br><button type="button" class="rm" data-rm="${k}">Remove</button></div></li>`; }).join("");
    const msg = "Hello AHOi Wellness, I would like to order:\n\n" + cart.map((l) => { const { p, v } = lineInfo(l); return `${l.q} x ${p.name}, ${v.label} (${v.sku}), ${inr(v.price)} each`; }).join("\n") + `\n\nListed total: ${inr(total)}\nMy city and country: \n\nPlease confirm stock, delivery and payment.`;
    ft.innerHTML = `<div class="total"><span>Listed total</span><b>${inr(total)}</b></div><p class="fine">Sample prices. Delivery and payment are confirmed with you in the chat.</p><a class="btn wa full" data-wa="${esc(msg)}" href="contact.html">Order on WhatsApp <span class="arr" aria-hidden="true">&rarr;</span></a>`;
    wireWa(ft);
  }
  drawer.addEventListener("click", (e) => {
    const q = e.target.closest("[data-dq]"), r = e.target.closest("[data-rm]");
    if (q) { const l = cart[+q.dataset.dq]; l.q = Math.max(0, Math.min(20, l.q + +q.dataset.d)); if (!l.q) cart.splice(+q.dataset.dq, 1); save(); }
    if (r) { cart.splice(+r.dataset.rm, 1); save(); }
  });
  render();

  /* Product grid */
  const grid = $("#catalogue-grid");
  if (grid) {
    $("#shop-tools").hidden = false;
    let cat = "All";
    const draw = () => {
      const q = $("#q").value.trim().toLowerCase(), sort = $("#sort").value;
      let list = C.products.filter((p) => (cat === "All" || p.cat === cat) && (!q || (p.name + " " + p.benefit + " " + p.cat).toLowerCase().includes(q)));
      const lo = (p) => Math.min(...p.variants.map((v) => v.price));
      if (sort === "low") list.sort((a, b) => lo(a) - lo(b)); if (sort === "high") list.sort((a, b) => lo(b) - lo(a)); if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
      $("#no-results").hidden = list.length > 0;
      grid.innerHTML = list.map((p) => `<li class="card"><div class="pic"><img src="assets/img/${p.id}-800.webp" srcset="assets/img/${p.id}-400.webp 400w, assets/img/${p.id}-800.webp 800w" sizes="(max-width:600px) 92vw, 300px" alt="${esc(p.name)} sample pack" width="800" height="1000" loading="lazy"><span class="cat">${esc(p.cat)}</span></div>
        <div class="body"><h3>${esc(p.name)}</h3><p class="ben">${esc(p.benefit)}</p>
        <details><summary>How to use and ingredients</summary><p>${esc(p.use)}</p><p>${esc(p.ingredients)}</p></details>
        <div class="price"><b data-price>${inr(p.variants[0].price)}</b><small>sample price</small></div>
        <div class="buy"><label class="sr" for="v-${p.id}">Pack for ${esc(p.name)}</label><select id="v-${p.id}" data-v="${p.id}" ${p.variants.length < 2 ? "disabled" : ""}>${p.variants.map((v) => `<option value="${v.sku}">${esc(v.label)}</option>`).join("")}</select>
        <span class="qty"><button type="button" data-q="-1" aria-label="Fewer">&minus;</button><output>1</output><button type="button" data-q="1" aria-label="More">+</button></span></div>
        <button type="button" class="btn full" data-add="${p.id}">Add to order</button></div></li>`).join("");
    };
    grid.addEventListener("change", (e) => { const s = e.target.closest("[data-v]"); if (s) { const p = prod(s.dataset.v); $("[data-price]", s.closest(".card")).textContent = inr(p.variants.find((v) => v.sku === s.value).price); } });
    grid.addEventListener("click", (e) => {
      const q = e.target.closest("[data-q]"), add = e.target.closest("[data-add]");
      if (q) { const o = $("output", q.parentElement); o.textContent = Math.max(1, Math.min(20, +o.textContent + +q.dataset.q)); }
      if (add) {
        const card = add.closest(".card"), sku = $("select", card).value, n = +$(".qty output", card).textContent;
        const l = cart.find((x) => x.sku === sku); if (l) l.q = Math.min(20, l.q + n); else cart.push({ id: add.dataset.add, sku, q: n });
        save();
        add.classList.add("added"); add.textContent = "Added. Open your order";
        add.removeAttribute("data-add"); setTimeout(() => add.setAttribute("data-open-basket", ""));
        $$(".bag").forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
      }
    });
    $("#q").addEventListener("input", draw); $("#sort").addEventListener("change", draw);
    $$(".chips button").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; $$(".chips button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
    draw();
  }

  /* Contact form */
  const form = $("#contact-form");
  if (form) {
    form.hidden = false;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.website.value) return;
      let ok = true;
      const check = (el, good) => { el.closest(".field").classList.toggle("bad", !good); if (!good && ok) { el.focus(); ok = false; } };
      check(form.name, form.name.value.trim().length > 1);
      check(form.phone, /^(\+\d[\d\s-]{7,16}|[6-9]\d{9})$/.test(form.phone.value.trim()));
      check(form.interest, !!form.interest.value);
      check(form.mode, form.mode.value.trim().length > 1);
      check(form.email, !form.email.value || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.value));
      check(form.consent, form.consent.checked);
      if (!ok) return;
      const msg = `Hello AHOi Wellness, I would like to request a consultation.\n\nName: ${form.name.value.trim()}\nWhatsApp: ${form.phone.value.trim()}\nInterested in: ${form.interest.value}\nBased in: ${form.mode.value.trim()}${form.email.value ? `\nEmail: ${form.email.value.trim()}` : ""}${form.message.value.trim() ? `\n\nAbout me: ${form.message.value.trim()}` : ""}`;
      $("#form-note").innerHTML = `Your message is ready. <a class="btn wa" style="margin-top:.8rem" data-wa="${esc(msg)}" href="contact.html">Open WhatsApp to send</a>`;
      wireWa($("#form-note"));
    });
  }

  /* Assistant: rule based, demo knowledge only */
  const P = window.AHOI_PROGRAMS || {};
  const hoursLine = () => place ? `Coaching runs Monday to Saturday, 09:00 to 19:00 India time. For you in ${place} that is about ${fmt(istAt(9))} to ${fmt(istAt(19))}.` : "Coaching runs Monday to Saturday, 09:00 to 19:00 India time.";
  const K = [
    { k: ["program", "programme", "plan", "fit", "choose", "which", "help me", "recommend"], a: () => `<p>AHOi offers seven areas of care:</p><ul>${Object.values(P).map((p) => `<li>${esc(p.name)}</li>`).join("")}</ul><p>All services work alongside existing medical care. The plan finder suggests a starting point in four quick questions.</p>`, q: ["finder", "cost", "human"] },
    { k: ["weight", "fat", "lose", "slim", "belly", "kg", "obes", "cholesterol", "insulin"], a: () => `<p><b>Weight Loss &amp; Metabolic Health</b> combines a personal nutrition plan, realistic goals and habit coaching. It also gives lifestyle support for insulin resistance, type 2 diabetes, high cholesterol and blood pressure, alongside your doctor.</p><p>No result is promised; your coach sets goals with you after the assessment.</p>`, q: ["finder", "how", "food"] },
    { k: ["liver", "nafld", "masld", "enzyme"], a: () => `<p><b>Liver Health</b> supports fatty liver (MASLD) and raised liver enzymes with food, movement and daily habits, planned around your reports and your doctor's advice.</p>`, q: ["first", "human"] },
    { k: ["gut", "bloat", "ibs", "reflux", "gerd", "acid", "constipat", "digest"], a: () => `<p><b>Gut Health</b> covers IBS, bloating and indigestion, acid reflux, constipation and microbiome balance, through meals, fibre, timing and everyday habits.</p>`, q: ["food", "human"] },
    { k: ["stress", "sleep", "insomnia", "burnout", "anxious", "mindful", "emotion", "relationship", "purpose"], a: () => `<p><b>Mind &amp; Nervous System</b> helps with stress, burnout and sleep through mindfulness and steady routines. <b>Emotional &amp; Relationship Wellbeing</b> supports emotional healing, relationships and personal growth.</p>`, q: ["finder", "human"] },
    { k: ["exercise", "yoga", "animal flow", "fitness", "workout", "rehab", "move", "gym"], a: () => `<p><b>Movement &amp; Exercise</b> includes Animal Flow®, rehabilitative exercise, foundational fitness training and yoga, coached online at your level.</p>`, q: ["finder", "human"] },
    { k: ["online", "international", "abroad", "country", "where", "uk", "usa", "dubai", "uae", "london", "worldwide", "video", "remote"], a: () => `<p>All coaching is online, so it works wherever you live. Assessment and reviews happen one to one on video, and check-ins happen on WhatsApp between sessions.</p><p>${esc(hoursLine())}</p>`, q: ["how", "cost", "human"] },
    { k: ["how", "work", "process", "step", "start", "begin"], a: () => `<p>Four steps:</p><ul><li>Assessment of your habits, health history and goals</li><li>A personal meal and lifestyle plan</li><li>One to one guidance and habit support</li><li>Progress reviews that adjust the plan</li></ul>`, q: ["first", "cost", "finder"] },
    { k: ["first", "consult", "call", "appointment", "book", "assessment"], a: () => `<p>In the first consultation you talk through your eating habits, health history, lifestyle and goals, and which program fits. There is no obligation to continue.</p>`, q: ["cost", "human"] },
    { k: ["cost", "price", "fee", "charge", "much", "pay", "expensive"], a: () => `<p>Program length, check-in rhythm and fees depend on your goals. They are explained clearly in your consultation, before you commit to anything.</p>`, q: ["first", "human"] },
    { k: ["product", "order", "buy", "supplement", "protein", "delivery", "ship", "cart", "magnesium", "greens"], a: () => `<p>Pick products on the Products page and press <b>Order on WhatsApp</b>. Your list goes to the team in one message, and stock, delivery and payment are confirmed with you in the chat. There is no online payment.</p><p>Products are optional; coaching is food first.</p>`, q: ["shop", "human"] },
    { k: ["food", "veg", "vegan", "egg", "diet", "meal", "eat", "cook", "keto"], a: () => `<p>Plans are built around the food you already eat and cook, wherever you live: vegetarian, eggetarian, non vegetarian or vegan.</p>`, q: ["finder", "first"] },
    { k: ["doctor", "medical", "medicine", "diabet", "thyroid", "pcos", "pregnan", "bp", "pressure", "condition", "medication", "sugar"], a: () => `<p>AHOi gives lifestyle support for conditions such as PCOS, thyroid disorders and type 2 diabetes, and all services work alongside existing medical care, not instead of it. If you have a condition or take medication, share it during your assessment.</p><p>I cannot give medical advice here.</p>`, q: ["human"] },
    { k: ["hour", "time", "when", "timezone", "open", "available"], a: () => `<p>${esc(hoursLine())}</p><p>You can leave a WhatsApp message at any time.</p>`, q: ["human"] },
    { k: ["hi", "hello", "hey", "namaste", "good morning", "good evening"], a: () => `<p>Hello. Ask me about programs, how online coaching works, costs or ordering products.</p>`, q: ["finder", "how", "cost"] },
    { k: ["human", "person", "talk", "whatsapp", "coach", "call me", "contact", "agent"], a: () => `<p>Of course. WhatsApp opens with your question written in; you press send.</p>`, q: ["wa"] }
  ];
  const QR = { finder: ["Find my program", "@finder"], how: ["How does it work?", "how does it work"], cost: ["What does it cost?", "what does it cost"], first: ["First consultation", "first consultation"], food: ["Will it suit my food?", "food"], human: ["Talk to a person", "talk to a person"], shop: ["Open products", "@shop"], wa: ["", "@wa"] };
  const dock = document.createElement("div");
  dock.className = "dock";
  dock.innerHTML = `<button type="button" class="fab ask" aria-haspopup="dialog" aria-controls="bot"><span class="tip">Ask AHOi</span><span class="ping" aria-hidden="true"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 3 13.5"/><path d="M8 8.5h8M8 11.5h5"/></svg><span class="sr">Open the AHOi assistant</span></button>
  <a class="fab wa" data-wa="Hello AHOi Wellness, I have a question." href="contact.html"><span class="tip">WhatsApp us</span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.4-.3Z"/></svg><span class="sr">Message AHOi Wellness on WhatsApp</span></a>`;
  const bot = document.createElement("section");
  bot.className = "bot"; bot.id = "bot"; bot.setAttribute("role", "dialog"); bot.setAttribute("aria-label", "AHOi assistant"); bot.hidden = true;
  bot.innerHTML = `<header><span class="av"><img src="assets/ahoi-wordmark.svg" alt="" width="30" height="8"></span><div><b>Ask AHOi</b><small>Quick answers, then a real person on WhatsApp</small></div><button class="x" type="button" aria-label="Close assistant">&times;</button></header>
  <div class="log" aria-live="polite"></div><div class="qr"></div><p class="demo">Demo assistant with limited answers. Not health advice.</p>
  <form><label class="sr" for="bot-in">Your question</label><input id="bot-in" autocomplete="off" placeholder="Ask about programs, costs, ordering"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>`;
  document.body.append(dock, bot);
  wireWa(dock);
  const log = $(".log", bot), qr = $(".qr", bot), input = $("input", bot);
  let lastQ = "", started = false;
  const say = (html, who = "b") => { const d = document.createElement("div"); d.className = who === "b" ? "msg-b" : "msg-u"; d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; };
  const chips = (keys) => {
    qr.innerHTML = keys.filter((k) => k !== "wa").map((k) => `<button type="button" data-say="${QR[k][1]}">${QR[k][0]}</button>`).join("") +
      `<a class="wa-go" data-wa="${esc(`Hello AHOi Wellness, I was using the assistant on your website.${lastQ ? `\nMy question: ${lastQ}` : ""}`)}" href="contact.html">Continue on WhatsApp</a>`;
    wireWa(qr);
  };
  const answer = (text) => {
    const t = text.toLowerCase();
    if (t === "@finder") { closeBot(); if ($("#plan")) { $("#plan").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => { const f = $("#quiz input"); f && f.focus({ preventScroll: true }); }, 500); } else location.href = "programs.html#plan"; return; }
    if (t === "@shop") { location.href = "products.html"; return; }
    const hit = K.map((x) => ({ x, s: x.k.filter((w) => (w.length < 4 ? new RegExp(`\\b${w}\\b`).test(t) : t.includes(w))).length })).sort((a, b) => b.s - a.s)[0];
    const typing = document.createElement("div"); typing.className = "msg-b typing"; typing.innerHTML = "<i></i><i></i><i></i>"; typing.setAttribute("aria-label", "Typing");
    log.append(typing); log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      if (hit && hit.s) { say(hit.x.a()); chips(hit.x.q.filter((k) => k !== "wa")); }
      else { say(`<p>I only know the basics in this demo. A coach can answer that properly on WhatsApp.</p>`); chips(["finder", "how"]); }
    }, reduce ? 0 : 650);
  };
  const ask = (text) => { if (!text.trim()) return; say(esc(text), "u"); lastQ = text; answer(text); };
  const openBot = (prefill) => {
    bot.hidden = false; requestAnimationFrame(() => bot.classList.add("on"));
    $(".ping", dock) && $(".ping", dock).remove();
    if (!started) { started = true; say(`<p>Hello, I'm the AHOi assistant. I can explain the programs, how online coaching works and how ordering works. For anything personal, I'll hand you to the team on WhatsApp.</p>`); chips(["finder", "how", "cost", "food"]); }
    if (prefill) ask(prefill);
    setTimeout(() => input.focus(), 50);
  };
  const closeBot = () => { bot.classList.remove("on"); setTimeout(() => (bot.hidden = true), reduce ? 0 : 400); $(".ask", dock).focus(); };
  $(".ask", dock).addEventListener("click", () => openBot());
  $(".x", bot).addEventListener("click", closeBot);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bot.classList.contains("on")) closeBot(); });
  $("form", bot).addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); });
  qr.addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (!b) return; if (b.dataset.say.startsWith("@")) answer(b.dataset.say); else ask(b.textContent); });
  $$("[data-ask]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openBot(b.dataset.ask); }));
})();
