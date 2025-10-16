(function () {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Nav toggle
  const navToggle = $(".nav-toggle");
  const menu = $("#primary-menu");
  navToggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Year
  $("#year").textContent = String(new Date().getFullYear());

  // Mock data
  const dietPlans = [
    { id: "dl-veg-1", title: "Vegetarian Cut", goal: "weight-loss", pref: "vegetarian", kcal: 1700, days: 30, meals: ["Oats + Berries", "Tofu Salad", "Dal + Quinoa", "Greek Yogurt"] },
    { id: "dl-veg-2", title: "Muscle Veg", goal: "muscle-gain", pref: "vegetarian", kcal: 2600, days: 30, meals: ["Paneer Wrap", "Lentil Bowl", "Brown Rice + Beans", "Protein Shake"] },
    { id: "dl-vegan-1", title: "Lean Vegan", goal: "weight-loss", pref: "vegan", kcal: 1800, days: 30, meals: ["Chia Pudding", "Tofu Stir-fry", "Quinoa Bowl", "Hummus + Veggies"] },
    { id: "dl-keto-1", title: "Keto Shred", goal: "weight-loss", pref: "keto", kcal: 1600, days: 21, meals: ["Eggs + Avocado", "Chicken Salad", "Zoodles + Pesto", "Nuts"] },
    { id: "dl-maint-1", title: "Balanced Daily", goal: "maintenance", pref: "all", kcal: 2200, days: 30, meals: ["Omelette", "Turkey Sandwich", "Salmon + Rice", "Fruit"] },
  ];

  const gymSlotsTemplate = () => {
    const hours = [6, 7, 8, 9, 17, 18, 19, 20];
    return hours.map(h => ({
      id: `slot-${h}`,
      time: `${String(h).padStart(2, "0")}:00`,
      capacity: 8,
    }));
  };

  const subscriptionPlans = [
    { id: "plan-monthly", name: "Monthly", price: 19.99, features: ["Gym access", "Diet library", "Class bookings"] },
    { id: "plan-quarterly", name: "Quarterly", price: 49.99, features: ["All monthly features", "5% shop discount"] },
    { id: "plan-annual", name: "Annual", price: 179.99, features: ["All quarterly features", "12% shop discount", "Priority support"] },
  ];

  const products = [
    { id: "p-shirt", name: "Performance Tee", price: 24.99, image: "", sizes: ["S","M","L","XL"] },
    { id: "p-hoodie", name: "Training Hoodie", price: 49.99, image: "", sizes: ["S","M","L","XL"] },
    { id: "p-bottle", name: "Hydro Bottle", price: 14.99, image: "", sizes: [] },
    { id: "p-shorts", name: "Flex Shorts", price: 29.99, image: "", sizes: ["S","M","L","XL"] },
    { id: "p-hat", name: "Athletic Cap", price: 19.99, image: "", sizes: [] },
    { id: "p-bands", name: "Resistance Bands", price: 15.99, image: "", sizes: [] },
  ];

  // Persistence
  const storage = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } },
  };

  // Diet Plans
  const dietListEl = $("#diet-list");
  const goalSel = $("#diet-goal");
  const prefSel = $("#diet-pref");
  function renderDiets() {
    const goal = goalSel.value;
    const pref = prefSel.value;
    const filtered = dietPlans.filter(p => (goal === "all" || p.goal === goal) && (pref === "all" || p.pref === pref));
    dietListEl.innerHTML = filtered.map(plan => `
      <article class="card" role="article">
        <div class="content">
          <h3>${plan.title}</h3>
          <p>${plan.kcal} kcal/day • ${plan.days} days</p>
          <p>Meals: ${plan.meals.join(", ")}</p>
          <button data-action="save-diet" data-id="${plan.id}">Save Plan</button>
        </div>
      </article>
    `).join("");
  }
  goalSel.addEventListener("change", renderDiets);
  prefSel.addEventListener("change", renderDiets);

  // Booking
  const slotListEl = $("#slot-list");
  const reservationsEl = $("#reservations");
  const findBtn = $("#find-slots");
  const dateInput = $("#booking-date");
  const locationSel = $("#booking-location");

  const keyReservations = "fitlife.reservations";
  const keySlotsBase = "fitlife.slots"; // per date+location

  function keyForSlots(date, location) { return `${keySlotsBase}.${date}.${location}`; }

  function loadSlots(date, location) {
    const key = keyForSlots(date, location);
    let slots = storage.get(key, null);
    if (!slots) {
      slots = gymSlotsTemplate().map(s => ({ ...s, booked: 0 }));
      storage.set(key, slots);
    }
    return slots;
  }

  function renderSlots() {
    const date = dateInput.value || new Date().toISOString().slice(0,10);
    const location = locationSel.value;
    const slots = loadSlots(date, location);
    slotListEl.innerHTML = slots.map(slot => {
      const available = Math.max(0, slot.capacity - slot.booked);
      const disabled = available === 0 ? "disabled" : "";
      return `
        <article class="card">
          <div class="content">
            <h3>${slot.time}</h3>
            <p>${available} spots left</p>
            <button data-action="book" data-id="${slot.id}" ${disabled}>Book</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderReservations() {
    const reservations = storage.get(keyReservations, []);
    reservationsEl.innerHTML = reservations.map((r, i) => `
      <li>
        <span>${r.date} • ${r.location} • ${r.time}</span>
        <button class="remove" data-action="cancel-res" data-index="${i}">Cancel</button>
      </li>
    `).join("");
  }

  findBtn.addEventListener("click", () => {
    renderSlots();
  });

  // Subscriptions
  const plansEl = $("#plans");
  const currentPlanEl = $("#current-plan");
  const keySub = "fitlife.subscription";

  function renderPlans() {
    plansEl.innerHTML = subscriptionPlans.map(plan => `
      <article class="card">
        <div class="content">
          <h3>${plan.name}</h3>
          <p class="price">$${plan.price.toFixed(2)}</p>
          <p>${plan.features.join(" • ")}</p>
          <button data-action="choose-plan" data-id="${plan.id}">Choose</button>
        </div>
      </article>
    `).join("");
  }

  function renderCurrentPlan() {
    const sub = storage.get(keySub, null);
    currentPlanEl.innerHTML = sub ? `
      <strong>Current:</strong> ${sub.name} — $${sub.price.toFixed(2)} / cycle
      <button class="remove" data-action="cancel-sub">Cancel</button>
    ` : "No active subscription";
  }

  // Shop
  const productsEl = $("#products");
  const cartItemsEl = $("#cart-items");
  const cartTotalEl = $("#cart-total");
  const checkoutBtn = $("#checkout");
  const checkoutStatusEl = $("#checkout-status");
  const cartCountEl = $(".cart-count");
  const keyCart = "fitlife.cart";

  function formatCurrency(n) { return `$${n.toFixed(2)}`; }

  function renderProducts() {
    productsEl.innerHTML = products.map(prod => `
      <article class="card">
        <div class="content">
          <h3>${prod.name}</h3>
          <p class="price">${formatCurrency(prod.price)}</p>
          ${prod.sizes.length ? `<label>Size <select data-product-id="${prod.id}" data-role="size">${prod.sizes.map(s => `<option>${s}</option>`).join("")}</select></label>` : ""}
          <button data-action="add-to-cart" data-id="${prod.id}">Add to Cart</button>
        </div>
      </article>
    `).join("");
  }

  function getCart() { return storage.get(keyCart, []); }
  function setCart(items) { storage.set(keyCart, items); updateCartCount(items); }
  function updateCartCount(items = getCart()) { cartCountEl.textContent = String(items.reduce((a, it) => a + it.quantity, 0)); }

  function renderCart() {
    const items = getCart();
    const lines = items.map((it, i) => `
      <div class="card" style="grid-column: span 12;">
        <div class="content">
          <h3>${it.name}${it.size ? ` — ${it.size}` : ""}</h3>
          <p>${formatCurrency(it.price)} × ${it.quantity}</p>
          <div>
            <button data-action="decr" data-index="${i}">-</button>
            <button data-action="incr" data-index="${i}">+</button>
            <button class="remove" data-action="remove" data-index="${i}">Remove</button>
          </div>
        </div>
      </div>
    `).join("");
    cartItemsEl.innerHTML = lines || "<p>Your cart is empty.</p>";

    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    cartTotalEl.textContent = formatCurrency(total);
  }

  // Delegated events
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.getAttribute("data-action");

    // Save diet
    if (action === "save-diet") {
      const id = target.getAttribute("data-id");
      const plan = dietPlans.find(p => p.id === id);
      if (plan) {
        const saved = storage.get("fitlife.savedDiets", []);
        if (!saved.some(p => p.id === plan.id)) {
          saved.push(plan);
          storage.set("fitlife.savedDiets", saved);
          target.textContent = "Saved";
          target.disabled = true;
        }
      }
      return;
    }

    // Book slot
    if (action === "book") {
      const id = target.getAttribute("data-id");
      const date = dateInput.value || new Date().toISOString().slice(0,10);
      const location = locationSel.value;
      const slots = loadSlots(date, location);
      const slot = slots.find(s => s.id === id);
      if (!slot) return;
      if (slot.booked >= slot.capacity) return;
      slot.booked += 1;
      storage.set(keyForSlots(date, location), slots);

      const reservations = storage.get(keyReservations, []);
      reservations.push({ date, location, time: slot.time });
      storage.set(keyReservations, reservations);

      renderSlots();
      renderReservations();
      return;
    }

    // Cancel reservation
    if (action === "cancel-res") {
      const idx = Number(target.getAttribute("data-index"));
      const reservations = storage.get(keyReservations, []);
      const res = reservations[idx];
      if (!res) return;
      reservations.splice(idx, 1);
      storage.set(keyReservations, reservations);

      // decrement corresponding slot
      const slots = loadSlots(res.date, res.location);
      const slot = slots.find(s => s.time === res.time);
      if (slot && slot.booked > 0) slot.booked -= 1;
      storage.set(keyForSlots(res.date, res.location), slots);

      renderSlots();
      renderReservations();
      return;
    }

    // Choose subscription
    if (action === "choose-plan") {
      const id = target.getAttribute("data-id");
      const plan = subscriptionPlans.find(p => p.id === id);
      if (plan) {
        storage.set(keySub, plan);
        renderCurrentPlan();
      }
      return;
    }

    if (action === "cancel-sub") {
      storage.set(keySub, null);
      renderCurrentPlan();
      return;
    }

    // Cart actions
    if (action === "add-to-cart") {
      const id = target.getAttribute("data-id");
      const product = products.find(p => p.id === id);
      if (!product) return;
      const sizeSel = $(`select[data-product-id="${id}"][data-role="size"]`);
      const size = sizeSel ? sizeSel.value : null;
      const items = getCart();
      const existing = items.find(it => it.id === id && it.size === size);
      if (existing) existing.quantity += 1; else items.push({ id, name: product.name, price: product.price, size, quantity: 1 });
      setCart(items);
      renderCart();
      return;
    }
    if (action === "incr" || action === "decr") {
      const idx = Number(target.getAttribute("data-index"));
      const items = getCart();
      const it = items[idx];
      if (!it) return;
      if (action === "incr") it.quantity += 1; else it.quantity = Math.max(0, it.quantity - 1);
      const filtered = items.filter(x => x.quantity > 0);
      setCart(filtered);
      renderCart();
      return;
    }
    if (action === "remove") {
      const idx = Number(target.getAttribute("data-index"));
      const items = getCart();
      items.splice(idx, 1);
      setCart(items);
      renderCart();
      return;
    }
  });

  // Checkout
  checkoutBtn.addEventListener("click", () => {
    const items = getCart();
    if (!items.length) { checkoutStatusEl.textContent = "Cart is empty."; return; }
    checkoutBtn.disabled = true;
    checkoutStatusEl.textContent = "Processing payment...";
    setTimeout(() => {
      storage.set(keyCart, []);
      updateCartCount();
      renderCart();
      checkoutStatusEl.textContent = "Payment successful! Order confirmed.";
      checkoutBtn.disabled = false;
    }, 900);
  });

  // Initial renders
  if (!dateInput.value) dateInput.valueAsDate = new Date();
  renderDiets();
  renderSlots();
  renderReservations();
  renderPlans();
  renderCurrentPlan();
  renderProducts();
  renderCart();
  updateCartCount();
})();
