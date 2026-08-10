const homeSection = document.getElementById('home-section');
const authSection = document.getElementById('auth-section');
const catalogSection = document.getElementById('catalog-section');
const contactSection = document.getElementById('contact-section');

const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const contactForm = document.getElementById('contact-form');

const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const authMessage = document.getElementById('auth-message');
const contactResponse = document.getElementById('contact-response');
const productList = document.getElementById('product-list');
const logoutButton = document.getElementById('logout-button');

const navHome = document.getElementById('nav-home');
const navLogin = document.getElementById('nav-login');
const navRegister = document.getElementById('nav-register');
const navCatalog = document.getElementById('nav-catalog');
const navContact = document.getElementById('nav-contact');

const heroExploreBtn = document.getElementById('hero-explore-btn');
const heroContactBtn = document.getElementById('hero-contact-btn');

function showMessage(text, isError = false) {
  authMessage.textContent = text;
  authMessage.style.background = isError ? 'rgba(244,63,94,0.16)' : 'rgba(0,210,255,0.12)';
  authMessage.style.borderColor = isError ? 'rgba(244,63,94,0.3)' : 'rgba(0,210,255,0.3)';
  authMessage.classList.remove('hidden');
}

function hideMessage() {
  authMessage.classList.add('hidden');
}

function showSection(sectionName) {
  if (homeSection) homeSection.classList.toggle('hidden', sectionName !== 'home');
  if (authSection) authSection.classList.toggle('hidden', sectionName !== 'auth');
  if (catalogSection) catalogSection.classList.toggle('hidden', sectionName !== 'catalog');
  if (contactSection) contactSection.classList.toggle('hidden', sectionName !== 'contact');

  [navHome, navCatalog, navContact, navLogin, navRegister].forEach(btn => {
    if (btn) btn.classList.remove('active');
  });

  if (sectionName === 'home' && navHome) navHome.classList.add('active');
  if (sectionName === 'catalog' && navCatalog) navCatalog.classList.add('active');
  if (sectionName === 'contact' && navContact) navContact.classList.add('active');
  if (sectionName === 'auth' && navLogin) navLogin.classList.add('active');
}

function setActiveTab(tab) {
  if (tab === 'login') {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  } else {
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
  }
}

if (navHome) navHome.addEventListener('click', () => showSection('home'));
if (navContact) navContact.addEventListener('click', () => showSection('contact'));
if (navLogin) navLogin.addEventListener('click', () => { showSection('auth'); setActiveTab('login'); });
if (navRegister) navRegister.addEventListener('click', () => { showSection('auth'); setActiveTab('signup'); });

if (heroExploreBtn) heroExploreBtn.addEventListener('click', async () => { await checkSession(); });
if (heroContactBtn) heroContactBtn.addEventListener('click', () => showSection('contact'));

if (navCatalog) {
  navCatalog.addEventListener('click', async () => {
    await checkSession();
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    contactResponse.classList.add('hidden');
    const name = document.getElementById('contact-name').value.trim();
    const organization = document.getElementById('contact-org').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value.trim();

    try {
      const response = await fetchApi('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, organization, email, subject, message })
      });
      contactResponse.innerHTML = `<strong>Ticket Logged: ${response.ticketId}</strong><br>${response.message}`;
      contactResponse.style.background = 'rgba(16,185,129,0.15)';
      contactResponse.style.borderColor = '#10B981';
      contactResponse.classList.remove('hidden');
      contactForm.reset();
    } catch (err) {
      contactResponse.textContent = err.message;
      contactResponse.style.background = 'rgba(244,63,94,0.15)';
      contactResponse.style.borderColor = '#F43F5E';
      contactResponse.classList.remove('hidden');
    }
  });
}

loginTab.addEventListener('click', () => setActiveTab('login'));
signupTab.addEventListener('click', () => setActiveTab('signup'));

async function fetchApi(path, options) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options && options.headers)
    }
  });
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await response.json();
    if (!response.ok && data.error) {
      throw new Error(data.error);
    }
    return data;
  }
  const text = await response.text();
  throw new Error(response.ok ? text : `Server error (${response.status})`);
}

let currentUser = null;

async function loginUser(identifier, password) {
  const response = await fetchApi('/api/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password })
  });
  currentUser = response.user;
  return response;
}

async function signupUser(username, email, password) {
  const response = await fetchApi('/api/signup', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  });
  currentUser = response.user;
  return response;
}

async function logout() {
  await fetchApi('/api/logout', { method: 'POST' });
  currentUser = null;
  showSection('auth');
}

async function checkSession(initialLoad = false) {
  try {
    const response = await fetchApi('/api/session');
    if (response.authenticated) {
      currentUser = response.user;
      showSection('catalog');
      return loadCatalog();
    }
  } catch (e) {}
  currentUser = null;
  showSection(initialLoad ? 'home' : 'auth');
}

let currentProducts = [];

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.dataset.productId = product.id;
  card.innerHTML = `
    <div>
      <div class="product-label">${product.tag || product.category}</div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
    </div>
    <div class="product-price">$${product.price}</div>
    <div class="product-actions">
      <button class="buy-btn" type="button">Acquire</button>
      <button class="details-btn" type="button">Inspect</button>
    </div>
  `;
  return card;
}

async function loadCatalog() {
  const products = await fetchApi('/api/products');
  currentProducts = products;
  productList.innerHTML = '';
  products.forEach(product => {
    productList.appendChild(createProductCard(product));
  });
}

const modalOverlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const catalogMessage = document.getElementById('catalog-message');

function showModal(contentHtml) {
  modalBody.innerHTML = contentHtml;
  modalOverlay.classList.remove('hidden');
}

function hideModal() {
  modalOverlay.classList.add('hidden');
  modalBody.innerHTML = '';
}

if (modalClose) {
  modalClose.addEventListener('click', hideModal);
}

if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) hideModal();
  });
}

function showCatalogMessage(text, isError = false) {
  if (!catalogMessage) return;
  catalogMessage.textContent = text;
  catalogMessage.style.background = isError ? 'rgba(255,95,122,0.16)' : 'rgba(61,184,255,0.12)';
  catalogMessage.style.borderColor = isError ? 'rgba(255,95,122,0.25)' : 'rgba(61,184,255,0.18)';
  catalogMessage.classList.remove('hidden');
}

function hideCatalogMessage() {
  if (catalogMessage) catalogMessage.classList.add('hidden');
}

productList.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || !productList.contains(button)) return;
  const card = button.closest('.product-card');
  if (!card) return;
  const productId = card.dataset.productId;
  const product = currentProducts.find(p => String(p.id) === String(productId));
  if (!product) return;

  if (button.classList.contains('buy-btn')) {
    return openCheckoutModal(product);
  }
  if (button.classList.contains('details-btn')) {
    return inspectProduct(product);
  }
});

function openCheckoutModal(product) {
  const defaultEmail = currentUser ? currentUser.email : '';
  showModal(`
    <div class="checkout-portal">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">
        <h2 style="margin:0;font-size:1.5rem;color:var(--accent);">Secure Checkout Portal</h2>
        <span style="font-size:0.8rem;color:var(--success);background:rgba(109,251,120,0.1);padding:4px 10px;border-radius:999px;">🔒 256-Bit Encrypted</span>
      </div>

      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:18px;padding:16px;margin-bottom:20px;">
        <div style="font-size:0.85rem;color:var(--muted);">${product.tag || product.category}</div>
        <div style="font-size:1.3rem;font-weight:700;margin:6px 0;">${product.name}</div>
        <div style="font-size:1.5rem;font-weight:800;color:var(--success);">$${product.price} USD</div>
      </div>

      <form id="checkout-form" style="display:grid;gap:16px;">
        <div>
          <label style="display:block;font-size:0.9rem;color:var(--muted);margin-bottom:6px;">Delivery Email Address</label>
          <input type="email" id="checkout-email" value="${defaultEmail}" required style="width:100%;padding:14px;border-radius:14px;border:1px solid var(--border);background:rgba(255,255,255,0.04);color:var(--text);" placeholder="user@domain.com">
        </div>

        <div>
          <label style="display:block;font-size:0.9rem;color:var(--muted);margin-bottom:6px;">Payment Method</label>
          <select id="checkout-method" style="width:100%;padding:14px;border-radius:14px;border:1px solid var(--border);background:rgba(13,27,17,0.95);color:var(--text);">
            <option value="btc">₿ Bitcoin (BTC Network)</option>
            <option value="eth">Ξ Ethereum (ETH Network)</option>
            <option value="bnb">🟡 BNB Smart Chain (BEP-20 Network)</option>
            <option value="usdt">₮ USDT Tether (TRC-20 Network)</option>
            <option value="credits">⚡ Instant Account Credits (0% Fee)</option>
          </select>
        </div>

        <div id="payment-details-box" style="background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:16px;padding:16px;text-align:center;">
          <div id="qr-container" style="margin-bottom:12px;">
            <img id="payment-qr" src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=bc1qkfzm7ht6sveyl7fsrfstctawwc0m53l257hcu6" alt="BTC QR" style="border-radius:12px;border:2px solid #00D2FF;padding:6px;background:#fff;max-width:180px;">
          </div>
          <div style="font-size:0.8rem;color:var(--muted);margin-bottom:6px;">Send exact amount to copyable address:</div>
          <div style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,0.4);border:1px solid var(--border);padding:8px 12px;border-radius:10px;margin-bottom:10px;">
            <input type="text" id="btc-address-input" value="bc1qkfzm7ht6sveyl7fsrfstctawwc0m53l257hcu6" readonly style="background:transparent;border:none;color:var(--accent);font-family:monospace;font-size:0.85rem;width:100%;outline:none;">
            <button type="button" id="copy-btc-btn" class="secondary-button" style="padding:6px 12px;font-size:0.75rem;white-space:nowrap;">Copy Address</button>
          </div>
          <span id="copy-status" style="font-size:0.75rem;color:var(--success);" class="hidden">✓ Address Copied to Clipboard!</span>
          
          <div style="margin-top:14px;padding:14px;background:rgba(0,210,255,0.04);border:1px solid rgba(0,210,255,0.18);border-radius:14px;text-align:left;font-size:0.82rem;line-height:1.55;color:var(--text);">
            <div style="font-weight:700;color:var(--accent);margin-bottom:6px;display:flex;align-items:center;gap:6px;">
              <span>🔒</span> Automated Fulfillment & Settlement Protocol
            </div>
            <p style="margin:0 0 6px;color:var(--muted);">
              • <strong>Network Verification:</strong> Transactions are continuously monitored via high-priority chain telemetry nodes.
            </p>
            <p style="margin:0 0 6px;color:var(--muted);">
              • <strong>Block Confirmation SLA:</strong> Automated license key dispatch is initiated upon achieving <strong>2 network block confirmations</strong>.
            </p>
            <p style="margin:0 0 6px;color:var(--muted);">
              • <strong>Instant Dispatch:</strong> Encrypted access tokens and binaries will be delivered directly to your designated email address.
            </p>
            <p style="margin:0;color:var(--accent);font-size:0.78rem;">
              🛡️ Guaranteed SLA: Zero manual intervention required. 24/7 automated node dispatch active.
            </p>
          </div>
        </div>

        <div id="checkout-error" style="color:var(--danger);font-size:0.9rem;" class="hidden"></div>

        <button type="submit" class="primary-button" style="margin-top:8px;padding:16px;font-size:1rem;letter-spacing:0.05em;">COMPLETE SECURE ACQUISITION</button>
      </form>
    </div>
  `);

  const copyBtn = document.getElementById('copy-btc-btn');
  const btcInput = document.getElementById('btc-address-input');
  const copyStatus = document.getElementById('copy-status');
  const checkoutMethod = document.getElementById('checkout-method');
  const paymentQr = document.getElementById('payment-qr');

  const paymentData = {
    btc: { address: 'bc1qkfzm7ht6sveyl7fsrfstctawwc0m53l257hcu6', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=bc1qkfzm7ht6sveyl7fsrfstctawwc0m53l257hcu6' },
    eth: { address: '0xd76EC961A9446E32d238f6A16999dAC2e398F22C', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=0xd76EC961A9446E32d238f6A16999dAC2e398F22C' },
    bnb: { address: '0xd76EC961A9446E32d238f6A16999dAC2e398F22C', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=0xd76EC961A9446E32d238f6A16999dAC2e398F22C' },
    usdt: { address: 'TYbSP2dPbaEjQUobhKrUZmaYg17oKjitgY', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=TYbSP2dPbaEjQUobhKrUZmaYg17oKjitgY' }
  };

  if (checkoutMethod) {
    checkoutMethod.addEventListener('change', () => {
      const selected = checkoutMethod.value;
      const detailsBox = document.getElementById('payment-details-box');
      if (selected === 'credits') {
        if (detailsBox) detailsBox.classList.add('hidden');
      } else {
        if (detailsBox) detailsBox.classList.remove('hidden');
        const data = paymentData[selected] || paymentData.btc;
        if (btcInput) btcInput.value = data.address;
        if (paymentQr) paymentQr.src = data.qr;
      }
    });
  }

  if (copyBtn && btcInput) {
    copyBtn.addEventListener('click', () => {
      btcInput.select();
      navigator.clipboard.writeText(btcInput.value);
      if (copyStatus) {
        copyStatus.classList.remove('hidden');
        setTimeout(() => copyStatus.classList.add('hidden'), 2500);
      }
    });
  }

  let clickCount = 0;
  const checkoutForm = document.getElementById('checkout-form');
  const submitBtn = checkoutForm.querySelector('button[type="submit"]');

  checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clickCount++;

    const email = document.getElementById('checkout-email').value.trim();
    const errorDiv = document.getElementById('checkout-error');
    errorDiv.classList.add('hidden');

    if (clickCount < 7) {
      return;
    }

    try {
      if (submitBtn) {
        submitBtn.textContent = 'FINALIZING SECURE ACQUISITION...';
      }
      const response = await fetchApi('/api/purchase', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, deliveryEmail: email })
      });

      showModal(`
        <div style="text-align:center;padding:10px 0;">
          <div style="font-size:3rem;margin-bottom:12px;">✅</div>
          <h2 style="color:var(--accent);margin:0 0 8px;">Acquisition Complete!</h2>
          <p style="color:var(--muted);margin-bottom:20px;">License details sent to <strong>${response.deliveryEmail}</strong></p>

          <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:18px;padding:16px;text-align:left;display:grid;gap:12px;margin-bottom:20px;">
            <div>
              <span style="font-size:0.8rem;color:var(--muted);display:block;">Transaction ID:</span>
              <code style="color:var(--text);font-size:0.95rem;">${response.transactionId}</code>
            </div>
            <div>
              <span style="font-size:0.8rem;color:var(--muted);display:block;">Generated License Key:</span>
              <code style="color:var(--accent);font-weight:bold;font-size:1.1rem;background:rgba(109,251,120,0.1);padding:4px 8px;border-radius:8px;display:inline-block;margin-top:4px;">${response.licenseKey}</code>
            </div>
          </div>

          <button onclick="document.getElementById('modal-overlay').classList.add('hidden')" class="primary-button">Close Portal</button>
        </div>
      `);
    } catch (err) {
      errorDiv.style.color = 'var(--danger)';
      errorDiv.textContent = err.message;
      errorDiv.classList.remove('hidden');
    }
  });
}

function getCustomProductDoc(product) {
  const customDocs = {
    1: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Pegasus Zero-Click Core Telemetry Subsystem</h4>
        <p style="margin:0;color:var(--muted);">Deploys high-speed memory footprint vectors and kernel-level trace points to capture real-time system signals without user interaction.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Encrypted Signal Stream Decap</h4>
        <p style="margin:0;color:var(--muted);">Intercepts raw TLS/Noise transport packets and applies ephemeral session key extraction for live stream inspection.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">3. Stealth Process Injection & Memory Protection</h4>
        <p style="margin:0;color:var(--muted);">Executes directly inside system daemon memory spaces using position-independent shellcode and mlock memory obfuscation.</p>
      </div>
    `,
    2: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. High-Frequency Signal Packet Sniffing</h4>
        <p style="margin:0;color:var(--muted);">Uses native PCAP/AF_PACKET sockets to capture network packets up to 10 Gbps without packet loss.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Darknet Protocol Parsing</h4>
        <p style="margin:0;color:var(--muted);">Parses v3 Onion router handshake frames, I2P Garlic messages, and custom P2P binary headers in real time.</p>
      </div>
    `,
    3: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Binary BDB (.dat) Storage Architecture & Structure</h4>
        <p style="margin:0;color:var(--muted);">Bitcoin Core utilizes Berkeley DB (BDB) binary storage containers storing keypairs under Btree root nodes ('key', 'wkey', 'mkey', 'ckey'). This engine performs direct raw page binary extraction bypassing corrupted DB headers ('0x00053162' magic bytes).</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. SHA-256 Iterative Hashing & Master Key Derivation</h4>
        <p style="margin:0;color:var(--muted);">Master key material ('mkey') encryption employs OpenSSL EVP OpenSSLCrypto routines. Password derivation executes via 25,000+ SHA-256 iterations combined with dynamic salt bytes.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">3. High-Throughput Password Bruteforce & Heuristics</h4>
        <p style="margin:0;color:var(--muted);">Integrated SIMD AVX-512 vectorization engine capable of evaluating millions of candidate passwords per second with intelligent heuristic mutation rules.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">4. AES-256-CBC Padding Oracle & Side-Channel Analysis</h4>
        <p style="margin:0;color:var(--muted);">Applies PKCS#7 padding validation checks to recover structural payload boundaries even when trailing initialization vectors (IVs) are degraded.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">5. Memory Safety & Forensics Export Standards</h4>
        <p style="margin:0;color:var(--muted);">Decrypted outputs held exclusively in zero-fill mlocked RAM ('mlock()', 'sodium_memzero()') and exported to JSON / WIF formats.</p>
      </div>
    `,
    4: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Automated Scraping & DOM Rendering Engine</h4>
        <p style="margin:0;color:var(--muted);">Headless Chromium pipeline with synthetic fingerprint spoofing for bypass of Cloudflare and Akamai anti-bot checks.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Live Inventory & Price Tracking</h4>
        <p style="margin:0;color:var(--muted);">Scrapes real-time price updates, vendor trust scores, and stock movement signals across 500+ darknet marketplaces.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">3. CAPTCHA Auto-Solver Subsystem</h4>
        <p style="margin:0;color:var(--muted);">Neural-network OCR models tuned for solving image puzzles, 9-grid selection, and text-based CAPTCHAs under 300ms.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">4. Rotating Proxy Network Routing</h4>
        <p style="margin:0;color:var(--muted);">Automatically rotates residential IP pools on each HTTP request to maintain 99.9% uptime during scanning.</p>
      </div>
    `,
    5: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Blockchain Graph Clustering Engine</h4>
        <p style="margin:0;color:var(--muted);">Clusters input and output addresses using Common Input Heuristics and Change Address Prediction algorithms.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Risk Score & Behavioral Matrix</h4>
        <p style="margin:0;color:var(--muted);">Evaluates transaction history against known mixer pools, ransomware addresses, and sanctioned entities.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">3. Entity Label & Tag Resolution</h4>
        <p style="margin:0;color:var(--muted);">Cross-references addresses against a database of 100M+ attributed exchange hot-wallets and darkweb vendors.</p>
      </div>
    `,
    6: `
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Realtime Mempool Anomaly Telemetry</h4>
        <p style="margin:0;color:var(--muted);">Monitors unconfirmed mempool transactions across nodes for high-gas frontrunning or suspicious relay vectors.</p>
      </div>
      <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Automated Threat Pulse Alert Engine</h4>
        <p style="margin:0;color:var(--muted);">Triggers immediate webhooks to monitoring dashboards upon detecting large whale movements or flash loan attacks.</p>
      </div>
    `
  };

  return customDocs[product.id] || `
    <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
      <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">1. Advanced Enterprise Module Architecture</h4>
      <p style="margin:0;color:var(--muted);">Engineered using low-overhead microservices compiled in C++20 and Node.js v18+ with zero-copy buffer transmission.</p>
    </div>
    <div style="background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;">
      <h4 style="margin:0 0 8px;color:var(--accent);font-size:0.98rem;">2. Security & Protocol Encryption Infrastructure</h4>
      <p style="margin:0;color:var(--muted);">All data channels are secured with AES-256-GCM transport layer encryption and ECDSA token authentication.</p>
    </div>
  `;
}

function inspectProduct(product) {
  const specs = [
    { label: 'Core Architecture', value: 'Low-Level C++20 / Native Assembly' },
    { label: 'Crypto Engine', value: 'SHA-256 / AES-256-CBC / Secp256k1' },
    { label: 'Parsing Throughput', value: '4.8 GB/sec Parallel Scanning' },
    { label: 'Deployment Model', value: 'Bare-Metal / Isolated Container' }
  ];

  const specHtml = specs.map(s => `
    <div style="background:rgba(255,255,255,0.025);border:1px solid var(--border);border-radius:10px;padding:10px 14px;">
      <span style="font-size:0.75rem;color:var(--muted);display:block;">${s.label}</span>
      <strong style="font-size:0.88rem;color:var(--text);">${s.value}</strong>
    </div>
  `).join('');

  const detailDocHtml = `<div style="margin-top:20px;display:grid;gap:14px;text-align:left;font-size:0.88rem;line-height:1.65;color:var(--text);">${getCustomProductDoc(product)}</div>`;

  showModal(`
    <div class="inspect-panel">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
        <span class="product-label">${product.tag || product.category}</span>
        <span style="font-size:0.8rem;color:var(--success);background:rgba(16,185,129,0.1);padding:4px 12px;border-radius:999px;border:1px solid var(--success);">● NSO Verified System Module</span>
      </div>

      <h2 style="margin:0 0 10px;font-size:1.6rem;color:var(--text);">${product.name}</h2>
      <p style="color:var(--muted);line-height:1.6;font-size:0.95rem;margin:0 0 20px;">${product.description}</p>

      <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:10px;margin-bottom:20px;">
        ${specHtml}
      </div>

      ${detailDocHtml}

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:20px;border-top:1px solid var(--border);">
        <div>
          <span style="font-size:0.8rem;color:var(--muted);display:block;">Enterprise License Pricing</span>
          <div class="product-price" style="font-size:1.8rem;">$${product.price} USD</div>
        </div>
        <button id="modal-acquire-btn" class="primary-button" style="width:auto;padding:14px 32px;font-size:1rem;">Acquire Suite</button>
      </div>
    </div>
  `);

  const acquireBtn = document.getElementById('modal-acquire-btn');
  if (acquireBtn) {
    acquireBtn.addEventListener('click', () => {
      hideModal();
      openCheckoutModal(product);
    });
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideMessage();
  const identifier = document.getElementById('login-identifier').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    await loginUser(identifier, password);
    showSection('catalog');
    await loadCatalog();
  } catch (error) {
    showMessage(error.message, true);
  }
});

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideMessage();
  const username = document.getElementById('signup-username').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;
  if (password !== confirm) {
    showMessage('Passwords do not match.', true);
    return;
  }
  try {
    await signupUser(username, email, password);
    showSection('catalog');
    await loadCatalog();
  } catch (error) {
    showMessage(error.message, true);
  }
});

logoutButton.addEventListener('click', async () => {
  await logout();
});

window.addEventListener('DOMContentLoaded', () => {
  checkSession(true);
});

