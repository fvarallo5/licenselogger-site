const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 8);
}, { passive: true });

if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function holdParts(state) {
  const days = state.holdDays || 0;
  if (days <= 0) return { value: "—", label: "months on a permit", phrase: "no listed permit hold" };
  if (days % 30 === 0) {
    const months = days / 30;
    const unit = months === 1 ? "month" : "months";
    return {
      value: String(months),
      label: `${unit} on a permit`,
      phrase: `${months} ${unit} on a permit`,
    };
  }
  return {
    value: String(days),
    label: "days on a permit",
    phrase: `${days} days on a permit`,
  };
}

function plainSentence(state) {
  const practice = state.practiceHours > 0
    ? `${state.practiceHours} practice hours`
    : "no listed practice-hour total";
  const night = state.nightHours > 0
    ? `${state.nightHours} night hours`
    : "no separate night-hour total";
  const ed = state.driverEdRequired
    ? "driver education is listed as required"
    : "driver education is not listed as required";
  return `${state.name} lists ${practice}, ${night}, and ${holdParts(state).phrase}, and ${ed}.`;
}

function renderState(state) {
  const hold = holdParts(state);
  document.getElementById("stName").textContent = state.name;
  document.getElementById("stPractice").textContent = state.practiceHours > 0 ? String(state.practiceHours) : "—";
  document.getElementById("stNight").textContent = state.nightHours > 0 ? String(state.nightHours) : "—";
  document.getElementById("stHold").textContent = hold.value;
  document.getElementById("stHoldLabel").textContent = hold.label;
  document.getElementById("stNote").textContent = plainSentence(state);
}

async function loadStates() {
  const select = document.getElementById("stateSelect");
  if (!select) return;
  const res = await fetch("states.json");
  const states = await res.json();
  select.innerHTML = states.map((s) => (
    `<option value="${s.abbr}"${s.abbr === "TX" ? " selected" : ""}>${s.name}</option>`
  )).join("");
  const byAbbr = Object.fromEntries(states.map((s) => [s.abbr, s]));
  renderState(byAbbr.TX || states[0]);
  select.addEventListener("change", () => renderState(byAbbr[select.value]));
}

loadStates().catch(() => {});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion && "IntersectionObserver" in window) {
  const reveals = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      entry.target.classList.remove("reveal-wait");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
  reveals.forEach((node) => {
    const rect = node.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
    if (onScreen) node.classList.add("is-in");
    else node.classList.add("reveal-wait");
    observer.observe(node);
  });
}
