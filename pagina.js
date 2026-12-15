// Comportamento da página, do manual e do relatório. Sem bibliotecas.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Capa limpa: os controles só aparecem depois do primeiro toque, para não cobrir a legenda */
$$(".filme").forEach((f) => { const v = $("video", f), b = $(".tocar", f); v.controls = false; b.hidden = false; b.onclick = () => { v.play(); v.focus(); }; v.addEventListener("play", () => { b.hidden = true; v.controls = true; }, { once: true }); });

/* Só um vídeo toca por vez */
$$("video").forEach((v) => v.addEventListener("play", () => $$("video").forEach((o) => o !== v && o.pause())));
$$("[data-tocar]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); const v = $(b.dataset.tocar); v.scrollIntoView({ block: "center" }); v.play(); }));

/* Uma venda, quatro momentos */
const venda = $("#v-venda");
if (venda) {
  const partes = $$(".partes button");
  partes.forEach((b) => b.addEventListener("click", () => { venda.currentTime = +b.dataset.t; venda.play(); }));
  venda.addEventListener("timeupdate", () => { const i = partes.findLastIndex((b) => venda.currentTime >= +b.dataset.t - 0.2); partes.forEach((b, k) => b.setAttribute("aria-current", String(k === i))); });
}

/* Índice que acompanha a leitura */
const ancoras = $$(".indice a, .lateral nav a");
if (ancoras.length) {
  const ver = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; ancoras.forEach((a) => { const sim = a.hash === "#" + e.target.id; a.classList.toggle("vivo", sim); if (sim && a.closest(".indice") && innerWidth < 1000) a.parentNode.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" }); }); }), { rootMargin: "-25% 0px -65% 0px" });
  ancoras.forEach((a) => { const alvo = document.getElementById(a.hash.slice(1)); if (alvo) ver.observe(alvo); });
}

/* Galeria e ampliação */
const lupa = $("dialog.lupa");
if (lupa) {
  let lista = [], i = 0;
  const mostrar = (k) => { i = (k + lista.length) % lista.length; const b = lista[i]; const im = $("img", lupa); im.src = b.dataset.img; im.alt = b.dataset.nome; $("b", lupa).textContent = b.dataset.nome; };
  $$("[data-img]").forEach((b) => b.addEventListener("click", () => { lista = b.closest(".grade") ? $$(".grade [data-img]").filter((x) => !x.hidden) : $$("[data-img]").filter((x) => !x.closest(".grade")); mostrar(lista.indexOf(b)); lupa.showModal(); }));
  $(".antes", lupa).onclick = () => mostrar(i - 1); $(".depois", lupa).onclick = () => mostrar(i + 1); $(".fechar", lupa).onclick = () => lupa.close();
  lupa.addEventListener("click", (e) => { if (e.target.matches(".img")) lupa.close(); });
  lupa.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") mostrar(i - 1); if (e.key === "ArrowRight") mostrar(i + 1); });
}
$$(".filtros button").forEach((b) => b.addEventListener("click", () => { $$(".filtros button").forEach((o) => o.setAttribute("aria-pressed", String(o === b))); $$(".grade button").forEach((x) => { x.hidden = !!b.dataset.g && x.dataset.g !== b.dataset.g; }); }));

/* Manual: busca */
const busca = $("#busca");
if (busca) {
  const n = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  busca.addEventListener("input", () => { const q = n(busca.value.trim()); let achou = 0; $$(".cap[data-busca]").forEach((c) => { c.hidden = !!q && !n(c.textContent).includes(q); achou += !c.hidden; }); $("#nada").hidden = achou > 0; });
}

/* Manual: passo a passo animado */
const dados = $("#passos");
if (dados) {
  const tarefas = JSON.parse(dados.textContent), toc = $("dialog.tocador"), CH = "farmalume-manual";
  let feitas = []; try { feitas = JSON.parse(localStorage.getItem(CH)) ?? []; } catch { /* sem armazenamento: o progresso vale só para esta visita */ }
  let t, p = 0, relogio;
  const progresso = () => { $$(".tarefa").forEach((b) => b.classList.toggle("feita", feitas.includes(b.dataset.tarefa))); const q = $("#quanto"); if (q) { q.textContent = `${feitas.length} de ${tarefas.length} tarefas concluídas`; $(".barra i").style.width = `${(feitas.length / tarefas.length) * 100}%`; } };
  const parar = () => { clearInterval(relogio); relogio = null; $(".auto", toc).textContent = "Tocar sozinho"; };
  const desenhar = () => {
    const ini = p === -1, fim = p === t.passos.length, s = t.passos[Math.min(Math.max(p, 0), t.passos.length - 1)], h = !ini && !fim && s.hl;
    const img = $(".zoom img", toc); const src = `../midia/guia/${s.img}`; if (!img.src.endsWith(s.img)) img.src = src; img.alt = `Tela do sistema: ${s.titulo}`;
    const max = innerWidth < 1000 ? 2.6 : 1.9, z = h ? Math.max(1, Math.min(max, 62 / h.w, 62 / h.h)) : 1;
    const lado = (c) => Math.min(0, Math.max(100 - 100 * z, 50 - z * c));
    $(".zoom", toc).style.transform = h ? `translate(${lado(h.x + h.w / 2)}%,${lado(h.y + h.h / 2)}%) scale(${z})` : "none";
    const a = $(".alvo", toc); a.hidden = !h; if (h) { Object.assign(a.style, { left: h.x + "%", top: h.y + "%", width: h.w + "%", height: h.h + "%" }); a.classList.toggle("clique", s.clique); }
    $(".texto", toc).innerHTML = ini ? `<h3>${t.titulo}</h3><div class="fichas"><p><b>Para que serve</b>${t.objetivo}</p><p><b>Antes de começar</b>${t.precisa}</p></div>`
      : fim ? `<h3>Como saber que deu certo</h3><p>${t.resultado}</p><div class="fichas"><p><b>Agora é a sua vez</b>Abra o sistema, vá em ${t.menu} e repita os passos.</p></div>`
      : `<span class="n">Passo ${p + 1} de ${t.passos.length}</span><h3>${s.titulo}</h3><p>${s.texto}</p>`;
    $$(".passos button", toc).forEach((b, k) => (k === p ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    $(".volta", toc).disabled = ini; $(".prox", toc).textContent = ini ? "Começar" : fim ? "Concluir" : "Próximo";
    const prox = t.passos[p + 1]; if (prox) new Image().src = `../midia/guia/${prox.img}`;
    if (fim) { parar(); if (!feitas.includes(t.id)) { feitas.push(t.id); try { localStorage.setItem(CH, JSON.stringify(feitas)); } catch { /* idem */ } progresso(); } }
  };
  const abrir = (id) => { t = tarefas.find((x) => x.id === id); if (!t) return; p = -1; $("header b", toc).textContent = t.titulo; $(".passos", toc).innerHTML = t.passos.map((s, k) => `<li><button type="button" data-p="${k}"><span>${k + 1}</span>${s.titulo}</button></li>`).join(""); parar(); desenhar(); if (!toc.open) toc.showModal(); history.replaceState(null, "", "#passo-" + id); };
  const andar = (d) => { if (p + d > t.passos.length) return toc.close(); p = Math.max(-1, p + d); desenhar(); };
  $(".prox", toc).onclick = () => { parar(); andar(1); }; $(".volta", toc).onclick = () => { parar(); andar(-1); }; $(".sair", toc).onclick = () => toc.close();
  $(".auto", toc).onclick = () => { if (relogio) return parar(); if (p === t.passos.length) p = -1; andar(1); relogio = setInterval(() => andar(1), 5500); $(".auto", toc).textContent = "Pausar"; };
  $(".passos", toc).onclick = (e) => { const b = e.target.closest("[data-p]"); if (b) { parar(); p = +b.dataset.p; desenhar(); } };
  toc.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { parar(); andar(1); } if (e.key === "ArrowLeft") { parar(); andar(-1); } });
  toc.addEventListener("close", () => { parar(); history.replaceState(null, "", location.pathname); });
  $$("[data-tarefa]").forEach((b) => b.addEventListener("click", () => abrir(b.dataset.tarefa)));
  progresso(); if (location.hash.startsWith("#passo-")) abrir(location.hash.slice(7));
}
$("#imprimir")?.addEventListener("click", () => print());
