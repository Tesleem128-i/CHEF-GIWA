/* ============================================================
   CHEF GIWA — main.js
   Cinematic intro · Cart · Checkout · Van animation · Particles
   ============================================================ */

"use strict";

/* ── state ─────────────────────────────────────────────────── */
const cart = {};   // { id: { id, name, price, qty } }

/* ══════════════════════════════════════════════════════════════
   1.  CINEMATIC INTRO
══════════════════════════════════════════════════════════════ */
(function runIntro() {
  document.body.classList.add("intro-active");

  const overlay  = document.getElementById("intro-overlay");
  const scenes   = document.querySelectorAll(".scene");
  const logo     = document.getElementById("intro-logo");
  const SCENE_MS = 700;   // ms each scene stays active

  let i = 0;

  function showScene(idx) {
    scenes.forEach(s => s.classList.remove("active"));
    if (idx < scenes.length) {
      scenes[idx].classList.add("active");
      setTimeout(() => showScene(idx + 1), SCENE_MS);
    } else {
      // All scenes done → show logo
      setTimeout(() => {
        logo.classList.add("show");
        setTimeout(exitIntro, 900);
      }, 200);
    }
  }

  function exitIntro() {
    overlay.classList.add("exit");
    overlay.addEventListener("animationend", () => {
      overlay.style.display = "none";
      document.body.classList.remove("intro-active");
      spawnParticles();
      animateStats();
    }, { once: true });
  }

  // Kick off after fonts likely loaded
  setTimeout(() => showScene(0), 300);
})();


/* ══════════════════════════════════════════════════════════════
   2.  NAVBAR SCROLL BEHAVIOUR
══════════════════════════════════════════════════════════════ */
(function initNav() {
  const nav = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 60);
  }, { passive: true });
})();

function toggleMobileNav() {
  document.getElementById("mobile-nav").classList.toggle("open");
}

function scrollToMenu() {
  document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
}


/* ══════════════════════════════════════════════════════════════
   3.  HERO PARTICLES
══════════════════════════════════════════════════════════════ */
function spawnParticles() {
  const container = document.getElementById("heroParticles");
  if (!container) return;
  for (let p = 0; p < 40; p++) {
    const dot = document.createElement("div");
    dot.className = "particle";
    dot.style.cssText = `
      left:${Math.random() * 100}%;
      top:${60 + Math.random() * 40}%;
      width:${2 + Math.random() * 3}px;
      height:${2 + Math.random() * 3}px;
      animation-duration:${6 + Math.random() * 10}s;
      animation-delay:${Math.random() * 8}s;
    `;
    container.appendChild(dot);
  }
}


/* ══════════════════════════════════════════════════════════════
   4.  ANIMATED STAT COUNTERS
══════════════════════════════════════════════════════════════ */
function animateStats() {
  document.querySelectorAll(".stat-num").forEach(el => {
    const target = +el.dataset.target;
    const dur    = 1800;
    const start  = performance.now();
    function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const val  = Math.round(ease * target);
      el.textContent = val >= 1e6
        ? (val / 1e6).toFixed(1) + "M"
        : val >= 1e3
        ? (val / 1e3).toFixed(0) + "K"
        : val;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}


/* ══════════════════════════════════════════════════════════════
   5.  MENU TABS
══════════════════════════════════════════════════════════════ */
function switchTab(category, btn) {
  // Deactivate all tabs + grids
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".menu-grid").forEach(g => g.classList.remove("active"));

  btn.classList.add("active");
  const id = "tab-" + category.replace(/ /g, "-").replace(/&/g, "and");
  const grid = document.getElementById(id);
  if (grid) {
    grid.classList.add("active");
    // Stagger-animate cards
    grid.querySelectorAll(".menu-card").forEach((card, i) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(24px)";
      setTimeout(() => {
        card.style.transition = "opacity 0.4s ease, transform 0.4s ease";
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
      }, i * 60);
    });
  }
}


/* ══════════════════════════════════════════════════════════════
   6.  CART
══════════════════════════════════════════════════════════════ */
function addToCart(id, name, price, triggerEl) {
  if (cart[id]) {
    cart[id].qty++;
  } else {
    cart[id] = { id, name, price, qty: 1 };
  }

  // Micro-burst on button
  if (triggerEl) {
    triggerEl.classList.add("added");
    setTimeout(() => triggerEl.classList.remove("added"), 600);
  }

  renderCart();
  updateFloatBtn();
  flashFloatCart();
}

function removeFromCart(id) {
  if (!cart[id]) return;
  cart[id].qty--;
  if (cart[id].qty <= 0) delete cart[id];
  renderCart();
  updateFloatBtn();
}

function renderCart() {
  const wrap   = document.getElementById("cartItems");
  const footer = document.getElementById("cartFooter");
  const items  = Object.values(cart);

  if (!items.length) {
    wrap.innerHTML = `
      <div class="cart-empty">
        <span>🍽️</span>
        <p>Your cart is empty.<br/>Add something delicious!</p>
      </div>`;
    footer.style.display = "none";
    return;
  }

  wrap.innerHTML = items.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">₦${(item.price * item.qty).toLocaleString()}</span>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="removeFromCart(${item.id})">−</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="addToCart(${item.id}, '${item.name}', ${item.price})">+</button>
      </div>
    </div>
  `).join("");

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("cartTotal").textContent = "₦" + total.toLocaleString();
  footer.style.display = "block";
}

function updateFloatBtn() {
  const count = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  document.getElementById("cartCount").textContent = count;
}

function flashFloatCart() {
  const btn = document.getElementById("floatCart");
  btn.classList.add("bump");
  setTimeout(() => btn.classList.remove("bump"), 400);
}

function toggleCart() {
  document.getElementById("cart-sidebar").classList.toggle("open");
  document.getElementById("cart-backdrop").classList.toggle("open");
}


/* ══════════════════════════════════════════════════════════════
   7.  CHECKOUT MODAL
══════════════════════════════════════════════════════════════ */
function openCheckout() {
  const items = Object.values(cart);
  if (!items.length) return;

  // Populate summary
  document.getElementById("checkoutItems").innerHTML = items.map(i => `
    <div class="summary-row">
      <span>${i.name} × ${i.qty}</span>
      <span>₦${(i.price * i.qty).toLocaleString()}</span>
    </div>
  `).join("");

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("checkoutTotal").textContent = "₦" + total.toLocaleString();

  toggleCart(); // close sidebar
  document.getElementById("checkout-modal").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCheckout() {
  document.getElementById("checkout-modal").classList.remove("open");
  document.body.style.overflow = "";
}

// Close on backdrop click
document.addEventListener("click", e => {
  if (e.target.id === "checkout-modal") closeCheckout();
});


/* ══════════════════════════════════════════════════════════════
   8.  PLACE ORDER  (Brevo email via backend)
══════════════════════════════════════════════════════════════ */
async function placeOrder() {
  const name    = document.getElementById("custName").value.trim();
  const phone   = document.getElementById("custPhone").value.trim();
  const email   = document.getElementById("custEmail").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const notes   = document.getElementById("custNotes").value.trim();

  if (!name || !phone || !address) {
    shakeForm();
    return;
  }

  const items = Object.values(cart).map(i => ({
    id: i.id, name: i.name, price: i.price, qty: i.qty
  }));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // UI loading state
  const btn      = document.getElementById("placeOrderBtn");
  const btnText  = document.getElementById("orderBtnText");
  const loader   = document.getElementById("btnLoader");
  btn.disabled   = true;
  btnText.style.display = "none";
  loader.style.display  = "block";

  try {
    const res  = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, address, notes, items, total })
    });
    const data = await res.json();

    if (data.success) {
      closeCheckout();
      // Clear cart
      Object.keys(cart).forEach(k => delete cart[k]);
      renderCart();
      updateFloatBtn();
      // Show van animation
      startVanAnimation(data.order_id, items);
    } else {
      alert("Something went wrong. Please try again.");
    }
  } catch (err) {
    console.error(err);
    alert("Network error. Please check connection and try again.");
  } finally {
    btn.disabled  = false;
    btnText.style.display = "block";
    loader.style.display  = "none";
  }
}

function shakeForm() {
  const box = document.querySelector(".checkout-box");
  box.classList.add("shake");
  setTimeout(() => box.classList.remove("shake"), 600);
}


/* ══════════════════════════════════════════════════════════════
   9.  VAN ANIMATION SEQUENCE
   Phase 1: doors swing open, food items fly in one by one
   Phase 2: doors slam shut
   Phase 3: van drives off screen to the right
   Phase 4: order-confirmed message, then fade out
══════════════════════════════════════════════════════════════ */
const FOOD_EMOJIS = ["🍲","🍗","🍚","🔥","🥘","🥩","🥤","🍛","🫕"];

function startVanAnimation(orderId, items) {
  const overlay    = document.getElementById("van-animation");
  const vanBody    = document.getElementById("vanBody");
  const vanText    = document.getElementById("vanText");
  const vanOrderId = document.getElementById("vanOrderId");

  overlay.style.display  = "flex";
  overlay.style.opacity  = "0";
  overlay.style.transition = "opacity 0.4s";
  requestAnimationFrame(() => { overlay.style.opacity = "1"; });

  vanBody.className = "van-body";
  vanText.style.opacity = "0";
  vanOrderId.textContent = "#" + orderId;

  // Remove old items container if any
  let itemsCont = vanBody.querySelector(".van-items-container");
  if (itemsCont) itemsCont.remove();

  // === PHASE 1: Open doors ===
  setTimeout(() => {
    vanBody.classList.add("doors-open");
  }, 500);

  // === PHASE 2: Drop food items in ===
  const emojis = items.slice(0, 4).map((_, i) => FOOD_EMOJIS[i % FOOD_EMOJIS.length]);
  itemsCont = document.createElement("div");
  itemsCont.className = "van-items-container";
  vanBody.appendChild(itemsCont);

  emojis.forEach((emoji, i) => {
    setTimeout(() => {
      const el = document.createElement("div");
      el.className = "loading-item";
      el.textContent = emoji;
      el.style.animationDelay = "0s";
      itemsCont.appendChild(el);
    }, 1000 + i * 300);
  });

  // === PHASE 3: Close doors ===
  const closedAt = 1000 + emojis.length * 300 + 400;
  setTimeout(() => {
    vanBody.classList.remove("doors-open");
  }, closedAt);

  // === PHASE 4: Drive away ===
  setTimeout(() => {
    vanBody.classList.add("driving");
    vanBody.style.transition = "transform 1.2s cubic-bezier(0.4,0,0.6,1)";
    vanBody.style.transform  = "translateX(120vw)";
  }, closedAt + 600);

  // === PHASE 5: Show confirmation ===
  setTimeout(() => {
    vanText.style.transition = "opacity 0.5s";
    vanText.style.opacity    = "1";
  }, closedAt + 1600);

  // === PHASE 6: Fade overlay out ===
  setTimeout(() => {
    overlay.style.opacity = "0";
    setTimeout(() => {
      overlay.style.display = "none";
      vanBody.style.transform = "";
      vanBody.style.transition = "";
    }, 600);
  }, closedAt + 3800);
}


/* ══════════════════════════════════════════════════════════════
   10.  FAQ ACCORDION
══════════════════════════════════════════════════════════════ */
function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const isOpen = answer.classList.contains("open");

  // Close all
  document.querySelectorAll(".faq-a").forEach(a => a.classList.remove("open"));
  document.querySelectorAll(".faq-q").forEach(q => q.classList.remove("active"));

  if (!isOpen) {
    answer.classList.add("open");
    btn.classList.add("active");
  }
}


/* ══════════════════════════════════════════════════════════════
   11.  CONTACT QUICK MESSAGE
══════════════════════════════════════════════════════════════ */
async function sendMessage() {
  const name  = document.getElementById("msgName").value.trim();
  const phone = document.getElementById("msgPhone").value.trim();
  const text  = document.getElementById("msgText").value.trim();
  const status = document.getElementById("msgStatus");

  if (!name || !phone || !text) {
    status.className = "error";
    status.textContent = "Please fill in all fields.";
    return;
  }

  try {
    const res  = await fetch("/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, text })
    });
    const data = await res.json();

    if (data.success) {
      status.className = "success";
      status.textContent = "Message sent! Chef Giwa will get back to you shortly. 🍲";
      document.getElementById("msgName").value  = "";
      document.getElementById("msgPhone").value = "";
      document.getElementById("msgText").value  = "";
    } else {
      throw new Error("failed");
    }
  } catch {
    status.className = "error";
    status.textContent = "Couldn't send right now. DM us on TikTok @chefgiwa1 instead.";
  }
}


/* ══════════════════════════════════════════════════════════════
   12.  SCROLL-REVEAL (IntersectionObserver)
══════════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".fade-up").forEach(el => io.observe(el));
})();


/* ══════════════════════════════════════════════════════════════
   13.  CURSOR GLOW (desktop only)
══════════════════════════════════════════════════════════════ */
(function initCursorGlow() {
  if (window.matchMedia("(pointer: coarse)").matches) return; // skip touch

  const glow = document.createElement("div");
  glow.id = "cursor-glow";
  glow.style.cssText = `
    position:fixed;pointer-events:none;z-index:9998;
    width:320px;height:320px;border-radius:50%;
    background:radial-gradient(circle,rgba(232,160,69,0.07) 0%,transparent 70%);
    transform:translate(-50%,-50%);
    transition:opacity 0.3s;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0, cx = 0, cy = 0;
  window.addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  function lerp(a, b, t) { return a + (b - a) * t; }
  (function loop() {
    cx = lerp(cx, mx, 0.1);
    cy = lerp(cy, my, 0.1);
    glow.style.left = cx + "px";
    glow.style.top  = cy + "px";
    requestAnimationFrame(loop);
  })();
})();


/* ══════════════════════════════════════════════════════════════
   14.  CART SIDEBAR + FLOAT-CART STYLES injected dynamically
   (keeps style.css as the source of truth for layout,
    this just adds runtime-only tweaks)
══════════════════════════════════════════════════════════════ */
(function injectRuntimeStyles() {
  const style = document.createElement("style");
  style.textContent = `
    /* Cart item rows */
    .cart-item {
      padding: 14px 0;
      border-bottom: 1px solid var(--border);
    }
    .cart-item-info {
      display:flex; justify-content:space-between; margin-bottom:8px;
    }
    .cart-item-name  { font-size:14px; font-weight:500; }
    .cart-item-price { color:var(--gold); font-weight:600; }
    .cart-item-qty   { display:flex; align-items:center; gap:12px; }
    .qty-btn {
      width:28px; height:28px; border-radius:6px;
      background:var(--bg3); border:1px solid var(--border);
      color:#fff; font-size:16px; cursor:pointer;
      display:flex; align-items:center; justify-content:center;
      transition:var(--transition);
    }
    .qty-btn:hover { background:var(--gold); color:#000; border-color:var(--gold); }

    /* Order summary (checkout) */
    .summary-row {
      display:flex; justify-content:space-between;
      font-size:14px; padding:6px 0;
      border-bottom:1px solid var(--border);
      color:var(--text-muted);
    }

    /* Float cart bump */
    .float-cart.bump { animation:cartBump 0.4s cubic-bezier(0.34,1.56,0.64,1); }
    @keyframes cartBump { 50%{transform:scale(1.3);} }

    /* Add-btn flash */
    .add-btn.added, .quick-add.added { background:var(--gold)!important; color:#000!important; }

    /* Checkout shake */
    .checkout-box.shake { animation:shake 0.5s ease; }
    @keyframes shake {
      0%,100%{transform:translateX(0);}
      20%{transform:translateX(-8px);}
      40%{transform:translateX(8px);}
      60%{transform:translateX(-6px);}
      80%{transform:translateX(6px);}
    }

    /* Btn loader spinner */
    .btn-loader {
      width:22px; height:22px;
      border:3px solid rgba(0,0,0,0.2);
      border-top-color:#000;
      border-radius:50%;
      animation:spin 0.7s linear infinite;
      margin:0 auto;
    }
    @keyframes spin { to{transform:rotate(360deg);} }

    /* Van overlay */
    #van-animation {
      display:none;
      position:fixed; inset:0; z-index:8000;
      background:rgba(0,0,0,0.92);
      align-items:center; justify-content:center;
      flex-direction:column; gap:48px;
    }
  `;
  document.head.appendChild(style);
})();