window.addEventListener("load", () => {
  const chalk = document.getElementById("chalkCss");
  if (chalk) chalk.media = "all";
});

const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");

if (nav) {
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });
}

const printLog = document.getElementById("printLog");
if (printLog) {
  printLog.addEventListener("click", () => {
    window.print();
  });
}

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

function stateOptions(states, selected) {
  return states.map((s) => (
    `<option value="${s.abbr}"${s.abbr === selected ? " selected" : ""}>${s.name}</option>`
  )).join("");
}

async function loadStates() {
  const select = document.getElementById("stateSelect");
  const regionSelects = document.querySelectorAll('select[name="region"]');
  if (!select && regionSelects.length === 0) return;
  const res = await fetch("states.json");
  const states = await res.json();
  regionSelects.forEach((region) => {
    region.innerHTML = `<option value="">Choose a state</option>${stateOptions(states, "")}`;
  });
  if (!select) return;
  select.innerHTML = stateOptions(states, "TX");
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formValue(form, name) {
  const field = form.querySelector(`[name="${name}"]`);
  return field ? field.value.trim() : "";
}

function showFieldErrors(form, errors) {
  form.querySelectorAll("[data-error-for]").forEach((slot) => {
    const name = slot.dataset.errorFor;
    const message = errors[name] || "";
    slot.textContent = message;
    const field = form.querySelector(`[name="${name}"]`);
    if (!field) return;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) field.setAttribute("aria-describedby", slot.id);
    else field.removeAttribute("aria-describedby");
  });
}

function validateLead(form) {
  const errors = {};
  const email = formValue(form, "email");
  if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email.";
  if (form.dataset.kind !== "school_demo") return errors;
  if (!formValue(form, "name")) errors.name = "Enter your name.";
  if (!formValue(form, "organization")) errors.organization = "Enter the school name.";
  if (!/^[A-Z]{2}$/.test(formValue(form, "region"))) errors.region = "Choose a state.";
  const phone = formValue(form, "phone");
  if (phone && !/^[\d\s().+-]{7,}$/.test(phone)) {
    errors.phone = "Enter a phone number, or leave it blank.";
  }
  const count = formValue(form, "instructor_count");
  if (count && !/^[1-9]\d*$/.test(count)) {
    errors.instructor_count = "Enter a whole number of instructors, or leave it blank.";
  }
  return errors;
}

function leadPayload(form) {
  const count = formValue(form, "instructor_count");
  const details = {};
  if (/^[1-9]\d*$/.test(count)) details.instructor_count = Number(count);
  return {
    site: "licenselogger",
    kind: form.dataset.kind,
    email: formValue(form, "email"),
    name: formValue(form, "name"),
    organization: formValue(form, "organization"),
    region: formValue(form, "region"),
    phone: formValue(form, "phone"),
    details,
    notes: "",
    source_url: location.href,
    company_website: formValue(form, "company_website"),
  };
}

function setFormStatus(form, text, state) {
  const status = form.querySelector("[data-form-status]");
  if (!status) return;
  status.textContent = text;
  if (state) status.dataset.state = state;
  else delete status.dataset.state;
}

function outcomeMessage(response, body) {
  if (response.ok && body.ok !== false) {
    return { state: "success", text: "Thanks. We received your request." };
  }
  if (response.status === 429 || body.error === "rate_limited") {
    return { state: "error", text: "Please try again in a few minutes." };
  }
  if (response.status === 400 && Array.isArray(body.fields)) {
    return { state: "error", text: "Check the fields below and try again.", fields: body.fields };
  }
  if (response.status === 403 || body.error === "forbidden_origin") {
    return { state: "error", text: "We could not send that from this page." };
  }
  if (response.status === 413 || body.error === "too_large") {
    return { state: "error", text: "That is too long. Please shorten it and try again." };
  }
  return { state: "error", text: "We could not save that. Please try again." };
}

const serverFieldCopy = {
  email: "Enter a valid email.",
  name: "Enter your name.",
  organization: "Enter the school name.",
  region: "Choose a state.",
  phone: "Enter a phone number, or leave it blank.",
  instructor_count: "Enter a whole number of instructors, or leave it blank.",
};

async function submitLead(form) {
  if (form.dataset.sending === "true") return;
  const errors = validateLead(form);
  showFieldErrors(form, errors);
  const fieldOrder = ["name", "organization", "region", "email", "phone", "instructor_count"];
  const firstInvalid = fieldOrder.find((name) => errors[name]) || Object.keys(errors)[0];
  if (firstInvalid) {
    setFormStatus(form, "", "");
    const field = form.querySelector(`[name="${firstInvalid}"]`);
    if (field) field.focus();
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  const label = button ? button.textContent : "";
  form.dataset.sending = "true";
  if (button) button.disabled = true;
  setFormStatus(form, "Sending.", "");

  try {
    const response = await fetch(form.dataset.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadPayload(form)),
    });
    let body = {};
    try { body = await response.json(); } catch { body = {}; }
    const outcome = outcomeMessage(response, body);
    if (outcome.fields) {
      const fieldErrors = {};
      outcome.fields.forEach((name) => {
        if (serverFieldCopy[name]) fieldErrors[name] = serverFieldCopy[name];
      });
      showFieldErrors(form, fieldErrors);
    }
    setFormStatus(form, outcome.text, outcome.state);
  } catch {
    setFormStatus(form, "We could not save that. Please try again.", "error");
  } finally {
    form.dataset.sending = "false";
    if (button) {
      button.disabled = false;
      button.textContent = label;
    }
  }
}

document.querySelectorAll("form[data-endpoint]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitLead(form);
  });
});

function setupShotTabs() {
  const root = document.querySelector("[data-shot-tabs]");
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  function select(index) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (panels[i]) panels[i].hidden = !on;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      select(index);
    });
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
}

setupShotTabs();
