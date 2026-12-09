const LOCATIONS = {
  georgetown: "Georgetown",
  memorial: "Houston — Memorial",
  "river-oaks": "Houston — River Oaks",
  tanglewood: "Houston — Tanglewood",
};

const SERVICES = {
  "full-groom": "Full Grooming (From $65)",
  bath: "Bath & Brush (From $45)",
  deshed: "De-Shed Treatment ($35+)",
  daycare: "Full-Day Day Care ($28)",
};

const BASE_SLOTS = [
  "8:00 AM",
  "9:30 AM",
  "11:00 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
];

const BOOKED_MAP = {
  georgetown: { 0: ["8:00 AM", "11:00 AM"], 1: ["9:30 AM"], 2: ["1:00 PM", "4:00 PM"], 3: [], 4: ["8:00 AM"] },
  memorial: { 0: ["9:30 AM", "1:00 PM"], 1: ["8:00 AM", "2:30 PM"], 2: ["11:00 AM"], 3: ["4:00 PM"], 4: ["9:30 AM"] },
  "river-oaks": { 0: ["8:00 AM", "9:30 AM"], 1: ["11:00 AM"], 2: ["2:30 PM"], 3: ["8:00 AM"], 4: ["1:00 PM"] },
  tanglewood: { 0: ["11:00 AM"], 1: ["1:00 PM", "2:30 PM"], 2: ["8:00 AM"], 3: ["9:30 AM"], 4: ["4:00 PM"] },
};

function getNextWeekdays(count = 5) {
  const days = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

const state = {
  location: "georgetown",
  service: "full-groom",
  size: "Small (under 20 lbs)",
  dayIndex: 0,
  slot: null,
  days: getNextWeekdays(5),
};

const dialog = document.getElementById("booking-dialog");
const openBtn = document.getElementById("open-booking-btn");
const closeBtn = document.getElementById("close-booking-btn");
const bookLocation = document.getElementById("book-location");
const bookService = document.getElementById("book-service");
const dateStrip = document.getElementById("date-strip");
const slotGrid = document.getElementById("slot-grid");
const sumLine = document.getElementById("sum-line");
const formError = document.getElementById("form-error");
const confirmationBox = document.getElementById("confirmation-box");
const confirmationText = document.getElementById("confirmation-text");

function formatDayShort(date) {
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function renderDates() {
  dateStrip.innerHTML = "";
  state.days.forEach((date, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "date-btn" + (idx === state.dayIndex ? " active" : "");
    btn.innerHTML = `<span>${date.toLocaleDateString("en-US", { weekday: "short" })}</span><strong>${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</strong>`;
    btn.addEventListener("click", () => {
      state.dayIndex = idx;
      state.slot = null;
      renderDates();
      renderSlots();
      updateSummary();
    });
    dateStrip.appendChild(btn);
  });
}

function renderSlots() {
  slotGrid.innerHTML = "";
  const booked = (BOOKED_MAP[state.location] && BOOKED_MAP[state.location][state.dayIndex]) || [];
  let firstAvailable = null;

  BASE_SLOTS.forEach((time) => {
    const isBooked = booked.includes(time);
    if (!isBooked && !firstAvailable) firstAvailable = time;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot-btn" + (state.slot === time ? " active" : "");
    btn.textContent = time;
    btn.disabled = isBooked;
    if (!isBooked) {
      btn.addEventListener("click", () => {
        state.slot = time;
        renderSlots();
        updateSummary();
      });
    }
    slotGrid.appendChild(btn);
  });

  if (!state.slot && firstAvailable) {
    state.slot = firstAvailable;
    renderSlots();
  }
}

function updateSummary() {
  sumLine.textContent = `${LOCATIONS[state.location]} · ${SERVICES[state.service]} · ${formatDayShort(state.days[state.dayIndex])} at ${state.slot || "Select a slot"}`;
}

openBtn.addEventListener("click", () => {
  dialog.showModal();
});

closeBtn.addEventListener("click", () => {
  dialog.close();
});

// Close when clicking the backdrop outside the dialog
dialog.addEventListener("click", (e) => {
  const rect = dialog.getBoundingClientRect();
  const inDialog =
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom;
  if (!inDialog) {
    dialog.close();
  }
});

bookLocation.addEventListener("change", () => {
  state.location = bookLocation.value;
  state.slot = null;
  renderSlots();
  updateSummary();
});

bookService.addEventListener("change", () => {
  state.service = bookService.value;
  updateSummary();
});

document.querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.size = pill.dataset.size;
  });
});

document.getElementById("booking-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const ownerName = document.getElementById("owner-name").value.trim();
  const ownerPhone = document.getElementById("owner-phone").value.trim();
  const petName = document.getElementById("pet-name").value.trim();
  const petBreed = document.getElementById("pet-breed").value.trim();

  if (!ownerName || !ownerPhone || !petName || !petBreed || !state.slot) {
    formError.textContent = "Enter your name, mobile phone, dog's name, breed, and select an open time slot.";
    formError.hidden = false;
    return;
  }

  formError.hidden = true;
  confirmationText.textContent = `${petName} (${petBreed}, ${state.size}) is booked for ${SERVICES[state.service]} at ${LOCATIONS[state.location]} on ${formatDayShort(state.days[state.dayIndex])} at ${state.slot}. SMS confirmation would be sent to ${ownerPhone}.`;
  confirmationBox.hidden = false;
});

document.getElementById("reset-booking-btn").addEventListener("click", () => {
  document.getElementById("booking-form").reset();
  confirmationBox.hidden = true;
});

renderDates();
renderSlots();
updateSummary();
