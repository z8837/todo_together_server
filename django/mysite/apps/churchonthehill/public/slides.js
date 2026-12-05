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
