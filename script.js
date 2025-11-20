/* ------------- Data (menu items) ------------- */
const MENU = [
  { id: 1, name: "Veggie Muffin", price: 10, img: "https://i.imgur.com/s0E2WkZ.jpeg", desc: "Fresh vegetable muffin with herbs and mixed seeds." },
  { id: 2, name: "Salads", price: 12, img: "https://i.imgur.com/ENqVfIm.jpeg", desc: "Seasonal salads with homemade dressing." },
  { id: 3, name: "Burger", price: 15, img: "https://i.imgur.com/o9k4iFc.jpeg", desc: "Juicy beef patty with special sauce and fries." },
  { id: 4, name: "Delmonico Steak", price: 18, img: "https://i.imgur.com/3r0g1rU.jpeg", desc: "Premium steak served with herbs and sides." },
  { id: 5, name: "Egg Masala", price: 9, img: "https://i.imgur.com/7q2v6Qp.jpeg", desc: "Spiced egg curry served with rice or bread." },
  { id: 6, name: "Peach Melba", price: 15, img: "https://i.imgur.com/xO3k3YB.jpeg", desc: "Classic peach dessert with ice cream and sauce." }
];

/* ------------- Cart state ------------- */
let cart = []; // {id, qty}
const CART_KEY = "food_cart_v1";

/* ------------- DOM elems ------------- */
const addButtons = () => document.querySelectorAll(".add-cart");
const viewDetailButtons = () => document.querySelectorAll(".view-detail");
const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart");
const cartPanel = document.getElementById("cart-panel");
const cartContent = document.getElementById("cart-content");
const cartTotalEl = document.getElementById("cart-total");
const navCartCount = document.getElementById("nav-cart-count");
const checkoutBtn = document.getElementById("checkout-btn");
const clearCartBtn = document.getElementById("clear-cart");

/* ------------- Utils ------------- */
function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function loadCart(){
  const raw = localStorage.getItem(CART_KEY);
  if(raw) cart = JSON.parse(raw);
  else cart = [];
}
function findMenuItem(id){ return MENU.find(m => m.id === Number(id)); }
function formatPrice(n){ return `${n}$`; }

/* ------------- Cart ops ------------- */
function addToCart(id, qty = 1){
  const idx = cart.findIndex(c => c.id === Number(id));
  if(idx >= 0) cart[idx].qty += qty;
  else cart.push({ id: Number(id), qty });
  saveCart();
  renderCart();
  toast(`${findMenuItem(id).name} đã được thêm vào giỏ hàng`);
}
function removeFromCart(id){
  cart = cart.filter(c => c.id !== Number(id));
  saveCart();
  renderCart();
}
function changeQty(id, newQty){
  const idx = cart.findIndex(c => c.id === Number(id));
  if(idx >= 0){
    cart[idx].qty = Number(newQty);
    if(cart[idx].qty <= 0) cart.splice(idx,1);
    saveCart();
    renderCart();
  }
}
function clearCart(){
  cart = [];
  saveCart();
  renderCart();
}

/* ------------- Render cart panel ------------- */
function renderCart(){
  // update nav count
  const totalCount = cart.reduce((s,c) => s + c.qty, 0);
  navCartCount.textContent = totalCount;
  // render items
  cartContent.innerHTML = "";
  if(cart.length === 0){
    cartContent.innerHTML = `<div class="text-center text-muted py-4">Giỏ hàng trống</div>`;
    cartTotalEl.textContent = "0$";
    return;
  }
  let total = 0;
  cart.forEach(c => {
    const item = findMenuItem(c.id);
    const subTotal = item.price * c.qty;
    total += subTotal;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div style="flex:1;">
        <div class="d-flex justify-content-between align-items-start">
          <strong>${item.name}</strong>
          <button class="btn btn-sm btn-outline-danger btn-remove" data-id="${item.id}">&times;</button>
        </div>
        <div class="d-flex justify-content-between align-items-center mt-2">
          <div class="qty-controls d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-light btn-qty" data-id="${item.id}" data-op="-">-</button>
            <div class="badge bg-light text-dark px-2">${c.qty}</div>
            <button class="btn btn-sm btn-light btn-qty" data-id="${item.id}" data-op="+">+</button>
          </div>
          <div><strong>${formatPrice(subTotal)}</strong></div>
        </div>
      </div>
    `;
    cartContent.appendChild(div);
  });
  cartTotalEl.textContent = formatPrice(total);

  // attach listeners
  document.querySelectorAll(".btn-remove").forEach(b => {
    b.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      removeFromCart(Number(id));
    });
  });
  document.querySelectorAll(".btn-qty").forEach(b => {
    b.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.dataset.id);
      const op = e.currentTarget.dataset.op;
      const entry = cart.find(x => x.id === id);
      if(!entry) return;
      if(op === "+") changeQty(id, entry.qty + 1);
      else changeQty(id, entry.qty - 1);
    });
  });
}

/* ------------- Render initial behaviors ------------- */
function setupAddButtons(){
  addButtons().forEach(btn => {
    btn.addEventListener("click", (ev) => {
      const id = Number(btn.dataset.id);
      addToCart(id,1);
      // small bounce animation on cart button
      openCartBtn.classList.add("shake");
      setTimeout(()=> openCartBtn.classList.remove("shake"),400);
    });
  });
}
function setupViewDetail(){
  viewDetailButtons().forEach((btn,i) => {
    btn.addEventListener("click", (ev) => {
      const article = btn.closest(".menu-card");
      const id = article.dataset.id;
      const item = findMenuItem(id);
      if(!item) return;
      // fill modal
      document.getElementById("modal-title").textContent = item.name;
      document.getElementById("modal-img").src = item.img;
      document.getElementById("modal-desc").textContent = item.desc;
      document.getElementById("modal-price").textContent = formatPrice(item.price);

      // attach add in modal
      const modalAdd = document.getElementById("modal-add");
      modalAdd.dataset.id = item.id;
      modalAdd.onclick = () => {
        addToCart(item.id,1);
        bootstrap.Modal.getInstance(document.getElementById("itemModal")).hide();
      };
      // show modal
      const modal = new bootstrap.Modal(document.getElementById("itemModal"));
      modal.show();
    });
  });
}

/* ------------- Cart open/close ------------- */
openCartBtn.addEventListener("click", () => {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden","false");
});
closeCartBtn.addEventListener("click", () => {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden","true");
});

/* ------------- Checkout mock ------------- */
checkoutBtn.addEventListener("click", () => {
  if(cart.length === 0){ alert("Giỏ hàng rỗng"); return; }
  // Simple mock: show purchase summary and clear
  const total = cart.reduce((s,c)=> s + (findMenuItem(c.id).price * c.qty), 0);
  if(confirm(`Thanh toán ${total}$ — Xác nhận checkout?`)){
    clearCart();
    alert("Cảm ơn! Đơn hàng đã được đặt.");
    cartPanel.classList.remove("open");
  }
});
clearCartBtn.addEventListener("click", () => {
  if(confirm("Bạn có muốn xóa toàn bộ giỏ hàng?")) clearCart();
});

/* ------------- Toast (small message) ------------- */
function toast(msg){
  const t = document.createElement("div");
  t.className = "toast-custom";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(()=> t.classList.add("show"),10);
  setTimeout(()=> t.classList.remove("show"),2200);
  setTimeout(()=> t.remove(),2500);
}

/* ------------- In-view animations (IntersectionObserver) ------------- */
const appearOptions = { threshold: 0.15 };
const appearOnScroll = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  });
}, appearOptions);

document.querySelectorAll('.pre-appear').forEach(el => { appearOnScroll.observe(el); });

/* ------------- Initialize page ------------- */
function init(){
  loadCart();
  renderCart();
  setupAddButtons();
  setupViewDetail();

  // attach dynamic add buttons again after potential DOM changes (safe)
  document.addEventListener("click", (e) => {
    if(e.target.matches(".add-cart")) setupAddButtons();
  });

  // nav active on scroll
  const sections = document.querySelectorAll("section, header");
  const navLinks = document.querySelectorAll(".menu-link");
  window.addEventListener("scroll", () => {
    let pos = window.scrollY + 160;
    let current = "";
    sections.forEach(s => {
      if(s.offsetTop <= pos) current = s.getAttribute('id') || 'home';
    });
    navLinks.forEach(l => {
      l.classList.remove('active');
      if(l.getAttribute('href') === '#'+current) l.classList.add('active');
    });
  });

  // CTA scroll to menu
  document.getElementById("cta-order").addEventListener("click", () => {
    document.getElementById("menu").scrollIntoView({ behavior: 'smooth' });
  });

  // small style: shake class removed after CSS animation
  const style = document.createElement('style');
  style.innerHTML = `
    .toast-custom{
      position:fixed; left:50%; transform:translateX(-50%) translateY(30px);
      bottom:20px; background:rgba(0,0,0,0.8); color:#fff; padding:10px 16px; border-radius:10px; opacity:0; transition: all .28s ease; z-index:3000;
    }
    .toast-custom.show{ opacity:1; transform:translateX(-50%) translateY(0); }
    #open-cart-btn.shake{ animation: pop .35s ease; }
    @keyframes pop { 0%{ transform:scale(1);} 30%{ transform:scale(1.1);} 100%{ transform:scale(1);} }
  `;
  document.head.appendChild(style);
}

/* ------------- Run init on DOM ready ------------- */
document.addEventListener("DOMContentLoaded", init);
