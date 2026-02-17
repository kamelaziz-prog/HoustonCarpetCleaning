// ═══════════════════════════════════════════════
// HOUSTON CARPET CLEANING — APP.JS
// Full booking web application
// ═══════════════════════════════════════════════

// ─── DATA ─────────────────────────────────────

const SERVICES = [
  {
    id: 'deep-clean',
    name: 'Deep Extraction Clean',
    desc: 'Our flagship service. Truck-mounted hot-water extraction removes deep-set dirt, allergens, and residues for a like-new finish.',
    price: 159,
    unit: 'per room',
    icon: '◈'
  },
  {
    id: 'steam',
    name: 'Steam Sanitization',
    desc: 'High-temperature steam kills 99.9% of bacteria and dust mites — no chemicals required. Perfect for allergy sufferers.',
    price: 139,
    unit: 'per room',
    icon: '◉'
  },
  {
    id: 'stain',
    name: 'Stain & Spot Treatment',
    desc: 'Precision removal of wine, coffee, ink, pet, and food stains using enzyme-based solutions.',
    price: 99,
    unit: 'per area',
    icon: '◍'
  },
  {
    id: 'pet-odor',
    name: 'Pet Odor Elimination',
    desc: 'Sub-surface enzyme treatment neutralizes urine, dander, and organic odors at the pad level.',
    price: 129,
    unit: 'per room',
    icon: '◎'
  },
  {
    id: 'upholstery',
    name: 'Upholstery & Furniture',
    desc: 'Professional fabric cleaning for sofas, sectionals, chairs, and ottomans. Safe for all materials.',
    price: 109,
    unit: 'per piece',
    icon: '▣'
  },
  {
    id: 'tile',
    name: 'Tile & Grout Restoration',
    desc: 'High-pressure cleaning and sealing restores tile floors and grout lines to showroom condition.',
    price: 179,
    unit: 'per area',
    icon: '⬡'
  }
];

const ADDONS = [
  { id: 'protector', name: 'Carpet Protector', desc: 'Scotchgard™ fiber shield coating', price: 49 },
  { id: 'deodorize', name: 'Whole-Room Deodorizer', desc: 'Long-lasting fresh scent treatment', price: 35 },
  { id: 'speed-dry', name: 'Speed Dry Service', desc: 'High-velocity fans for 2hr dry time', price: 29 },
  { id: 'sanitize', name: 'Antimicrobial Spray', desc: 'Hospital-grade disinfectant layer', price: 59 },
  { id: 'baseboards', name: 'Baseboard Cleaning', desc: 'Hand-wiped baseboards in every room', price: 39 },
  { id: 'furniture', name: 'Furniture Moving', desc: 'We move & carefully replace furniture', price: 45 }
];

const TIMES = [
  '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM',
  '4:00 PM', '5:00 PM'
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];


// ─── STATE ────────────────────────────────────

let pickedServices = new Set();
let pickedAddons = new Set();
let pickedDate = null;
let pickedTime = null;
let calMonth = new Date().getMonth();
let calYear = new Date().getFullYear();
let bookings = []; // in-memory store


// ═══════════════════════════════════════════════
// RENDERING
// ═══════════════════════════════════════════════

function renderServices() {
  const el = document.getElementById('servicesGrid');
  el.innerHTML = SERVICES.map(s => {
    const on = pickedServices.has(s.id);
    return `
      <div class="svc-card ${on ? 'active' : ''} reveal" onclick="toggleSvc('${s.id}')">
        <div class="svc-top">
          <div class="svc-icon">${s.icon}</div>
          <div class="svc-check">${on ? '✓' : ''}</div>
        </div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <div class="svc-price">$${s.price}<small> ${s.unit}</small></div>
      </div>`;
  }).join('');
  observeReveals();
}

function renderAddons() {
  const el = document.getElementById('addonsGrid');
  el.innerHTML = ADDONS.map(a => {
    const on = pickedAddons.has(a.id);
    return `
      <div class="addon-card ${on ? 'active' : ''} reveal" onclick="toggleAddon('${a.id}')">
        <div class="addon-tick">${on ? '✓' : ''}</div>
        <div class="addon-body">
          <h3>${a.name}</h3>
          <p>${a.desc}</p>
          <span class="addon-price">+$${a.price}</span>
        </div>
      </div>`;
  }).join('');
  observeReveals();
}

function renderCalendar() {
  // Month / Year title
  document.getElementById('calMonthYear').textContent = `${MONTHS[calMonth]} ${calYear}`;

  // Weekday headers
  const wdEl = document.getElementById('calWeekdays');
  wdEl.innerHTML = WEEKDAYS.map(d => `<span>${d}</span>`).join('');

  // Days grid
  const gridEl = document.getElementById('calGrid');
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  let html = '';

  // Empty leading cells
  for (let i = 0; i < firstDay; i++) {
    html += '<button class="cal-day empty"></button>';
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(calYear, calMonth, d);
    const isPast = date < todayDate;
    const isSunday = date.getDay() === 0;
    const isToday = date.getTime() === todayDate.getTime();
    const isPicked = pickedDate &&
      d === pickedDate.getDate() &&
      calMonth === pickedDate.getMonth() &&
      calYear === pickedDate.getFullYear();

    let cls = 'cal-day';
    if (isPast || isSunday) cls += ' off';
    if (isToday) cls += ' today';
    if (isPicked) cls += ' picked';
    if (!isPast && !isSunday) {
      html += `<button class="${cls}" onclick="pickDate(${d})">${d}</button>`;
    } else {
      html += `<button class="${cls}" disabled>${d}</button>`;
    }
  }

  gridEl.innerHTML = html;
}

function renderTimes() {
  const el = document.getElementById('timesGrid');
  el.innerHTML = TIMES.map(t => {
    const on = pickedTime === t;
    return `<button class="time-btn ${on ? 'picked' : ''}" onclick="pickTime('${t}')">${t}</button>`;
  }).join('');
}

function renderSummary() {
  const el = document.getElementById('summaryBody');
  const svcs = SERVICES.filter(s => pickedServices.has(s.id));
  const adds = ADDONS.filter(a => pickedAddons.has(a.id));

  if (svcs.length === 0) {
    el.innerHTML = '<p class="summary-empty">Select a service to begin</p>';
    return;
  }

  const svcTotal = svcs.reduce((s, v) => s + v.price, 0);
  const addTotal = adds.reduce((s, a) => s + a.price, 0);
  const total = svcTotal + addTotal;

  let html = '<div class="sum-group-label">Services</div>';
  svcs.forEach(s => {
    html += `<div class="sum-row"><span class="lbl">${s.name}</span><span class="val">$${s.price}</span></div>`;
  });

  if (adds.length) {
    html += '<div class="sum-group-label">Add-ons</div>';
    adds.forEach(a => {
      html += `<div class="sum-row"><span class="lbl">${a.name}</span><span class="val">+$${a.price}</span></div>`;
    });
  }

  if (pickedDate) {
    const ds = pickedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    html += `<div class="sum-group-label">Appointment</div>`;
    html += `<div class="sum-row"><span class="lbl">Date</span><span class="val">${ds}</span></div>`;
  }
  if (pickedTime) {
    html += `<div class="sum-row"><span class="lbl">Time</span><span class="val">${pickedTime}</span></div>`;
  }

  const canBook = pickedDate && pickedTime;

  html += `
    <div class="sum-divider"></div>
    <div class="sum-total">
      <span class="lbl">Total</span>
      <span class="val">$${total}</span>
    </div>
    <button class="btn btn-amber sum-confirm-btn" onclick="confirmBooking()" ${canBook ? '' : 'disabled'}>
      Confirm Booking
    </button>
  `;

  el.innerHTML = html;
}


// ═══════════════════════════════════════════════
// INTERACTIONS
// ═══════════════════════════════════════════════

function toggleSvc(id) {
  pickedServices.has(id) ? pickedServices.delete(id) : pickedServices.add(id);
  renderServices();
  renderSummary();
}

function toggleAddon(id) {
  pickedAddons.has(id) ? pickedAddons.delete(id) : pickedAddons.add(id);
  renderAddons();
  renderSummary();
}

function pickDate(day) {
  pickedDate = new Date(calYear, calMonth, day);
  renderCalendar();
  renderSummary();
}

function pickTime(t) {
  pickedTime = t;
  renderTimes();
  renderSummary();
}

function prevMonth() {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
}

function nextMonth() {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}


// ═══════════════════════════════════════════════
// BOOKING CONFIRMATION
// ═══════════════════════════════════════════════

function confirmBooking() {
  // Validate
  if (pickedServices.size === 0) return toast('Please select at least one service.', 'err');
  if (!pickedDate) return toast('Please pick a date.', 'err');
  if (!pickedTime) return toast('Please pick a time.', 'err');

  const fname = document.getElementById('fname').value.trim();
  const lname = document.getElementById('lname').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const email = document.getElementById('email').value.trim();
  const address = document.getElementById('address').value.trim();
  const notes = document.getElementById('notes').value.trim();

  if (!fname || !lname) return toast('Please enter your name.', 'err');
  if (!phone) return toast('Please enter your phone number.', 'err');
  if (!email) return toast('Please enter your email.', 'err');
  if (!address) return toast('Please enter your address.', 'err');

  const svcs = SERVICES.filter(s => pickedServices.has(s.id));
  const adds = ADDONS.filter(a => pickedAddons.has(a.id));
  const total = svcs.reduce((s, v) => s + v.price, 0) + adds.reduce((s, a) => s + a.price, 0);

  const dateStr = pickedDate.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  // Save to in-memory store
  const booking = {
    id: Date.now(),
    customer: { firstName: fname, lastName: lname, phone, email, address },
    services: svcs.map(s => s.name),
    addons: adds.map(a => a.name),
    date: dateStr,
    time: pickedTime,
    total,
    notes,
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);

  // Also persist to localStorage
  try {
    localStorage.setItem('hcc_bookings', JSON.stringify(bookings));
  } catch (e) { /* silent */ }

  console.log('📋 Booking saved:', booking);
  console.table(bookings);

  // Show modal
  document.getElementById('modalMsg').textContent =
    `Thank you, ${fname}! Your appointment has been scheduled. We'll send a confirmation to ${email} shortly.`;

  document.getElementById('modalDetails').innerHTML = `
    <div class="md-row"><span class="md-lbl">Services</span><span class="md-val">${svcs.map(s => s.name).join(', ')}</span></div>
    ${adds.length ? `<div class="md-row"><span class="md-lbl">Add-ons</span><span class="md-val">${adds.map(a => a.name).join(', ')}</span></div>` : ''}
    <div class="md-row"><span class="md-lbl">Date</span><span class="md-val">${dateStr}</span></div>
    <div class="md-row"><span class="md-lbl">Time</span><span class="md-val">${pickedTime}</span></div>
    <div class="md-row"><span class="md-lbl">Address</span><span class="md-val">${address}</span></div>
    <div class="md-row" style="border-top:1px solid var(--border); margin-top:0.5rem; padding-top:0.5rem;">
      <span class="md-lbl" style="font-weight:600;">Total</span>
      <span class="md-val" style="color:var(--amber-dark); font-size:1.1rem;">$${total}</span>
    </div>
  `;

  document.getElementById('modalBackdrop').classList.add('show');

  // Reset state
  pickedServices.clear();
  pickedAddons.clear();
  pickedDate = null;
  pickedTime = null;
  document.getElementById('fname').value = '';
  document.getElementById('lname').value = '';
  document.getElementById('phone').value = '';
  document.getElementById('email').value = '';
  document.getElementById('address').value = '';
  document.getElementById('notes').value = '';

  renderServices();
  renderAddons();
  renderCalendar();
  renderTimes();
  renderSummary();
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('show');
}


// ═══════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════

function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type}`;
  requestAnimationFrame(() => el.classList.add('visible'));
  setTimeout(() => el.classList.remove('visible'), 3200);
}

function toggleNav() {
  document.getElementById('navMenu').classList.toggle('open');
}


// ═══════════════════════════════════════════════
// SCROLL EFFECTS
// ═══════════════════════════════════════════════

function onScroll() {
  const header = document.getElementById('header');
  header.classList.toggle('scrolled', window.scrollY > 60);
}

// Intersection Observer for reveal animations
function observeReveals() {
  const els = document.querySelectorAll('.reveal:not(.in)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in'), i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => observer.observe(el));
}


// ═══════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════

function init() {
  // Load any persisted bookings
  try {
    const saved = localStorage.getItem('hcc_bookings');
    if (saved) bookings = JSON.parse(saved);
  } catch (e) { /* silent */ }

  renderServices();
  renderAddons();
  renderCalendar();
  renderTimes();
  renderSummary();

  window.addEventListener('scroll', onScroll);
  onScroll();
  observeReveals();

  // Close mobile nav on link click
  document.querySelectorAll('.nav-link').forEach(a => {
    a.addEventListener('click', () => {
      document.getElementById('navMenu').classList.remove('open');
    });
  });

  // Close modal on backdrop click
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

  console.log('✦ Houston Carpet Cleaning — App ready');
}

init();
