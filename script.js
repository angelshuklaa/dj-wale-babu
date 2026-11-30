
/* ==========================================
   DJ WALE बाबू — APPLICATION JAVASCRIPT
========================================== */

const equipment = [
  {
    id: 1,
    name: "JBL PartyBox 710",
    category: "PA Speaker Sets",
    specs: "800W output · Bluetooth · Deep bass",
    price: 1800,
    deposit: 3000,
    icon: "🔊"
  },
  {
    id: 2,
    name: "Dual PA Speaker Set",
    category: "PA Speaker Sets",
    specs: "2 × 500W · Full-range sound",
    price: 2500,
    deposit: 5000,
    icon: "🔈"
  },
  {
    id: 3,
    name: "Portable PA System",
    category: "PA Speaker Sets",
    specs: "300W · Rechargeable · Portable",
    price: 1200,
    deposit: 2500,
    icon: "📢"
  },
  {
    id: 4,
    name: "Shure Wireless Mic",
    category: "Wireless Cordless Mics",
    specs: "UHF wireless · Handheld · Clear audio",
    price: 450,
    deposit: 1000,
    icon: "🎤"
  },
  {
    id: 5,
    name: "Dual Wireless Mic Set",
    category: "Wireless Cordless Mics",
    specs: "2 microphones · Receiver included",
    price: 700,
    deposit: 1500,
    icon: "🎙️"
  },
  {
    id: 6,
    name: "Professional DJ Mixer",
    category: "DJ Audio Mixers",
    specs: "4-channel · USB · Audio effects",
    price: 1500,
    deposit: 3500,
    icon: "🎚️"
  },
  {
    id: 7,
    name: "Compact Audio Mixer",
    category: "DJ Audio Mixers",
    specs: "8-channel · Equalizer · Compact",
    price: 900,
    deposit: 2000,
    icon: "🎛️"
  },
  {
    id: 8,
    name: "LED Stage Spotlight",
    category: "Stage Spotlights",
    specs: "RGB · Adjustable · DMX control",
    price: 600,
    deposit: 1200,
    icon: "💡"
  },
  {
    id: 9,
    name: "Moving Head Light",
    category: "Stage Spotlights",
    specs: "LED beam · Moving head · DMX",
    price: 1100,
    deposit: 2500,
    icon: "✨"
  },
  {
    id: 10,
    name: "XLR Audio Cable",
    category: "Cables",
    specs: "10 metre · Balanced audio cable",
    price: 100,
    deposit: 250,
    icon: "〰️"
  },
  {
    id: 11,
    name: "Speaker Cable",
    category: "Cables",
    specs: "15 metre · Heavy-duty connector",
    price: 150,
    deposit: 350,
    icon: "🔌"
  },
  {
    id: 12,
    name: "Power Extension Cable",
    category: "Cables",
    specs: "10 metre · Multi-plug extension",
    price: 120,
    deposit: 300,
    icon: "⚡"
  },
  {
    id: 13,
    name: "Premium PA Speaker",
    category: "PA Speaker Sets",
    specs: "1000W · Active speaker · Bluetooth",
    price: 2200,
    deposit: 4500,
    icon: "🔊"
  },
  {
    id: 14,
    name: "Wireless Lavalier Mic",
    category: "Wireless Cordless Mics",
    specs: "Clip-on · Dual channel · Receiver",
    price: 500,
    deposit: 1000,
    icon: "🎤"
  },
  {
    id: 15,
    name: "LED PAR Light Set",
    category: "Stage Spotlights",
    specs: "4-piece set · RGB stage lighting",
    price: 1400,
    deposit: 3000,
    icon: "🌈"
  }
];

const TECHNICIAN_FEE = 1500;
const FESTIVAL_MULTIPLIER = 2.5;

let cart = {};
let activeCategory = "All";
let authMode = "login";
let currentUser = null;
let latestBooking = null;
let inspection = {};

/* ==========================================
   DOM HELPERS
========================================== */

const $ = id => document.getElementById(id);

function formatMoney(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function getTodayLocal() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function getDuration() {
  return Number(
    document.querySelector('input[name="duration"]:checked')?.value || 1
  );
}

function getTechnicianChoice() {
  return $("technicianToggle").checked;
}

function getSelectedItems() {
  return equipment.filter(item => (cart[item.id] || 0) > 0);
}

function getSelectedUnitCount() {
  return Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0
  );
}

/* ==========================================
   PRICING CALCULATIONS
========================================== */

function getDailyRental() {
  return equipment.reduce((total, item) => {
    return total + item.price * (cart[item.id] || 0);
  }, 0);
}

function getRentalAmount() {
  const daily = getDailyRental();

  return getDuration() === 3
    ? daily * FESTIVAL_MULTIPLIER
    : daily;
}

function getFestivalSavings() {
  return getDuration() === 3
    ? getDailyRental() * 3 - getRentalAmount()
    : 0;
}

function getSecurityDeposit() {
  return equipment.reduce((total, item) => {
    return total + item.deposit * (cart[item.id] || 0);
  }, 0);
}

function getTechnicianAmount() {
  return getTechnicianChoice() ? TECHNICIAN_FEE : 0;
}

function getGrandTotal() {
  return (
    getRentalAmount() +
    getTechnicianAmount() +
    getSecurityDeposit()
  );
}

/* ==========================================
   LOCAL STORAGE
========================================== */

function saveCart() {
  localStorage.setItem("djWaleCart", JSON.stringify(cart));
}

function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem("djWaleCart")) || {};
  } catch {
    cart = {};
  }

  equipment.forEach(item => {
    cart[item.id] = Math.max(0, Number(cart[item.id]) || 0);
  });
}

function saveBooking() {
  if (!latestBooking) return;

  localStorage.setItem(
    "djWaleLatestBooking",
    JSON.stringify(latestBooking)
  );
}

/* ==========================================
   SCREEN NAVIGATION
========================================== */

function showScreen(screenId) {
  ["splashScreen", "authScreen", "appScreen"].forEach(id => {
    $(id).classList.toggle("hidden", id !== screenId);
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

$("enterApp").addEventListener("click", () => {
  showScreen("authScreen");
});

$("navEnter").addEventListener("click", () => {
  showScreen("authScreen");
});

$("backToSplash").addEventListener("click", () => {
  showScreen("splashScreen");
});

$("splashDemo").addEventListener("click", () => {
  enterWorkspace({
    name: "Demo Organizer",
    email: "demo@djwalebabu.in",
    role: "Event Organizer"
  });
});

/* ==========================================
   AUTHENTICATION
========================================== */

function setAuthMode(mode) {
  authMode = mode;

  document.querySelectorAll("[data-auth-tab]").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.authTab === mode
    );
  });

  $("nameField").classList.toggle("hidden", mode !== "signup");
  $("roleField").classList.toggle("hidden", mode !== "signup");

  $("authSubmit").textContent =
    mode === "signup"
      ? "Create Account →"
      : "Login to Studio →";

  $("authError").textContent = "";
}

document.querySelectorAll("[data-auth-tab]").forEach(tab => {
  tab.addEventListener("click", () => {
    setAuthMode(tab.dataset.authTab);
  });
});

function validEmailOrPhone(value) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\+?[0-9\s-]{10,15}$/;

  return emailPattern.test(value) || phonePattern.test(value);
}

$("authForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;
  const name = $("authName").value.trim();

  $("authError").textContent = "";

  if (!validEmailOrPhone(email)) {
    $("authError").textContent =
      "Enter a valid email address or phone number.";
    return;
  }

  if (password.length < 4) {
    $("authError").textContent =
      "Password must contain at least 4 characters.";
    return;
  }

  if (authMode === "signup") {
    if (name.length < 2) {
      $("authError").textContent =
        "Please enter your name.";
      return;
    }

    const user = {
      name,
      email,
      role: $("userType").value
    };

    localStorage.setItem(
      "djWaleDemoUser",
      JSON.stringify(user)
    );

    enterWorkspace(user);
    return;
  }

  let savedUser = null;

  try {
    savedUser = JSON.parse(
      localStorage.getItem("djWaleDemoUser")
    );
  } catch {
    savedUser = null;
  }

  if (savedUser && savedUser.email === email) {
    enterWorkspace(savedUser);
  } else {
    enterWorkspace({
      name: email.includes("@")
        ? email.split("@")[0]
        : "Studio Guest",
      email,
      role: "Event Organizer"
    });
  }
});

$("guestLogin").addEventListener("click", () => {
  enterWorkspace({
    name: "Demo Guest",
    email: "guest@djwalebabu.in",
    role: "Event Organizer"
  });
});

function enterWorkspace(user) {
  currentUser = user;

  $("userGreeting").textContent =
    "Hi, " + currentUser.name + " ✦";

  showScreen("appScreen");

  renderCatalog();
  updateCalculator();
  updateBookingSummary();

  if (latestBooking) {
    renderConfirmation();
    generateReturnChecklist();
  }
}

$("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  showScreen("splashScreen");
});

/* ==========================================
   CATALOG FILTERING
========================================== */

function renderCatalog() {
  const grid = $("equipmentGrid");
  const search = $("equipmentSearch").value
    .trim()
    .toLowerCase();

  const filtered = equipment.filter(item => {
    const categoryMatch =
      activeCategory === "All" ||
      item.category === activeCategory;

    const searchMatch =
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.specs.toLowerCase().includes(search);

    return categoryMatch && searchMatch;
  });

  $("catalogCount").textContent = filtered.length;

  $("emptyResults").classList.toggle(
    "hidden",
    filtered.length !== 0
  );

  grid.innerHTML = filtered.map(item => {
    const quantity = cart[item.id] || 0;

    return `
      <article class="equipment-card">
        <div class="equipment-card-top">
          <div class="equipment-emoji">${item.icon}</div>
        </div>

        <p class="equipment-category">
          ${escapeHTML(item.category)}
        </p>

        <h3>${escapeHTML(item.name)}</h3>

        <p class="equipment-specs">
          ${escapeHTML(item.specs)}
        </p>

        <div class="price-row">
          <div>
            <span>Daily rental</span>
            <b>${formatMoney(item.price)}</b>
          </div>

          <div class="deposit-price">
            <span>Refundable deposit / unit</span>
            <b>${formatMoney(item.deposit)}</b>
          </div>
        </div>

        <div class="card-bottom">
          <span class="card-add-label">
            ${quantity > 0 ? "IN YOUR CART" : "ADD TO EVENT"}
          </span>

          <div class="quantity-control">
            <button
              type="button"
              data-action="decrease"
              data-id="${item.id}"
              aria-label="Decrease quantity"
            >−</button>

            <b>${quantity}</b>

            <button
              type="button"
              data-action="increase"
              data-id="${item.id}"
              aria-label="Increase quantity"
            >+</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  updateCalculator();
  updateBookingSummary();
}

$("categoryTabs").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");

  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category-tab").forEach(tab => {
    tab.classList.toggle("active", tab === button);
  });

  renderCatalog();
});

$("equipmentSearch").addEventListener("input", renderCatalog);

$("equipmentGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);

  if (button.dataset.action === "increase") {
    cart[id] = (cart[id] || 0) + 1;
  }

  if (button.dataset.action === "decrease") {
    cart[id] = Math.max(0, (cart[id] || 0) - 1);
  }

  saveCart();
  renderCatalog();
});

/* ==========================================
   DURATION SELECTOR
========================================== */

document.querySelectorAll('input[name="duration"]').forEach(input => {
  input.addEventListener("change", () => {
    document.querySelectorAll(".duration-card").forEach(card => {
      const radio = card.querySelector('input[type="radio"]');

      card.classList.toggle("selected", radio.checked);
    });

    updateCalculator();
    updateBookingSummary();
  });
});

/* ==========================================
   TECHNICIAN TOGGLE SYNC
========================================== */

$("technicianToggle").addEventListener("change", () => {
  $("bookingTechnician").checked =
    $("technicianToggle").checked;

  updateCalculator();
  updateBookingSummary();
});

$("bookingTechnician").addEventListener("change", () => {
  $("technicianToggle").checked =
    $("bookingTechnician").checked;

  updateCalculator();
  updateBookingSummary();
});

/* ==========================================
   LIVE CALCULATOR
========================================== */

function updateCalculator() {
  $("dailySubtotal").textContent =
    formatMoney(getDailyRental());

  $("packageSubtotal").textContent =
    formatMoney(getRentalAmount());

  $("festivalSavings").textContent =
    formatMoney(getFestivalSavings());

  $("technicianFee").textContent =
    formatMoney(getTechnicianAmount());

  $("securityDeposit").textContent =
    formatMoney(getSecurityDeposit());

  $("grandTotal").textContent =
    formatMoney(getGrandTotal());
}

function updateBookingSummary() {
  const count = getSelectedUnitCount();

  $("cartCount").textContent =
    count + (count === 1 ? " item" : " items");

  $("asideTotal").textContent =
    formatMoney(getGrandTotal());
}

/* ==========================================
   BOOKING FORM VALIDATION
========================================== */

$("eventDate").min = getTodayLocal();

function clearBookingErrors() {
  [
    "nameError",
    "contactError",
    "dateError",
    "venueError"
  ].forEach(id => {
    $(id).textContent = "";
  });

  $("bookingError").textContent = "";
}

$("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  clearBookingErrors();

  const name = $("organizerName").value.trim();
  const contact = $("organizerContact").value.trim();
  const date = $("eventDate").value;
  const venue = $("venueLocation").value.trim();

  let valid = true;

  if (name.length < 2) {
    $("nameError").textContent =
      "Please enter a valid name.";
    valid = false;
  }

  const cleanContact = contact.replace(/[\s-]/g, "");

  if (!/^\+?[0-9]{10,13}$/.test(cleanContact)) {
    $("contactError").textContent =
      "Please enter a valid contact number.";
    valid = false;
  }

  if (!date || date < getTodayLocal()) {
    $("dateError").textContent =
      "Choose today or a future event date.";
    valid = false;
  }

  if (venue.length < 3) {
    $("venueError").textContent =
      "Please enter your event venue.";
    valid = false;
  }

  if (getSelectedUnitCount() === 0) {
    $("bookingError").textContent =
      "Please add at least one equipment item to your cart.";
    valid = false;
  }

  if (!valid) return;

  const technician = $("bookingTechnician").checked;

  const booking = {
    id: "DWB-" + Date.now().toString().slice(-7),
    name,
    contact,
    date,
    venue,
    eventType: $("eventType").value,
    notes: $("eventNotes").value.trim(),
    technician,
    duration: getDuration(),
    items: getSelectedItems().map(item => ({
      ...item,
      quantity: cart[item.id]
    })),
    rental: getRentalAmount(),
    technicianFee: technician ? TECHNICIAN_FEE : 0,
    deposit: getSecurityDeposit()
  };

  booking.total =
    booking.rental +
    booking.technicianFee +
    booking.deposit;

  latestBooking = booking;

  saveBooking();

  $("returnBookingInfo").textContent =
    "Booking " + booking.id + " · " + booking.name;

  renderConfirmation();
  generateReturnChecklist();

  $("confirmationPanel").scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
});

/* ==========================================
   BOOKING CONFIRMATION
========================================== */

function renderConfirmation() {
  if (!latestBooking) return;

  const booking = latestBooking;

  $("confirmationPanel").classList.remove("hidden");

  $("confirmationPanel").innerHTML = `
    <h4>✓ Your demo booking has been created!</h4>

    <p>
      <b>Booking ID:</b> ${escapeHTML(booking.id)}<br>
      <b>Organizer:</b> ${escapeHTML(booking.name)}<br>
      <b>Contact:</b> ${escapeHTML(booking.contact)}<br>
      <b>Event date:</b> ${escapeHTML(booking.date)}<br>
      <b>Venue:</b> ${escapeHTML(booking.venue)}<br>
      <b>Event type:</b> ${escapeHTML(booking.eventType)}<br>
      <b>Equipment units:</b>
      ${booking.items.reduce((sum, item) => sum + item.quantity, 0)}<br>
      <b>Technician:</b> ${booking.technician ? "Yes" : "No"}<br>
      <b>Rental charges:</b> ${formatMoney(booking.rental)}<br>
      <b>Technician fee:</b> ${formatMoney(booking.technicianFee)}<br>
      <b>Refundable deposit:</b> ${formatMoney(booking.deposit)}<br>
      <b>Grand total:</b> ${formatMoney(booking.total)}
    </p>

    <p>
      <b>Note:</b> This is a frontend demo confirmation, not a real reservation.
    </p>
  `;
}

/* ==========================================
   RETURN CHECKLIST GENERATOR
========================================== */

function generateReturnChecklist() {
  const items = latestBooking
    ? latestBooking.items
    : getSelectedItems().map(item => ({
        ...item,
        quantity: cart[item.id]
      }));

  const container = $("checklistItems");

  inspection = {};

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-checklist">
        Add equipment to your cart or create a booking to generate a checklist.
      </div>
    `;

    updateInspectionProgress();
    return;
  }

  const units = [];

  items.forEach(item => {
    for (let unit = 1; unit <= item.quantity; unit++) {
      units.push({
        ...item,
        key: `${item.id}-${unit}`,
        unit
      });
    }
  });

  container.innerHTML = units.map(item => `
    <article class="checklist-item">
      <div class="checklist-item-head">
        <div>
          <h4>
            ${item.icon}
            ${escapeHTML(item.name)} — Unit ${item.unit}
          </h4>

          <p>
            ${escapeHTML(item.category)}
            · Deposit: ${formatMoney(item.deposit)}
          </p>
        </div>

        <span class="gold-tag">CHECK ITEM</span>
      </div>

      <div class="condition-options">
        <label>
          <input
            type="radio"
            name="condition-${item.key}"
            value="intact"
            data-inspection="${item.key}"
            checked
          >
          <span>Intact / Tested</span>
        </label>

        <label>
          <input
            type="radio"
            name="condition-${item.key}"
            value="minor"
            data-inspection="${item.key}"
          >
          <span>Minor Wear</span>
        </label>

        <label>
          <input
            type="radio"
            name="condition-${item.key}"
            value="damaged"
            data-inspection="${item.key}"
          >
          <span>Damaged / Missing</span>
        </label>
      </div>

      <input
        class="checklist-note"
        type="text"
        placeholder="Inspector remarks (optional)"
        data-note="${item.key}"
        aria-label="Inspector remarks"
      >
    </article>
  `).join("");

  units.forEach(item => {
    inspection[item.key] = {
      condition: "intact",
      note: ""
    };
  });

  updateInspectionProgress();
}

/* ==========================================
   CHECKLIST EVENT HANDLERS
========================================== */

$("generateChecklist").addEventListener("click", () => {
  generateReturnChecklist();
});

$("checklistItems").addEventListener("change", event => {
  const key = event.target.dataset.inspection;

  if (!key) return;

  inspection[key] = inspection[key] || {};

  inspection[key].condition = event.target.value;

  updateInspectionProgress();
});

$("checklistItems").addEventListener("input", event => {
  const key = event.target.dataset.note;

  if (!key) return;

  inspection[key] = inspection[key] || {};

  inspection[key].note = event.target.value;
});

/* ==========================================
   REFUND STATUS PREVIEW
========================================== */

function updateInspectionProgress() {
  const keys = Object.keys(inspection);
  const total = keys.length;

  const checked = keys.filter(key =>
    Boolean(inspection[key].condition)
  ).length;

  const damaged = keys.filter(key =>
    inspection[key].condition === "damaged"
  ).length;

  const minor = keys.filter(key =>
    inspection[key].condition === "minor"
  ).length;

  $("inspectionCount").textContent =
    `${checked} / ${total} checked`;

  $("inspectionProgress").style.width =
    total ? `${(checked / total) * 100}%` : "0%";

  const status = $("refundStatus");

  if (total === 0) {
    status.textContent = "Pending inspection";
    status.className = "refund-status";
  } else if (damaged > 0) {
    status.textContent = "Review required";
    status.className = "refund-status refund-review";
  } else if (minor > 0) {
    status.textContent = "Minor wear — review";
    status.className = "refund-status refund-review";
  } else {
    status.textContent = "Eligible for refund review";
    status.className = "refund-status refund-clear";
  }
}

/* ==========================================
   PRINT / EXPORT
========================================== */

$("printChecklist").addEventListener("click", () => {
  if (Object.keys(inspection).length === 0) {
    alert("Generate a return checklist first.");
    return;
  }

  window.print();
});

/* ==========================================
   RESTORE PREVIOUS DEMO DATA
========================================== */

function restorePreviousData() {
  loadCart();

  try {
    latestBooking = JSON.parse(
      localStorage.getItem("djWaleLatestBooking")
    );
  } catch {
    latestBooking = null;
  }

  $("eventDate").min = getTodayLocal();

  setAuthMode("login");

  renderCatalog();
  updateCalculator();
  updateBookingSummary();

  if (latestBooking) {
    $("returnBookingInfo").textContent =
      "Previous demo booking: " + latestBooking.id;
  }
}

restorePreviousData();
