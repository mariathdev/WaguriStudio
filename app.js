const stages = ["Rascunho", "Em revisão", "Aprovado", "Agendado"];
const views = ["Conteúdos", "Calendário"];
const filters = ["Todos", ...stages];
const seed = [
  [
    "O primeiro esboço da marca",
    "Carrossel",
    3,
    0,
    "Antes das cores, começamos pelo contorno.",
  ],
  [
    "Por dentro do nosso estúdio",
    "Reel",
    2,
    1,
    "Um passeio pelas mesas de criação.",
  ],
  [
    "Como fotografar com luz natural",
    "Carrossel",
    1,
    2,
    "A luz da manhã muda a textura do papel.",
  ],
  ["Paleta de verão", "Post", 0, 3, "Quatro tons que encontramos na praia."],
  [
    "Um dia na gráfica",
    "Stories",
    2,
    4,
    "Acompanhe a primeira prova de impressão.",
  ],
  [
    "Do papel à tela",
    "Reel",
    1,
    6,
    "Veja a passagem do desenho para o arquivo digital.",
  ],
  ["A escolha do papel", "Post", 0, 8, "Como o acabamento muda a cor."],
  ["Caderno de referências", "Carrossel", 0, 10, "Seleção de capas do mês."],
];
let month = new Date();
function render(rows) {
  rows = rows
    .filter((r) => !filter || r.stage === filter - 1)
    .sort((a, b) => a.day.localeCompare(b.day));
  $("#summary").textContent =
    rows.length +
    " em exibição · " +
    rows.filter((r) => r.stage === 1).length +
    " em revisão";
  if (view === 0)
    return list(
      rows,
      (r) =>
        '<i class="cover c' +
        (items.indexOf(r) % 6) +
        '"></i><strong>' +
        esc(r.subject) +
        "<small>" +
        r.extra +
        "</small></strong>" +
        status(r.stage) +
        "<span>" +
        dateLabel(r.day) +
        "</span>",
    );
  const y = month.getFullYear(),
    m = month.getMonth();
  const tools = el("div", "month");
  tools.innerHTML =
    '<button aria-label="Mês anterior">←</button><strong>' +
    month.toLocaleString("pt-BR", { month: "long", year: "numeric" }) +
    '</strong><button aria-label="Próximo mês">→</button>';
  tools.firstChild.onclick = () => {
    month = new Date(y, m - 1, 1);
    draw();
  };
  tools.lastChild.onclick = () => {
    month = new Date(y, m + 1, 1);
    draw();
  };
  box.append(tools);
  const grid = el("div", "calendar");
  for (const name of ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]) {
    const day = el("small");
    day.textContent = name;
    grid.append(day);
  }
  for (
    let n = 1 - new Date(y, m, 1).getDay();
    n <= new Date(y, m + 1, 0).getDate();
    n++
  ) {
    const cell = el("div", "cell");
    if (n > 0) {
      const day = iso(new Date(y, m, n));
      const add = el("button", day === iso(new Date()) ? "today" : "");
      add.textContent = n;
      add.setAttribute("aria-label", "Criar em " + dateLabel(day));
      add.onclick = () => edit(null, 0, day);
      cell.append(add);
      for (const row of rows.filter((r) => r.day === day)) {
        const event = el("button", "event s" + row.stage);
        event.textContent = row.subject;
        event.title = row.subject;
        event.onclick = () => edit(row);
        cell.append(event);
      }
    }
    grid.append(cell);
  }
  while (grid.childElementCount % 7) grid.append(el("div", "cell"));
  box.append(grid);
}
function afterSave(row) {
  month = new Date(row.day + "T12:00:00");
}
const $ = (s) => document.querySelector(s);
const box = $("#workspace"),
  modal = $("dialog"),
  form = $("form");
const el = (tag, cls = "") => {
  const node = document.createElement(tag);
  node.className = cls;
  return node;
};
const esc = (text) => {
  const node = el("span");
  node.textContent = text;
  return node.innerHTML;
};
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const dateLabel = (day) =>
  new Date(day + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    ...(day.slice(0, 4) !== String(new Date().getFullYear())
      ? { year: "numeric" }
      : {}),
  });
const status = (i) =>
  '<span class="status s' + i + '">' + stages[i] + "</span>";
function icon(name) {
  const paths = {
    date: "M4 5h16v15H4z M4 10h16M8 3v4M16 3v4",
    grid: "M3 4h18v16H3zM9 4v16M15 4v16",
    list: "M4 6h1m3 0h12M4 12h1m3 0h12M4 18h1m3 0h12",
    theme: "M12 3a9 9 0 1 0 .01 0M12 3v18A9 9 0 0 0 12 3",
  };
  return (
    '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
const items = seed.map(([subject, extra, stage, offset, notes]) => {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return { subject, extra, stage, day: iso(day), notes };
});
let view = 0,
  filter = 0,
  editing = null;
function list(rows, template) {
  const group = el("div", "rows");
  if (!rows.length) group.textContent = "Nenhum resultado. Tente outro filtro.";
  for (const r of rows) {
    const row = el("button", "row");
    row.innerHTML = template(r);
    row.onclick = () => edit(r);
    group.append(row);
  }
  box.append(group);
}
function draw() {
  $("h1").textContent = views[view];
  document
    .querySelectorAll("nav button")
    .forEach((btn, i) => btn.setAttribute("aria-pressed", String(view === i)));
  document
    .querySelectorAll("#filters button")
    .forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(filter === i)),
    );
  const normalize = (s) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const q = normalize($("input[type=search]").value.trim());
  box.replaceChildren();
  render(items.filter((r) => normalize(r.subject).includes(q)));
}
views.forEach((name, i) => {
  const btn = el("button");
  btn.innerHTML = icon(i ? "date" : "grid") + name;
  btn.onclick = () => {
    view = i;
    draw();
  };
  $("nav").append(btn);
});
filters.forEach((name, i) => {
  const btn = el("button");
  btn.textContent = name;
  btn.onclick = () => {
    filter = i;
    draw();
  };
  $("#filters").append(btn);
});
stages.forEach((name, i) => form.elements.stage.add(new Option(name, i)));
function edit(row = null, stage = 0, day = iso(new Date())) {
  editing = row;
  form.reset();
  $("#title").textContent = row
    ? "Editar detalhes"
    : $("#add").textContent.slice(2);
  for (const [key, value] of Object.entries(row || { stage, day }))
    form.elements[key].value = value;
  modal.showModal();
}
$("#add").onclick = () => edit();
$("#cancel").onclick = () => modal.close();
form.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.stage = Number(data.stage);
  if (editing) Object.assign(editing, data);
  else items.unshift(data);
  afterSave(data);
  filter = 0;
  $("input[type=search]").value = "";
  modal.close();
  draw();
};
function theme() {
  $("#theme").innerHTML =
    icon("theme") +
    (document.body.classList.contains("dark") ? "Modo claro" : "Modo escuro");
}
$("#theme").onclick = () => {
  document.body.classList.toggle("dark");
  theme();
};
theme();
draw();
