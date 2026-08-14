/* =============================================================================
   TEMPLATE — Formulaire de commande WhatsApp pour TikTokeurs
   KilioraLabs

   ─────────────────────────────────────────────────────────────────────────
   👉 POUR CRÉER UNE BOUTIQUE POUR UN NOUVEAU CLIENT :
   Modifie UNIQUEMENT l'objet STORE ci-dessous, puis remplace les images
   dans le dossier /assets (logo.png et product.png, ou ajoute plusieurs
   produits avec leurs propres images).
   Le reste du fichier n'a normalement pas besoin d'être touché.
   ─────────────────────────────────────────────────────────────────────────
   ========================================================================= */

const STORE = {
  // Identité de la boutique
  name: "Nova Beauty",
  tagline: "Livraison rapide • Paiement à la livraison",
  logo: "logo.png",

  // Contact WhatsApp du vendeur — format international SANS "+" ni espaces
  // Exemple Côte d'Ivoire : 2250700000000
  whatsapp: "2250700000000",

  // Devise affichée à côté des prix
  currency: "FCFA",

  // Couleur principale de la marque (boutons, prix, accents)
  primaryColor: "#16a34a",

  // Modes de paiement proposés au client
  paymentMethods: ["Paiement à la livraison", "Mobile Money", "Autre"],

  // Un ou plusieurs produits.
  // -> Si un seul produit est présent, le sélecteur de produit est masqué
  //    et ce produit est utilisé automatiquement.
  // -> Ajoute "sizes" et/ou "colors" seulement si ce produit en propose.
  products: [
    {
      id: "p1",
      name: "Sérum Éclat Vitamine C",
      price: 15000,
      oldPrice: 22000,
      image: "product.png",
      description: "Sérum concentré qui unifie le teint et illumine la peau en 2 semaines.",
      inStock: true,
      sizes: [],           // ex : ["30 ml", "50 ml"]
      colors: []            // ex : ["Naturel", "Doré"]
    }
  ]
};

/* =============================================================================
   APPLICATION DE LA CONFIGURATION AU DOM
   ========================================================================= */

(function applyStoreConfig() {
  // Couleur principale -> variables CSS
  document.documentElement.style.setProperty("--accent", STORE.primaryColor);
  document.documentElement.style.setProperty("--accent-dark", shadeColor(STORE.primaryColor, -18));

  document.title = `${STORE.name} — Commande WhatsApp`;

  setText("brandName", STORE.name);
  setText("brandTrust", STORE.tagline);
  setText("ticketStore", STORE.name);
  setText("footerText", `© ${STORE.name} — Ce site ne stocke aucune donnée. Vos informations sont envoyées uniquement par WhatsApp.`);

  const logoEl = document.getElementById("brandLogo");
  if (logoEl) logoEl.src = STORE.logo;
})();

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// Assombrit/éclaircit une couleur hexadécimale (pour --accent-dark)
function shadeColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  let r = (num >> 16) + percent;
  let g = ((num >> 8) & 0x00ff) + percent;
  let b = (num & 0x0000ff) + percent;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return "#" + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
}

/* =============================================================================
   ÉTAT DE LA COMMANDE
   ========================================================================= */

const state = {
  product: STORE.products[0],
  quantity: 1,
  size: "",
  color: "",
  payment: STORE.paymentMethods[0] || ""
};

/* =============================================================================
   RENDU DE LA FICHE PRODUIT
   ========================================================================= */

function formatPrice(amount) {
  return `${Number(amount).toLocaleString("fr-FR")} ${STORE.currency}`;
}

function renderProductCard() {
  const p = state.product;

  document.getElementById("productImage").src = p.image;
  document.getElementById("productImage").alt = p.name;
  setText("productName", p.name);
  setText("productDesc", p.description || "");
  setText("productPrice", formatPrice(p.price));

  const oldPriceEl = document.getElementById("productOldPrice");
  const discountEl = document.getElementById("productDiscount");
  if (p.oldPrice && p.oldPrice > p.price) {
    oldPriceEl.hidden = false;
    oldPriceEl.textContent = formatPrice(p.oldPrice);
    const percent = Math.round((1 - p.price / p.oldPrice) * 100);
    discountEl.hidden = false;
    discountEl.textContent = `-${percent}%`;
  } else {
    oldPriceEl.hidden = true;
    discountEl.hidden = true;
  }

  const stockEl = document.getElementById("productStock");
  const inStock = p.inStock !== false;
  stockEl.dataset.out = String(!inStock);
  stockEl.textContent = inStock ? "En stock" : "Rupture de stock";

  document.getElementById("submitBtn").disabled = !inStock;
  document.getElementById("submitBtnMobile").disabled = !inStock;
}

/* =============================================================================
   RENDU DES CHAMPS DYNAMIQUES (produit / taille / couleur / paiement)
   ========================================================================= */

function renderProductSelector() {
  const fieldEl = document.getElementById("field-product");
  const selectEl = document.getElementById("productSelect");

  if (STORE.products.length <= 1) {
    fieldEl.hidden = true;
    return;
  }

  fieldEl.hidden = false;
  selectEl.innerHTML = STORE.products
    .map(p => `<option value="${p.id}">${p.name} — ${formatPrice(p.price)}</option>`)
    .join("");
  selectEl.value = state.product.id;

  selectEl.addEventListener("change", () => {
    state.product = STORE.products.find(p => p.id === selectEl.value) || STORE.products[0];
    state.size = "";
    state.color = "";
    renderProductCard();
    renderSizeColorSelectors();
    updateTicket({ flash: true });
  });
}

function renderSizeColorSelectors() {
  const sizeField = document.getElementById("field-size");
  const sizeSelect = document.getElementById("size");
  const colorField = document.getElementById("field-color");
  const colorSelect = document.getElementById("color");

  const sizes = state.product.sizes || [];
  const colors = state.product.colors || [];

  if (sizes.length) {
    sizeField.hidden = false;
    sizeSelect.innerHTML = sizes.map(s => `<option value="${s}">${s}</option>`).join("");
    state.size = sizes[0];
  } else {
    sizeField.hidden = true;
    state.size = "";
  }

  if (colors.length) {
    colorField.hidden = false;
    colorSelect.innerHTML = colors.map(c => `<option value="${c}">${c}</option>`).join("");
    state.color = colors[0];
  } else {
    colorField.hidden = true;
    state.color = "";
  }
}

function renderPaymentOptions() {
  const wrap = document.getElementById("paymentOptions");
  wrap.innerHTML = STORE.paymentMethods
    .map(
      (method, i) => `
      <label class="pay-option${i === 0 ? " is-checked" : ""}">
        <input type="radio" name="payment" value="${method}" ${i === 0 ? "checked" : ""} />
        <span>${method}</span>
      </label>`
    )
    .join("");

  wrap.querySelectorAll('input[name="payment"]').forEach(input => {
    input.addEventListener("change", () => {
      state.payment = input.value;
      wrap.querySelectorAll(".pay-option").forEach(el => el.classList.remove("is-checked"));
      input.closest(".pay-option").classList.add("is-checked");
      clearFieldError("field-payment");
    });
  });
}

/* =============================================================================
   QUANTITÉ
   ========================================================================= */

function initQuantityControl() {
  const input = document.getElementById("quantity");
  const minusBtn = document.getElementById("qtyMinus");
  const plusBtn = document.getElementById("qtyPlus");

  function setQuantity(value) {
    const qty = Math.max(1, Math.min(99, parseInt(value, 10) || 1));
    state.quantity = qty;
    input.value = qty;
    updateTicket({ flash: true });
  }

  minusBtn.addEventListener("click", () => setQuantity(state.quantity - 1));
  plusBtn.addEventListener("click", () => setQuantity(state.quantity + 1));
  input.addEventListener("change", () => setQuantity(input.value));
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^0-9]/g, "");
  });
}

/* =============================================================================
   LE TICKET — mise à jour en temps réel
   ========================================================================= */

function updateTicket({ flash = false } = {}) {
  const unit = state.product.price;
  const total = unit * state.quantity;

  let productLabel = state.product.name;
  if (state.size) productLabel += ` (${state.size}`;
  if (state.color) productLabel += state.size ? `, ${state.color})` : ` (${state.color})`;
  else if (state.size) productLabel += ")";

  setText("ticketProduct", productLabel);
  setText("ticketUnitPrice", formatPrice(unit));
  setText("ticketQty", String(state.quantity));
  setText("ticketTotal", formatPrice(total));
  setText("mobileTotal", formatPrice(total));

  if (flash) {
    const total_el = document.getElementById("ticketTotal").closest(".ticket__total");
    total_el.classList.remove("is-updated");
    // force reflow pour rejouer l'animation
    void total_el.offsetWidth;
    total_el.classList.add("is-updated");
  }
}

/* =============================================================================
   VALIDATION
   ========================================================================= */

function showFieldError(fieldId) {
  const el = document.getElementById(fieldId);
  if (el) el.classList.add("has-error");
}
function clearFieldError(fieldId) {
  const el = document.getElementById(fieldId);
  if (el) el.classList.remove("has-error");
}

function validateForm() {
  let isValid = true;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const city = document.getElementById("city").value.trim();
  const address = document.getElementById("address").value.trim();

  clearFieldError("field-fullName");
  clearFieldError("field-phone");
  clearFieldError("field-city");
  clearFieldError("field-address");
  clearFieldError("field-payment");

  if (fullName.length < 2) {
    showFieldError("field-fullName");
    isValid = false;
  }

  // Au moins 8 chiffres pour considérer le numéro comme valide
  const phoneDigits = phone.replace(/[^0-9]/g, "");
  if (phoneDigits.length < 8) {
    showFieldError("field-phone");
    isValid = false;
  }

  if (city.length < 2) {
    showFieldError("field-city");
    isValid = false;
  }

  if (address.length < 3) {
    showFieldError("field-address");
    isValid = false;
  }

  if (!state.payment) {
    showFieldError("field-payment");
    isValid = false;
  }

  return isValid;
}

/* =============================================================================
   GÉNÉRATION DU MESSAGE WHATSAPP
   ========================================================================= */

function buildWhatsAppMessage() {
  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const city = document.getElementById("city").value.trim();
  const address = document.getElementById("address").value.trim();
  const comment = document.getElementById("comment").value.trim();

  const unit = state.product.price;
  const total = unit * state.quantity;

  const lines = [
    "🛒 NOUVELLE COMMANDE",
    "",
    "👤 Client",
    `Nom : ${fullName}`,
    `Téléphone : ${phone}`,
    "",
    "📦 Produit",
    `Nom : ${state.product.name}`,
    `Quantité : ${state.quantity}`,
    `Taille : ${state.size || "—"}`,
    `Couleur : ${state.color || "—"}`,
    "",
    "💰 Montant",
    `Prix unitaire : ${formatPrice(unit)}`,
    `Total : ${formatPrice(total)}`,
    "",
    "🚚 Livraison",
    `Commune : ${city}`,
    `Adresse : ${address}`,
    "",
    `💳 Paiement : ${state.payment}`,
    "",
    `📝 Commentaire : ${comment || "—"}`
  ];

  return lines.join("\n");
}

function openWhatsApp() {
  const message = buildWhatsAppMessage();
  const url = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
}

/* =============================================================================
   SOUMISSION
   ========================================================================= */

function handleSubmit(triggerBtn) {
  if (!validateForm()) {
    showToast("Merci de compléter les champs obligatoires.");
    const firstError = document.querySelector(".field.has-error, #field-payment.has-error");
    if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  triggerBtn.classList.add("is-loading");
  const label = document.getElementById("submitBtnLabel");
  const originalLabel = label ? label.textContent : null;
  if (label) label.textContent = "Ouverture de WhatsApp…";

  setTimeout(() => {
    openWhatsApp();
    triggerBtn.classList.remove("is-loading");
    if (label && originalLabel) label.textContent = originalLabel;
  }, 350);
}

/* =============================================================================
   TOAST
   ========================================================================= */

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

/* =============================================================================
   INITIALISATION
   ========================================================================= */

function init() {
  renderProductCard();
  renderProductSelector();
  renderSizeColorSelectors();
  renderPaymentOptions();
  initQuantityControl();
  updateTicket();

  // Efface le message d'erreur dès que l'utilisateur corrige le champ
  ["fullName", "phone", "city", "address"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      clearFieldError(`field-${id}`);
    });
  });

  document.getElementById("size").addEventListener("change", e => {
    state.size = e.target.value;
    updateTicket({ flash: true });
  });
  document.getElementById("color").addEventListener("change", e => {
    state.color = e.target.value;
    updateTicket({ flash: true });
  });

  document.getElementById("submitBtn").addEventListener("click", function () {
    handleSubmit(this);
  });
  document.getElementById("submitBtnMobile").addEventListener("click", function () {
    handleSubmit(this);
  });

  // Empêche la soumission classique du <form> (pas de rechargement de page)
  document.getElementById("orderForm").addEventListener("submit", e => e.preventDefault());
}

document.addEventListener("DOMContentLoaded", init);
