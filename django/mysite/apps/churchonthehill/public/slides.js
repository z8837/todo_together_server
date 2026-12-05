const stage = document.querySelector("#stage");
const slides = [...stage.querySelectorAll(".slide")];
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
const position = document.querySelector("#position");
let current = 0;

function showSlide(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => { slide.hidden = i !== current; });
  stage.scrollTop = 0;
  position.textContent = `${current + 1} / ${slides.length}`;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
}

prev.addEventListener("click", () => showSlide(current - 1));
next.addEventListener("click", () => showSlide(current + 1));
stage.addEventListener("click", () => showSlide(current + 1));
stage.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  showSlide(current - 1);
});
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(current + (event.key === "ArrowRight" ? 1 : -1));
  }
});

showSlide(0);

// Annual accounts, December through November. Rent is the five multi-week
// bookings; events are the church's share after participants' contributions.
const monthlyFlow = [
  { month: 12, income: 855287, expense: 908800, recurring: 690500, rent: 98000, events: 218300 },
  { month: 1, income: 1248000, expense: 875830, recurring: 845830, rent: 243000, events: 30000 },
  { month: 2, income: 1251000, expense: 543100, recurring: 543100 },
  { month: 3, income: 1258401, expense: 646700, recurring: 646700 },
  { month: 4, income: 1189166, expense: 1104800, recurring: 1104800, rent: 270000 },
  { month: 5, income: 919000, expense: 762700, recurring: 762700 },
  { month: 6, income: 987672, expense: 780300, recurring: 780300 },
  { month: 7, income: 1000000, expense: 1086150, recurring: 1086150, rent: 297000 },
  { month: 8, income: 682212, expense: 829600, recurring: 829600 },
  { month: 9, income: 1207189, expense: 992340, recurring: 751100, events: 241240 },
  { month: 10, income: 1066486, expense: 2012100, recurring: 1012100, rent: 243000 },
  { month: 11, income: 1010499, expense: 873100, recurring: 873100 },
];
const focusLabels = {
  october: "10월 지출 전체",
  recurring: "장학금·임대료·주일식사",
  rent: "여러 주의 대여료",
  events: "공동체 활동 교회 부담액",
};
const tickSize = 500000;
const ceiling = Math.ceil(Math.max(...monthlyFlow.map(row => Math.max(row.income, row.expense))) / tickSize) * tickSize;
const won = new Intl.NumberFormat("ko-KR");

function renderFlow(chart) {
  const focus = chart.dataset.focus;
  const label = focusLabels[focus];
  const ticks = [];
  for (let amount = 0; amount <= ceiling; amount += tickSize) {
    ticks.push(`<span style="top:${100 - amount / ceiling * 100}%">${amount / 10000}</span>`);
  }
  const months = monthlyFlow.map(row => {
    const part = focus === "october" ? (row.month === 10 ? row.expense : 0) : (row[focus] ?? 0);
    const description = `${row.month}월 수입 ${won.format(row.income)}원, 지출 ${won.format(row.expense)}원`
      + (label ? `, ${label} ${won.format(part)}원` : "");
    const highlight = part ? `<i class="flow-highlight" style="height:${100 * part / row.expense}%"></i>` : "";
    return `<div class="${part ? "flow-active" : ""}" role="img" aria-label="${description}" title="${description}">
      <div class="flow-bars">
        <i class="flow-income" style="height:${100 * row.income / ceiling}%"></i>
        <i class="flow-expense" style="height:${100 * row.expense / ceiling}%">${highlight}</i>
      </div><span class="flow-label">${row.month}월</span></div>`;
  });
  chart.style.setProperty("--tick-spacing", `${100 * tickSize / ceiling}%`);
  chart.innerHTML = `<figcaption class="flow-key">단위: 만 원 <span>수입</span><span class="expense-key">지출</span>
    ${label ? `<span class="focus-key">${label}</span>` : ""}</figcaption>
    <div class="flow-plot"><div class="flow-scale">${ticks.join("")}</div><div class="flow-months">${months.join("")}</div></div>`;
}

document.querySelectorAll(".flow-chart").forEach(renderFlow);

const fullscreen = document.querySelector("#fullscreen");
const root = document.documentElement;
const requestFullscreen = root.requestFullscreen || root.webkitRequestFullscreen;
const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
if (fullscreen && requestFullscreen && exitFullscreen &&
    (document.fullscreenEnabled ?? document.webkitFullscreenEnabled)) {
  const message = document.querySelector(".fullscreen-message");
  const isFullscreen = () => (document.fullscreenElement || document.webkitFullscreenElement) === root;
  function syncFullscreen() {
    const active = isFullscreen();
    document.body.classList.toggle("fullscreen-active", active);
    fullscreen.textContent = active ? "전체화면 종료" : "전체화면";
    message.hidden = true;
  }
  function showError() {
    message.textContent = "브라우저가 전체화면 전환을 허용하지 않았습니다.";
    message.hidden = false;
  }
  fullscreen.hidden = false;
  document.addEventListener("fullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenerror", showError);
  async function toggleFullscreen() {
    try {
      if (isFullscreen()) await exitFullscreen.call(document);
      else await requestFullscreen.call(root);
    } catch {
      showError();
    }
  }
  fullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "f" && event.key !== "F") return;
    if (event.repeat || event.defaultPrevented || event.isComposing ||
        event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.target.isContentEditable || event.target.closest?.("input, textarea, select")) return;
    event.preventDefault();
    toggleFullscreen();
  });
  syncFullscreen();
}
