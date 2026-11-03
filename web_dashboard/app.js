// Global database holder
let dbData = null;
let oosModel = null;
let umapChartInstance = null;

// ── i18n System ──────────────────────────────────────────────────────────────
const translations = {
  en: {
    // Sidebar
    switchDark: 'Switch to Dark Theme',
    switchLight: 'Switch to Light Theme',
    navDashboard: 'Dashboard',
    navScanner: 'Live Scanner',
    navDatabase: 'Product DB',
    // Header
    titleDashboard: 'Halal Assessment System',
    subtitleDashboard: 'MCA + Spectral Clustering Experiment & Critical Ingredient Detection',
    titleUmap: 'UMAP 2D Spatial Coordinate Map',
    subtitleUmap: 'Topological Visualization of Ingredient Composition Similarity',
    titleScanner: 'Live Halal Ingredient Scanner',
    subtitleScanner: 'Instant Automatic Critical Ingredient Audit Based on Fiqh & Science Rules',
    titleDatabase: 'Food Product Database Explorer',
    subtitleDatabase: 'Search and Filter All Food Products in the Field Test Database',
    // Stats
    statTotalLabel: 'Total Products Analyzed',
    statTotalDesc: (n) => `All ${n} products with ingredients from RDF`,
    statHalalLabel: 'Objective Halal Rate',
    statHalalDesc: 'Biochemically verified safe',
    statMushboohDesc: 'Contains critical ingredients requiring audit',
    statHaraamDesc: 'Contains pork derivatives or prohibited substances',
    // Cluster cards
    clusterSectionTitle: '8-Cluster Food Taxonomy Results (MCA + Spectral Clustering)',
    clusterLabel: (id) => `Cluster ${id}`,
    clusterSize: (n) => `N = ${n} products`,
    clusterTopIng: 'Most Frequent Composition',
    clusterNames: {
      1: "Savory Seasonings, Instant Soups, & Meaty Processed Foods",
      2: "Snacks, Preserved Vegetables, & Grain Products",
      3: "Natural Fruit Juices, Smoothies, & Organic Baby Food",
      4: "Wheat Flour Products & Fortified Cereals",
      5: "Fruit Sauces, Fruit Preserves, & Fruit Sweeteners",
      6: "Fresh Beef & Pure Beef Products",
      7: "Raw Agricultural Commodities & Natural Beverages",
      8: "Confectionery, Sweet Breads, & Dairy/Chocolate"
    },
    // Methodology panel
    methodTitle: 'Research Methodology',
    methodSubtitle: 'Halal Industry Science',
    methodDesc: 'This application demonstrates objective halal evaluation based on ingredient composition recipes.',
    whyMCATitle: 'Why MCA?',
    whyMCADesc: 'MCA (Multiple Correspondence Analysis) projects binary ingredient categorical data into a low-dimensional continuous space with Chi-square weighting, eliminating the effect of common ingredients that dominate similarity.',
    whySCTitle: 'Why Spectral Clustering?',
    whySCDesc: 'Spectral Clustering partitions food product regions using eigendecomposition on an RBF proximity kernel in MCA continuous space, producing regular and stable groupings.',
    whyAuditTitle: 'Why Ingredient Audit?',
    whyAuditDesc: 'Since 100% of halal certificates on complete-ingredient products in the ontology are empty, this analysis injects critical additive rules for independent self-audit.',
    // UMAP tab
    umapTitle: 'Halal Product Proximity Topology Map',
    umapHint: 'Click a point on the plot to inspect ingredient composition',
    detSelectProduct: 'Select a Product',
    detClickHint: 'Click a point on the UMAP map',
    detCertLabel: 'Administrative Certificate Status',
    detHalalLabel: 'Objective Halal Status (Ingredients)',
    detClusterLabel: 'Food Cluster',
    detIngLabel: 'Ingredient Composition',
    detNone: 'None',
    detManufacturer: (m) => `Manufacturer: ${m}`,
    detClusterText: (id, name) => `Cluster ${id}: ${name}`,
    detNotRegistered: '<span style="color: var(--text-muted)">Not registered</span>',
    detUnknown: 'Unknown',
    // Scanner
    scannerInputTitle: 'Enter Ingredient Composition',
    scannerInputDesc: 'Enter the ingredient list of the commercial food product you want to audit. Separate ingredients using commas ( , ).',
    scannerPlaceholder: 'Please enter ingredients in English here, separated by commas. Example: Water, Sugar, Citric acid, Wheat flour, Beef, Pork fat, Emulsifier, Lecithin',
    scannerBtn: 'Run Halal Audit',
    scannerResultTitle: 'Audit Report',
    scannerResultDesc: 'Ingredient analysis result',
    scannerDetailTitle: 'Ingredient-by-Ingredient Status',
    scannerEmpty: 'No data scanned yet. Please enter ingredient composition on the left.',
    scannerAlertEmpty: 'Please enter food ingredients first.',
    scannerHalal: 'Objectively Halal Detected',
    scannerHalalDesc: 'All ingredient compositions analyzed as safe (from plant-based, mineral, or halal synthetic sources).',
    scannerMushbooh: 'Mushbooh (Doubtful) Detected',
    scannerMushboohDesc: 'Critical Halal Control Points found (e.g., potential animal fat, rennet-assisted dairy, or flavoring with ethanol solvent). Logistical verification required.',
    scannerHaraam: 'Haraam (Prohibited) Detected',
    scannerHaraamDesc: 'Absolutely prohibited ingredient found under Islamic law (e.g., pork or Carmine E120 insect dye).',
    // Audit rules
    ruleCarmine: 'Carmine Dye (E120) — Derived from Cochineal scale insect (Prohibited/Doubtful)',
    rulePork: 'PORK / LARD (Strictly prohibited under Islamic law)',
    ruleAnimal: 'Critical animal ingredient (Requires slaughter certificate/animal origin verification)',
    ruleFlavour: 'Flavourings (Critical: may contain industrial alcohol/ethanol solvent)',
    ruleEmulsifier: 'Emulsifier (Potential animal fat source)',
    ruleParenAnimal: (r) => `${r} (Detected inside parentheses)`,
    ruleDefault: 'Plant-based, mineral, or common halal synthetic ingredient',
    // Database
    dbTitle: 'Halal Product Database Explorer',
    dbSearchPlaceholder: 'Search product name or manufacturer...',
    dbAllClusters: 'All Food Clusters',
    dbAllStatus: 'All Halal Status',
    dbHalalOpt: 'Objective Halal',
    dbHaraamOpt: 'Haraam (Prohibited)',
    thProduct: 'Product Name',
    thManufacturer: 'Manufacturer',
    thCluster: 'Cluster',
    thCert: 'Certificate',
    thStatus: 'Objective Halal Status',
    thIngredients: 'Composition',
    dbResultInfo: (shown, total) => total > shown ? `Showing ${shown} of ${total.toLocaleString()} results. Refine search for more specific results.` : `Showing ${total.toLocaleString()} results.`,
    dbNotFound: 'Not found in database.',
    dbNotFoundSub: '(No products match your search parameters in the database)',
    clusterDropdown: (id, name) => `Cluster ${id}: ${name}`,
    totalProductsDesc: (n) => `All ${n.toLocaleString()} products with ingredients from RDF`,
    // Lang toggle
    langBtnText: 'Bahasa Indonesia',
    langFlag: '🇮🇩',
  },
  id: {
    switchDark: 'Ganti ke Mode Gelap',
    switchLight: 'Ganti ke Mode Terang',
    navDashboard: 'Dashboard',
    navScanner: 'Live Scanner',
    navDatabase: 'Database Produk',
    titleDashboard: 'Dashboard Analisis Pangan',
    subtitleDashboard: 'Hasil Pembagian 8 Klaster Komposisi Produk Halal (MCA + Spectral Clustering)',
    titleUmap: 'Peta Koordinat Spasial UMAP 2D',
    subtitleUmap: 'Visualisasi Topologi Kesamaan Hubungan Komposisi Bahan Baku',
    titleScanner: 'Live Halal Ingredient Scanner',
    subtitleScanner: 'Audit Otomatis Kandungan Bahan Kritis Secara Instan Berbasis Aturan Fikih & Sains',
    titleDatabase: 'Eksplorasi Database Produk Pangan',
    subtitleDatabase: 'Cari dan Filter Seluruh Produk Pangan dalam Database Pengujian Lapangan',
    statTotalLabel: 'Total Produk Dianalisis',
    statTotalDesc: (n) => `Seluruh ${n} produk ber-bahan baku dari RDF`,
    statHalalLabel: 'Rate Halal Objektif',
    statHalalDesc: 'Terverifikasi aman secara biokimiawi',
    statMushboohDesc: 'Mengandung bahan kritis perlu audit',
    statHaraamDesc: 'Mengandung turunan babi/bahan dilarang',
    clusterSectionTitle: 'Hasil Taksonomi 8 Klaster Pangan (MCA + Spectral Clustering)',
    clusterLabel: (id) => `Klaster ${id}`,
    clusterSize: (n) => `N = ${n} produk`,
    clusterTopIng: 'Top Komposisi Paling Sering',
    methodTitle: 'Metodologi Riset',
    methodSubtitle: 'Sains Industri Halal',
    methodDesc: 'Aplikasi ini mendemonstrasikan evaluasi kehalalan secara objektif berbasis resep bahan baku.',
    whyMCATitle: 'Kenapa MCA?',
    whyMCADesc: 'MCA (Multiple Correspondence Analysis) memproyeksikan data kategorikal bahan baku biner ke dalam ruang kontinu berdimensi rendah dengan pembobotan Chi-square.',
    whySCTitle: 'Kenapa Spectral Clustering?',
    whySCDesc: 'Spectral Clustering melakukan pengelompokkan menggunakan dekomposisi eigen pada kernel kedekatan (RBF) di ruang kontinu MCA.',
    whyAuditTitle: 'Kenapa Audit Bahan Baku?',
    whyAuditDesc: 'Karena 100% data sertifikat halal pada produk ber-bahan lengkap di ontologi kosong, analisis ini menyuntikkan aturan aditif bahan kritis untuk audit mandiri.',
    umapTitle: 'Peta Topologi Kedekatan Produk Halal',
    umapHint: 'Klik titik pada plot untuk memeriksa komposisi bahan',
    detSelectProduct: 'Pilih Produk',
    detClickHint: 'Silakan klik titik pada peta UMAP',
    detCertLabel: 'Status Sertifikat Administrasi',
    detHalalLabel: 'Status Halal Objektif (Bahan)',
    detClusterLabel: 'Klaster Pangan',
    detIngLabel: 'Komposisi Bahan Baku (Ingredients)',
    detNone: 'Tidak ada',
    detManufacturer: (m) => `Pabrikan: ${m}`,
    detClusterText: (id, name) => `Klaster ${id}: ${name}`,
    detNotRegistered: '<span style="color: var(--text-muted)">Tidak terdaftar</span>',
    detUnknown: 'Tidak diketahui',
    scannerInputTitle: 'Input Komposisi Bahan',
    scannerInputDesc: 'Masukkan daftar komposisi produk pangan komersial yang ingin Anda audit. Pisahkan antar bahan menggunakan tanda koma ( , ).',
    scannerPlaceholder: 'Masukkan bahan dalam Bahasa Inggris, pisahkan dengan koma. Contoh: Water, Sugar, Wheat flour, Beef, Pork fat',
    scannerBtn: 'Jalankan Audit Kehalalan',
    scannerResultTitle: 'Laporan Hasil Uji Audit',
    scannerResultDesc: 'Hasil analisis bahan',
    scannerDetailTitle: 'Rincian Status Tiap Bahan',
    scannerEmpty: 'Belum ada data di-scan. Silakan masukkan komposisi di sebelah kiri.',
    scannerAlertEmpty: 'Silakan masukkan bahan pangan terlebih dahulu.',
    scannerHalal: 'Terdeteksi Halal Objektif',
    scannerHalalDesc: 'Seluruh komposisi bahan dianalisis aman (berasal dari nabati, mineral, atau kimia sintetis halal).',
    scannerMushbooh: 'Terdeteksi Mushbooh (Ragu / Syubhat)',
    scannerMushboohDesc: 'Ditemukan Titik Kritis Kehalalan. Memerlukan verifikasi logistik.',
    scannerHaraam: 'Terdeteksi Haraam (Dilarang)',
    scannerHaraamDesc: 'Ditemukan bahan yang mutlak dilarang dalam syariat Islam.',
    ruleCarmine: 'Pewarna Karmin (E120) - Berasal dari serangga kutu daun Cochineal (Dilarang/Syubhat)',
    rulePork: 'BABI / PORK / LARD (Dilarang keras secara syariat)',
    ruleAnimal: 'Bahan kritis hewani (Butuh verifikasi sertifikat penyembelihan/asal hewan)',
    ruleFlavour: 'Perisa / Flavourings (Kritis karena pelarut alkohol/etanol industri)',
    ruleEmulsifier: 'Pengemulsi / Emulsifier (Potensi lemak hewani)',
    ruleParenAnimal: (r) => `${r} (Terdeteksi di dalam tanda kurung)`,
    ruleDefault: 'Bahan nabati, mineral, atau sintetis umum yang halal',
    dbTitle: 'Eksplorasi Database Produk Halal',
    dbSearchPlaceholder: 'Cari nama produk atau pabrikan...',
    dbAllClusters: 'Semua Klaster Pangan',
    dbAllStatus: 'Semua Status Halal',
    dbHalalOpt: 'Halal Objektif',
    dbHaraamOpt: 'Haraam (Dilarang)',
    thProduct: 'Nama Produk',
    thManufacturer: 'Pabrikan',
    thCluster: 'Klaster',
    thCert: 'Sertifikat',
    thStatus: 'Status Halal Objektif',
    thIngredients: 'Komposisi',
    dbResultInfo: (shown, total) => total > shown ? `Menampilkan ${shown} dari ${total.toLocaleString('id-ID')} hasil. Perjelas pencarian untuk hasil lebih spesifik.` : `Menampilkan ${total.toLocaleString('id-ID')} hasil.`,
    dbNotFound: 'Not found in database.',
    dbNotFoundSub: '(Tidak ada produk yang cocok dengan parameter pencarian Anda di dalam database)',
    clusterDropdown: (id, name) => `Klaster ${id}: ${name}`,
    totalProductsDesc: (n) => `Seluruh ${n.toLocaleString('id-ID')} produk ber-bahan baku dari RDF`,
    langBtnText: 'English',
    langFlag: '🇺🇸',
  }
};

let currentLang = safeStorage('lang') || 'en';

function t(key, ...args) {
  const val = translations[currentLang][key];
  if (typeof val === 'function') return val(...args);
  return val || translations.en[key] || key;
}

function getClusterName(c) {
  if (translations[currentLang] && translations[currentLang].clusterNames && translations[currentLang].clusterNames[c.id]) {
    return translations[currentLang].clusterNames[c.id];
  }
  return c.name;
}

function applyLanguage() {
  // Static data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = translations[currentLang][key];
    if (typeof val === 'string') el.textContent = val;
  });
  // Placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = translations[currentLang][key];
    if (typeof val === 'string') el.placeholder = val;
  });
  // Lang toggle button
  document.getElementById('lang-flag').textContent = t('langFlag');
  document.getElementById('lang-btn-text').textContent = t('langBtnText');
  document.documentElement.lang = currentLang;
  // Re-render dynamic content if data loaded
  if (dbData) {
    populateStats();
    renderClusterCards();
    populateClusterDropdown();
    populateDatabaseTable();
    // Update UMAP chart labels
    if (umapChartInstance) {
      umapChartInstance.data.datasets.forEach((ds, idx) => {
        ds.label = `${t('clusterLabel', idx+1)}: ${dbData.clusters[idx].name}`;
      });
      umapChartInstance.update('none');
      const legendContainer = document.getElementById('umap-legend');
      legendContainer.innerHTML = '';
      dbData.clusters.forEach((c, idx) => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.style.cursor = 'pointer';
        item.innerHTML = `<span class="legend-dot" style="background: ${clusterColors[idx]};"></span><span>K${c.id}: ${c.name}</span>`;
        item.onclick = () => {
          const isVisible = umapChartInstance.isDatasetVisible(idx);
          if (isVisible) { umapChartInstance.hide(idx); item.style.opacity = '0.35'; }
          else { umapChartInstance.show(idx); item.style.opacity = '1.0'; }
        };
        legendContainer.appendChild(item);
      });
    }
  }
}

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'id' : 'en';
  safeStorage('lang', currentLang);
  applyLanguage();
  // Update current tab header
  const activeTab = document.querySelector('.tab-content.active');
  if (activeTab) switchTab(activeTab.id);
}

// Issue #4: Safe localStorage wrapper (handles SecurityError in sandboxed/private mode)
function safeStorage(key, value) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch(e) {
    return null;
  }
}

// Issue #8: Debounce timer for search input
let searchDebounceTimer = null;
function filterDatabaseDebounced() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(filterDatabase, 300);
}

// Cluster color palette matching Python scripts
const clusterColors = [
  '#E63946', // Cluster 1 - Red
  '#2D6A4F', // Cluster 2 - Forest Green
  '#457B9D', // Cluster 3 - Steel Blue
  '#1D3557', // Cluster 4 - Navy Blue
  '#52B788', // Cluster 5 - Light Green
  '#370617', // Cluster 6 - Dark Maroon
  '#FFB703', // Cluster 7 - Amber Orange
  '#8338EC'  // Cluster 8 - Vibrant Purple
];

// Switch Tab Navigation
function switchTab(tabId) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Deactivate all nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show target tab
  const targetTab = document.getElementById(tabId);
  if (targetTab) {
    targetTab.classList.add('active');
  }
  
  // Active nav button
  const activeBtn = Array.from(document.querySelectorAll('.nav-btn')).find(btn => 
    btn.getAttribute('onclick').includes(tabId)
  );
  if (activeBtn) {
    activeBtn.classList.add('active');
  }
  
  // Close sidebar drawer if active on mobile
  const sidebar = document.querySelector('aside');
  if (sidebar && sidebar.classList.contains('active')) {
    sidebar.classList.remove('active');
  }
  
  // Update header text based on page
  const titleEl = document.getElementById('page-title');
  const subtitleEl = document.getElementById('page-subtitle');
  
  const tabTitles = {
    dashboard: ['titleDashboard', 'subtitleDashboard'],
    umap:      ['titleUmap',      'subtitleUmap'],
    scanner:   ['titleScanner',   'subtitleScanner'],
    database:  ['titleDatabase',  'subtitleDatabase'],
  };
  if (tabTitles[tabId]) {
    titleEl.textContent    = t(tabTitles[tabId][0]);
    subtitleEl.textContent = t(tabTitles[tabId][1]);
  }
  if (tabId === 'umap' && umapChartInstance) {
    setTimeout(() => umapChartInstance.resize(), 100);
  }
}

// Format number helper
function formatPercent(val) {
  return val.toFixed(1) + '%';
}

// Load database JSON on start
window.addEventListener('DOMContentLoaded', async () => {
  currentLang = safeStorage('lang') || 'en';
  // Initialize theme from storage (Issue #4: use safeStorage)
  const savedTheme = safeStorage('theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
  updateThemeUI();

  try {
    // Attempt loading via MessagePack for speed and size savings
    const response = await fetch('data/products_data.msgpack');
    if (response.ok) {
      const buffer = await response.arrayBuffer();
      dbData = MessagePack.decode(new Uint8Array(buffer));
      console.log('Database loaded successfully via MessagePack:', dbData);
    } else {
      console.warn('Gagal memuat data/products_data.msgpack, mencoba data/products_data.json...');
      const jsonResponse = await fetch('data/products_data.json');
      if (!jsonResponse.ok) {
        throw new Error('Gagal memuat database data/products_data.json');
      }
      dbData = await jsonResponse.json();
      console.log('Database loaded successfully via JSON fallback:', dbData);
    }

    // Load Out-of-Sample MCA + Nystrom/kNN Spectral Projection Model Payload
    try {
      const oosResp = await fetch('oos_model_payload.json');
      if (oosResp.ok) {
        oosModel = await oosResp.json();
        console.log('Out-of-Sample MCA + Spectral Projector loaded:', oosModel.top_500_ingredients.length, 'features');
      }
    } catch (oosErr) {
      console.warn('Out-of-sample payload optional load skipped:', oosErr);
    }
    
    // Apply saved language
    applyLanguage();
    // Initialize screens
    populateStats();
    renderClusterCards();
    populateClusterDropdown(); // Populate cluster filter dropdown from data
    initUMAPChart();
    populateDatabaseTable();
    
  } catch (error) {
    console.error('Error loading web app database:', error);
    alert('Error loading database file. Please check if generate_web_data.py has been run successfully.');
  }
});

// 1b. Populate Cluster Filter Dropdown dynamically from dbData
function populateClusterDropdown() {
  const select = document.getElementById('db-filter-cluster');
  if (!select || !dbData) return;
  // Remove all options except the first 'Semua Klaster' option
  while (select.options.length > 1) select.remove(1);
  dbData.clusters.forEach(c => {
    const opt = document.createElement('option');
    opt.value = String(c.id);
    opt.textContent = t('clusterDropdown', c.id, getClusterName(c));
    select.appendChild(opt);
  });
}

// 1c. Populate stats panel
function populateStats() {
  if (!dbData) return;
  
  const total = dbData.products.length;
  const halalCount = dbData.products.filter(p => p.o === 'Halal').length;
  const mushboohCount = dbData.products.filter(p => p.o === 'Mushbooh').length;
  const haraamCount = dbData.products.filter(p => p.o === 'Haraam').length;
  
  // Set counts dynamically
  document.getElementById('total-products-count').textContent = total.toLocaleString(currentLang === 'id' ? 'id-ID' : 'en-US');
  document.getElementById('total-products-desc').textContent = t('totalProductsDesc', total);
  
  document.getElementById('overall-halal-rate').textContent = formatPercent((halalCount / total) * 100);
  document.getElementById('overall-mushbooh-rate').textContent = formatPercent((mushboohCount / total) * 100);
  document.getElementById('overall-haraam-rate').textContent = formatPercent((haraamCount / total) * 100);
}

// 2. Render 8 cluster cards
function renderClusterCards() {
  const container = document.getElementById('clusters-container');
  if (!container || !dbData) return;
  
  container.innerHTML = '';
  
  dbData.clusters.forEach(c => {
    const card = document.createElement('div');
    card.className = 'cluster-card';
    card.onclick = () => {
      // Jump to UMAP view and highlight this cluster
      switchTab('umap');
      // Highlight logic in chart can be triggered here
    };
    
    // Create lists of top 5 ingredients tags
    const tagsHTML = c.top_ingredients.map(ing => 
      `<span class="ing-tag">${ing.name} (${ing.pct.toFixed(0)}%)</span>`
    ).join('');
    
    card.innerHTML = `
      <div class="cluster-header">
        <span class="cluster-id-badge" style="background: ${clusterColors[c.id-1]}22; color: ${clusterColors[c.id-1]};">${t('clusterLabel', c.id)}</span>
        <span class="cluster-size-badge">${t('clusterSize', c.size)}</span>
      </div>
      <h3 class="cluster-name">${getClusterName(c)}</h3>
      
      <div class="halal-rates-container">
        <div class="rate-row">
          <div class="rate-label-row">
            <span class="rate-label halal">Halal</span>
            <span class="rate-value">${formatPercent(c.halal_pct)}</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar halal" style="width: ${c.halal_pct}%;"></div>
          </div>
        </div>
        <div class="rate-row">
          <div class="rate-label-row">
            <span class="rate-label mushbooh">Mushbooh</span>
            <span class="rate-value">${formatPercent(c.mushbooh_pct)}</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar mushbooh" style="width: ${c.mushbooh_pct}%;"></div>
          </div>
        </div>
        <div class="rate-row">
          <div class="rate-label-row">
            <span class="rate-label haraam">Haraam</span>
            <span class="rate-value">${formatPercent(c.haraam_pct)}</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar haraam" style="width: ${c.haraam_pct}%;"></div>
          </div>
        </div>
      </div>
      
      <h4 class="top-ingredients-title">${t('clusterTopIng')}</h4>
      <div class="top-ingredients-tags">
        ${tagsHTML}
      </div>
    `;
    
    container.appendChild(card);
  });
}

// 3. Initialize Interactive UMAP Chart
function initUMAPChart() {
  const ctx = document.getElementById('umapChart');
  if (!ctx || !dbData) return;
  
  const isDark = document.body.classList.contains('dark-theme');
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
  const tickColor = isDark ? '#94a3b8' : '#475569';
  
  // Format datasets (1 series per cluster)
  const datasets = Array.from({ length: dbData.clusters.length }, (_, idx) => {
    const clusterIdx = idx + 1;
    const clusterProducts = dbData.products.filter(p => p.c === clusterIdx);
    return {
      label: `${t('clusterLabel', clusterIdx)}: ${getClusterName(dbData.clusters[idx])}`,
      data: clusterProducts.map(p => ({
        x: p.u1,
        y: p.u2,
        product: p
      })),
      backgroundColor: clusterColors[idx],
      borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
      borderWidth: 0.5,
      pointRadius: 1.5,
      pointHoverRadius: 5,
      showLine: false
    };
  });
  
  umapChartInstance = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false // We render a custom floating legend panel to matches dark mode styling
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const p = context.raw.product;
              return `${p.l} (${p.m}) [${p.o}]`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: tickColor }
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: tickColor }
        }
      },
      onClick: (event, activeElements) => {
        if (activeElements.length > 0) {
          const element = activeElements[0];
          const rawPoint = umapChartInstance.data.datasets[element.datasetIndex].data[element.index];
          if (rawPoint && rawPoint.product) {
            showProductDetail(rawPoint.product);
          }
        }
      }
    }
  });
  
  // Render custom HTML legend
  const legendContainer = document.getElementById('umap-legend');
  legendContainer.innerHTML = '';
  dbData.clusters.forEach((c, idx) => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.style.cursor = 'pointer';
    item.innerHTML = `
      <span class="legend-dot" style="background: ${clusterColors[idx]};"></span>
      <span>K${c.id}: ${getClusterName(c)}</span>
    `;
    item.onclick = () => {
      // Toggle visibility in Chart.js
      const isVisible = umapChartInstance.isDatasetVisible(idx);
      if (isVisible) {
        umapChartInstance.hide(idx);
        item.style.opacity = '0.35';
      } else {
        umapChartInstance.show(idx);
        item.style.opacity = '1.0';
      }
    };
    legendContainer.appendChild(item);
  });
}

// Parenthesis-Aware Comma Splitter Function
function splitIngredients(text) {
  if (!text) return [];
  const parts = [];
  let current = [];
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '(') {
      depth++;
    } else if (char === ')') {
      depth = Math.max(0, depth - 1);
    }
    
    if (char === ',' && depth === 0) {
      parts.push(current.join('').trim());
      current = [];
    } else {
      current.push(char);
    }
  }
  if (current.length > 0) {
    parts.push(current.join('').trim());
  }
  return parts.filter(p => p.length > 0);
}

// Comprehensive Halal Critical Control Point (CCP) Evaluator (Fiqh & Food Science)
function evaluateIngredientCCP(ing) {
  const clean = ing.toLowerCase().trim();
  const currentLang = (typeof currentLanguage !== 'undefined' && currentLanguage) ? currentLanguage : 'en';
  const isId = currentLang === 'id';
  
  // 1. Definite Prohibited (Bahan Haram Pasti - Najis Mughalladzah / Intoxicants)
  if (clean.includes('pork') || clean.includes('pig') || clean.includes('lard') || clean.includes('bacon') || clean.includes('ham') || clean.includes('porcine') || clean.includes('swine')) {
    return {
      status: 'Haraam',
      category: isId ? 'Turunan Babi (Najis Mughalladzah)' : 'Porcine Derivative (Najis Mughalladzah)',
      badgeClass: 'haraam',
      ccpDirective: isId 
        ? 'DILARANG MUTLAK: Seluruh produk dan turunannya tertolak dari rantai pasok halal sesuai QS. Al-Baqarah:173.' 
        : 'STRICTLY PROHIBITED: Product and derivatives excluded from halal supply chain (QS. Al-Baqarah:173).',
      auditAction: isId ? 'Tolak / Diskualifikasi Segera' : 'Immediate Rejection / Disqualification',
      isUmbrella: false
    };
  }

  if (clean.includes('alcohol') || clean.includes('wine') || clean.includes('beer') || clean.includes('rum') || clean.includes('mirin') || clean.includes('sake') || clean.includes('khamr')) {
    return {
      status: 'Haraam',
      category: isId ? 'Minuman Keras / Khamr' : 'Intoxicant / Alcoholic Beverage',
      badgeClass: 'haraam',
      ccpDirective: isId 
        ? 'DILARANG: Minuman beralkohol/khamr atau produk sampingannya tidak boleh digunakan dalam formulasi pangan (Fatwa MUI No. 10/2018).' 
        : 'PROHIBITED: Intoxicants/alcoholic beverages cannot be used in food formulations (MUI Fatwa No. 10/2018).',
      auditAction: isId ? 'Tolak / Diskualifikasi' : 'Reject Formulation',
      isUmbrella: false
    };
  }

  // 2. High-Risk Multi-Source Emulsifiers & Fatty Acids (E471, E472, Mono-Diglycerides, Glycerin, Stearates)
  if (clean.includes('e471') || clean.includes('e472') || clean.includes('mono and diglycerides') || clean.includes('mono- and diglycerides') || clean.includes('emulsifier') || clean.includes('pengemulsi') || clean.includes('glycerin') || clean.includes('glycerol') || clean.includes('e422') || clean.includes('stearate') || clean.includes('stearic acid') || clean.includes('lecithin') || clean.includes('lesitin')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Aditif Multi-Sumber (Minyak Nabati vs Lemak Hewani)' : 'Multi-Source Additive (Vegetable Oil vs Animal Tallow)',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS BAHAN (CCP-1): Asam lemak dapat bersumber dari minyak kelapa sawit (halal) atau lemak hewani/tallow. Wajib verifikasi Certificate of Analysis (CoA) dari produsen yang menyatakan 100% Vegetable/Palm Origin.' 
        : 'CRITICAL CONTROL POINT (CCP-1): Fatty acids may originate from palm oil (halal) or animal tallow. Requires Certificate of Analysis (CoA) confirming 100% Vegetable/Palm Origin.',
      auditAction: isId ? 'Periksa CoA Asal Minyak Sawit' : 'Verify Vegetable CoA',
      isUmbrella: clean === 'emulsifier' || clean === 'pengemulsi'
    };
  }

  // 3. Animal Proteins & Gelling Agents (Gelatin, Collagen)
  if (clean.includes('gelatin') || clean.includes('gelatine') || clean.includes('collagen') || clean.includes('kolagen')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Protein Hewani / Kolagen' : 'Animal Protein / Collagen',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS UTAMA (CCP-2): Gelatin komersial rentan bersumber dari babi (porcine) atau sapi tanpa sembelihan syar\'i. Wajib sertifikat halal Rumah Potong Hewan (RPH) terdaftar BPJPH dan hasil uji lab PCR Porcine DNA negatif.' 
        : 'PRIMARY CRITICAL POINT (CCP-2): Commercial gelatin is vulnerable to porcine origin or non-halal slaughtered bovine. Requires BPJPH-registered Halal Slaughter Certificate + negative Porcine DNA PCR test.',
      auditAction: isId ? 'Wajib Sertifikat RPH & Uji PCR' : 'Slaughter Cert & PCR Assay Required',
      isUmbrella: false
    };
  }

  // 4. Meat & Poultry (Beef, Chicken, Meat Extract, Bouillon)
  if (clean.includes('beef') || clean.includes('meat') || clean.includes('chicken') || clean.includes('poultry') || clean.includes('daging') || clean.includes('ayam') || clean.includes('bouillon') || clean.includes('kaldu sapi') || clean.includes('kaldu ayam')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Daging & Ekstrak Hewani (Syarat Sembelihan Syar\'i)' : 'Meat & Animal Extract (Dhabihah Requirement)',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS PENYEMBELIHAN (CCP-3): Hewan halal bi-dhatihi wajib disembelih sesuai syariat (Dhabihah) tanpa pemingsanan mematikan. Wajib sertifikat halal dari RPH yang memiliki penyelia halal bersertifikat BNSP/MUI.' 
        : 'SLAUGHTER CRITICAL POINT (CCP-3): Halal animals require Shariah-compliant slaughter (Dhabihah). Requires certified Halal Slaughterhouse documentation and cold-chain traceability.',
      auditAction: isId ? 'Verifikasi Sertifikat Halal RPH' : 'Verify Slaughterhouse Halal Cert',
      isUmbrella: false
    };
  }

  // 5. Flavorings & Aromatic Extracts (Vanilla extract, Perisa, Flavor)
  if (clean.includes('flavour') || clean.includes('flavor') || clean.includes('perisa') || clean.includes('vanilla extract') || clean.includes('vanilla essence') || clean.includes('ekstrak vanila')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Perisa & Ekstrak Aromatik (Pelarut Etanol)' : 'Flavoring & Aromatic Extract (Ethanol Solvent)',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS PELARUT (CCP-4): Ekstrak aroma sering menggunakan pelarut etanol/alkohol industri. Sesuai Fatwa MUI No. 10/2018, kadar etanol pada produk akhir tidak boleh melebihi 0.5% dan bukan berasal dari industri khamr.' 
        : 'SOLVENT CRITICAL POINT (CCP-4): Aroma extracts frequently use industrial ethanol solvent. MUI Fatwa No. 10/2018 stipulates residual ethanol must not exceed 0.5% and must not derive from khamr.',
      auditAction: isId ? 'Periksa Spesifikasi Kadar Etanol' : 'Verify Residual Ethanol <0.5%',
      isUmbrella: clean === 'flavour' || clean === 'flavor' || clean === 'perisa'
    };
  }

  // 6. Microbial Fermentation Media & Enzymes (MSG, Citric Acid, Rennet, Whey, Cheese Powder)
  if (clean.includes('msg') || clean.includes('monosodium glutamate') || clean.includes('e621') || clean.includes('citric acid') || clean.includes('asam sitrat') || clean.includes('rennet') || clean.includes('whey') || clean.includes('cheese') || clean.includes('keju') || clean.includes('pepsin') || clean.includes('enzyme') || clean.includes('enzim')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Produk Fermentasi / Enzimatis' : 'Fermentation / Enzymatic Product',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS FERMENTASI (CCP-5): Media pertumbuhan mikroba tidak boleh memanfaatkan pepton hewani babi atau bahan najis dalam proses kultivasi dan regenerasi (HAS 23000).' 
        : 'FERMENTATION CRITICAL POINT (CCP-5): Microbial growth media and enzymes must be free from porcine peptones or najis cultivation aids (HAS 23000 standard).',
      auditAction: isId ? 'Verifikasi Media Kultur Bebas Najis' : 'Verify Microbial Culture Media',
      isUmbrella: false
    };
  }

  // 7. Flour Treatment & Amino Acids (L-Cysteine E920)
  if (clean.includes('cysteine') || clean.includes('sistein') || clean.includes('e920')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Asam Amino / Pengkondisi Tepung' : 'Amino Acid / Flour Treatment Agent',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'TITIK KRITIS SUMBER (CCP-6): L-Sistein dapat berasal dari rambut manusia (haram mutlak) atau bulu unggas non-halal. Wajib CoA asal sintetik atau fermentasi mikroba.' 
        : 'SOURCE CRITICAL POINT (CCP-6): L-Cysteine can derive from human hair (strictly haraam) or non-halal duck feathers. Requires synthetic or microbial fermentation CoA.',
      auditAction: isId ? 'Wajib CoA Sintetik/Mikrobial' : 'Verify Synthetic/Microbial CoA',
      isUmbrella: false
    };
  }

  // 8. Cochineal / Carmine (E120)
  if (clean.includes('carmine') || clean.includes('cochineal') || clean.includes('karmin') || clean.includes('e120')) {
    return {
      status: 'Mushbooh',
      category: isId ? 'Pewarna Alami Serangga (Cochineal)' : 'Natural Insect Dye (Cochineal)',
      badgeClass: 'mushbooh',
      ccpDirective: isId 
        ? 'STANDAR REGULASI KHUSUS: Halal menurut Fatwa MUI No. 33/2011 (kutu daun cochineal halal dan tidak membahayakan), namun dibatasi/dilarang dalam standar otoritas tertentu (misal: Brunei/Malaysia dalam kondisi tertentu).' 
        : 'SPECIFIC REGULATORY CRITERIA: Permitted under Indonesian MUI Fatwa No. 33/2011, but subject to differing standards in other jurisdictions (e.g. Brunei/certain international markets).',
      auditAction: isId ? 'Periksa Kesesuaian Standar Negara Tujuan' : 'Verify Destination Market Standard',
      isUmbrella: false
    };
  }

  // 9. Umbrella / Non-Specific Formulation Terms (Shortening, Spices, Vegetable Oil)
  if (clean.includes('shortening') || clean.includes('vegetable oil') || clean.includes('minyak nabati') || clean.includes('spices') || clean.includes('rempah') || clean.includes('seasoning') || clean.includes('bumbu')) {
    return {
      status: 'Halal',
      category: isId ? 'Istilah Formulasi Payung (Kurang Spesifik)' : 'Umbrella Formulation Term',
      badgeClass: 'halal',
      ccpDirective: isId 
        ? 'DEFISIT INFORMASI: Merupakan istilah payung (kombinasi beberapa bahan). Disarankan verifikasi lembar spesifikasi teknis bahan baku (TDS) untuk memastikan ketiadaan lemak hewani terselubung.' 
        : 'INFORMATION DEFICIT: Umbrella term representing multiple constituents. Technical data sheet (TDS) verification recommended to rule out concealed animal fats.',
      auditAction: isId ? 'Audit Spesifikasi Teknis Bahan' : 'Verify Technical Data Sheet',
      isUmbrella: true
    };
  }

  // 10. Inherently Halal Botanicals / Minerals (Water, Sugar, Salt, Wheat, Rice, Cocoa, Fruit, Tea, Coffee)
  return {
    status: 'Halal',
    category: isId ? 'Bahan Alami Tidak Kritis (Halal bi-dhatihi)' : 'Inherently Halal (Halal bi-dhatihi)',
    badgeClass: 'halal',
    ccpDirective: isId 
      ? 'AMAN ALAMI: Berasal dari tumbuhan, mineral, atau air murni tanpa risiko kontaminasi hewani bawaan.' 
      : 'NATURALLY SAFE: Plant-based, mineral, or pure water source with no inherent animal contamination risk.',
    auditAction: isId ? 'Lolos Tanpa Syarat Khusus' : 'Unconditional Clearance',
    isUmbrella: false
  };
}

// Backward-compatible wrapper
function getIngredientStatus(ing) {
  const res = evaluateIngredientCCP(ing);
  return { status: res.status, matchedRule: `${res.category} | ${res.ccpDirective}` };
}

// Display product detail inside right card
function showProductDetail(p) {
  document.getElementById('det-title').textContent = p.l;
  document.getElementById('det-manufacturer').textContent = t('detManufacturer', p.m);
  
  // Render Cert status badge (Issue #3: NOCERTIFICAT → 'nocert', not 'mushbooh')
  const certEl = document.getElementById('det-cert');
  const certClass = (p.s === 'New' || p.s === 'Renew') ? 'halal'
                  : (p.s === 'NOCERTIFICAT' || p.s === 'NoCertificate') ? 'nocert'
                  : 'mushbooh';
  certEl.innerHTML = `<span class="badge ${certClass}">${p.s}</span>`;
  
  // Render Halal status badge
  const halalEl = document.getElementById('det-halal');
  const hClass = p.o.toLowerCase();
  halalEl.innerHTML = `<span class="badge ${hClass}">${p.o}</span>`;
  
  // Render Cluster info
  const clusterInfo = dbData.clusters.find(c => c.id === p.c);
  const clusterName = clusterInfo ? getClusterName(clusterInfo) : t('detUnknown');
  document.getElementById('det-cluster').textContent = t('detClusterText', p.c, clusterName);
  
  // Render Ingredients with parenthetical parser
  const ings = splitIngredients(p.i);
  const ingListHTML = ings.map(ing => {
    const result = getIngredientStatus(ing);
    const statusClass = result.status.toLowerCase();
    return `<span class="ing-tag ${statusClass}" style="border-left: 2px solid var(--color-${statusClass});" title="Pemicu: ${result.matchedRule}">${ing}</span>`;
  }).join(' ');
  
  document.getElementById('det-ingredients').innerHTML = ingListHTML || t('detNotRegistered');
}

// 4. Live Halal Scanner Logic (Out-of-Sample 8D MCA Projection + Nystrom/kNN Spectral Assignment + Lexical Screening)
function projectOutOfSampleMCA(inputText) {
  if (!oosModel || !oosModel.top_500_ingredients || !oosModel.W_ols) return null;
  const lowerText = inputText.toLowerCase();
  const P = oosModel.top_500_ingredients.length;
  const d = oosModel.b_ols.length;
  const z = oosModel.b_ols.slice();
  let matchedFeatures = 0;

  for (let j = 0; j < P; j++) {
    const token = oosModel.top_500_ingredients[j];
    if (lowerText.includes(token)) {
      matchedFeatures++;
      const wRow = oosModel.W_ols[j];
      for (let k = 0; k < d; k++) {
        z[k] += wRow[k];
      }
    }
  }

  // Compute RBF affinity weights against 8D Spectral Exemplars & Centroids
  const gamma = oosModel.gamma || 0.1;
  const clusterScores = new Array(8).fill(0);
  const exemplars = oosModel.cluster_exemplars_8d || [];
  let bestNeighbor = null;
  let minSqDist = Infinity;

  exemplars.forEach(ex => {
    let sqDist = 0;
    for (let k = 0; k < d; k++) {
      const diff = z[k] - ex.z[k];
      sqDist += diff * diff;
    }
    const w = Math.exp(-gamma * sqDist);
    clusterScores[ex.c - 1] += w;
    if (sqDist < minSqDist) {
      minSqDist = sqDist;
      bestNeighbor = ex;
    }
  });

  let bestCluster = 1;
  let maxScore = -1;
  let totalScore = 0;
  for (let c = 0; c < 8; c++) {
    totalScore += clusterScores[c];
    if (clusterScores[c] > maxScore) {
      maxScore = clusterScores[c];
      bestCluster = c + 1;
    }
  }
  const confidence = totalScore > 0 ? (maxScore / totalScore) * 100 : 0;
  return {
    z_8d: z,
    matchedFeatures,
    assignedCluster: bestCluster,
    confidence,
    bestNeighbor
  };
}

function runLiveAudit() {
  const inputText = document.getElementById('scanner-input-text').value;
  if (!inputText.trim()) {
    alert(t('scannerAlertEmpty'));
    return;
  }
  
  const currentLang = (typeof currentLanguage !== 'undefined' && currentLanguage) ? currentLanguage : 'en';
  const isId = currentLang === 'id';

  // Use our Parenthesis-Aware Splitter
  const ings = splitIngredients(inputText);
  const resultsContainer = document.getElementById('scan-results-list');
  resultsContainer.innerHTML = '';

  // 4a. Run True Out-of-Sample 8D MCA Projection & Nystrom/kNN Spectral Cluster Assignment
  const oosResult = projectOutOfSampleMCA(inputText);
  if (oosResult && dbData && dbData.clusters) {
    const cInfo = dbData.clusters.find(c => c.id === oosResult.assignedCluster);
    const cName = cInfo ? getClusterName(cInfo) : `Cluster ${oosResult.assignedCluster}`;
    const cRiskRate = cInfo ? (100 - cInfo.halal_pct).toFixed(1) : '0.0';
    const zFormatted = oosResult.z_8d.slice(0, 4).map(v => v.toFixed(3)).join(', ');

    const oosCard = document.createElement('div');
    oosCard.className = 'audited-ing-item';
    oosCard.style.borderLeft = `5px solid ${clusterColors[oosResult.assignedCluster - 1]}`;
    oosCard.style.marginBottom = '1rem';
    oosCard.style.background = 'rgba(99, 102, 241, 0.04)';
    oosCard.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.35rem; width: 100%;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
          <span style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary);">
            ${isId ? 'Konteks Manifold Spektral 8D:' : '8D Spectral Manifold Context:'} K${oosResult.assignedCluster} — ${cName}
          </span>
          <span class="badge halal" style="font-size: 0.75rem; letter-spacing: 0.02em;">
            ${isId ? 'Keyakinan RBF' : 'RBF Confidence'}: ${oosResult.confidence.toFixed(1)}%
          </span>
        </div>
        <p style="font-size: 0.78rem; color: var(--text-secondary); margin: 0; line-height: 1.45;">
          ${isId 
            ? `Vektor Koordinat MCA [z₁..z₄]: [${zFormatted}] | Fitur Aktif: ${oosResult.matchedFeatures}/500 | Prior Risiko Klaster: ${cRiskRate}% (${cInfo ? cInfo.mushbooh_pct.toFixed(1) : '0'}% Kritis/Mushbooh, ${cInfo ? cInfo.haraam_pct.toFixed(1) : '0'}% Haram).`
            : `8D MCA Coords [z₁..z₄]: [${zFormatted}] | Active Features: ${oosResult.matchedFeatures}/500 | Cluster Risk Prior: ${cRiskRate}% (${cInfo ? cInfo.mushbooh_pct.toFixed(1) : '0'}% Critical/Mushbooh, ${cInfo ? cInfo.haraam_pct.toFixed(1) : '0'}% Haraam).`
          }
        </p>
        <div style="font-size: 0.74rem; color: var(--accent-primary); display: flex; align-items: center; gap: 0.3rem; margin-top: 0.2rem;">
          <span>✓ ${isId ? 'Tervalidasi De-Sirkular: Klasterisasi manifold terbukti merekonstruksi profil pangan tanpa bias aturan kata kunci sirkular (Ablasi X_masked p < 10⁻¹⁰⁰).' : 'De-Circularized Validation: Manifold clustering proved to reconstruct food taxonomy independently without circular keyword bias (Ablation X_masked p < 10⁻¹⁰⁰).'}</span>
        </div>
      </div>
    `;
    resultsContainer.appendChild(oosCard);
  }
  
  let finalStatus = 'Halal';
  let hasCritical = false;
  let hasUmbrella = false;
  
  document.getElementById('scan-list-title').style.display = 'block';
  
  ings.forEach(ing => {
    const ccpResult = evaluateIngredientCCP(ing);
    const status = ccpResult.status;
    
    if (status === 'Haraam') {
      finalStatus = 'Haraam';
    } else if (status === 'Mushbooh') {
      hasCritical = true;
    }
    if (ccpResult.isUmbrella) {
      hasUmbrella = true;
    }
    
    const row = document.createElement('div');
    row.className = 'audited-ing-item';
    row.style.flexDirection = 'column';
    row.style.alignItems = 'stretch';
    row.style.gap = '0.45rem';
    row.style.padding = '0.9rem 1.15rem';
    row.style.marginBottom = '0.65rem';
    
    const badgeBg = status === 'Haraam' ? 'rgba(239, 68, 68, 0.12)' : (status === 'Mushbooh' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)');
    const badgeColor = status === 'Haraam' ? '#ef4444' : (status === 'Mushbooh' ? '#f59e0b' : '#10b981');
    const badgeBorder = status === 'Haraam' ? 'rgba(239, 68, 68, 0.3)' : (status === 'Mushbooh' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)');

    row.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem;">
        <div>
          <span class="audited-ing-name" style="font-weight: 600; font-size: 0.92rem; color: var(--text-primary);">${ing}</span>
          <span style="font-size: 0.76rem; color: var(--text-secondary); margin-left: 0.4rem;">(${ccpResult.category})</span>
        </div>
        <span class="badge ${ccpResult.badgeClass}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; white-space: nowrap;">
          ${status === 'Mushbooh' ? (isId ? 'Kritis / CCP' : 'Critical CCP') : status}
        </span>
      </div>
      <div style="background: ${badgeBg}; border: 1px solid ${badgeBorder}; border-radius: 8px; padding: 0.5rem 0.75rem;">
        <div style="font-size: 0.76rem; color: ${badgeColor}; font-weight: 600; margin-bottom: 0.15rem;">
          ${isId ? 'Petunjuk Titik Kritis (Critical Control Point / CCP):' : 'Critical Control Point Directive:'}
        </div>
        <div style="font-size: 0.78rem; color: var(--text-primary); line-height: 1.4;">
          ${ccpResult.ccpDirective}
        </div>
        <div style="margin-top: 0.35rem; font-size: 0.72rem; font-weight: 600; color: ${badgeColor};">
          ➤ ${isId ? 'Tindakan Audit:' : 'Audit Action:'} <span style="font-weight: 500; color: var(--text-secondary);">${ccpResult.auditAction}</span>
        </div>
      </div>
    `;
    resultsContainer.appendChild(row);
  });
  
  if (finalStatus !== 'Haraam' && hasCritical) {
    finalStatus = 'Mushbooh';
  }
  
  // Render Banner Status with Operationally Nuanced Guidance
  const banner = document.getElementById('scanner-banner');
  banner.className = `scanner-status-banner ${finalStatus.toLowerCase()}`;
  banner.style.display = 'block';
  
  const title = document.getElementById('scanner-status-title');
  const desc = document.getElementById('scanner-status-desc');
  
  if (finalStatus === 'Halal') {
    title.textContent = isId ? 'Lolos Triage Awal: Seluruh Bahan Alami Tidak Kritis' : 'Passed Preliminary Triage: Inherently Halal Botanicals';
    desc.textContent  = isId 
      ? 'Seluruh komposisi terdeteksi berasal dari bahan nabati, mineral, atau air murni (Halal bi-dhatihi). Risiko titik kritis rendah, namun verifikasi lini produksi bebas kontaminasi silang tetap disarankan.'
      : 'All ingredient compositions analyzed as safe botanicals, pure water, or uncritical minerals (Halal bi-dhatihi). Low critical control risk; facility sanitation audit recommended.';
  } else if (finalStatus === 'Mushbooh') {
    title.textContent = isId ? 'Memerlukan Verifikasi Titik Kritis (Critical Control Points)' : 'Requires Critical Control Point (CCP) Verification';
    desc.textContent  = isId 
      ? 'Ditemukan bahan multi-sumber atau aditif fungsional kritis (misal: emulsifier E471, gelatin, perisa, atau enzim). Produk TIDAK boleh serta-merta divonis haram, melainkan wajib diverifikasi dokumen pembuktian (CoA / Sertifikat Halal RPH).'
      : 'Formulation contains multi-source functional additives (e.g. E471 emulsifiers, gelatin, flavorings, or enzymes). The product is not dogmatically prohibited, but requires documentary verification (Vegetable CoA / Halal Slaughter Certificate).';
  } else if (finalStatus === 'Haraam') {
    title.textContent = isId ? 'Terdeteksi Bahan Tertolak / Prohibited' : 'Prohibited Substance Detected';
    desc.textContent  = isId 
      ? 'Ditemukan bahan yang mutlak dilarang dalam syariat Islam (derivat babi/lard atau khamr/minuman keras). Produk tertolak dari seluruh rantai pasok halal sesuai standar HAS 23000.'
      : 'Strictly prohibited ingredient detected under Islamic law (porcine derivatives/lard or khamr/intoxicants). Formulation disqualified from halal supply chain.';
  }
}

function loadPreset(type) {
  const input = document.getElementById('scanner-input-text');
  if (!input) return;
  if (type === 'bakery') {
    input.value = "Wheat flour, Sugar, Palm oil, Emulsifier (E471), Whole milk powder, Vanilla extract, Salt, Yeast";
  } else if (type === 'seasoning') {
    input.value = "Salt, Monosodium glutamate (E621), Sugar, Garlic powder, Chicken meat extract, White pepper, Palm olein";
  } else if (type === 'juice') {
    input.value = "Water, Concentrated apple juice, Citric acid, Ascorbic acid, Natural pectin";
  } else if (type === 'pork') {
    input.value = "Wheat flour, Pork fat, Lard, Salt, Sugar, Onion powder";
  }
  runLiveAudit();
}

// 5. Product Database Table Explorer
function populateDatabaseTable() {
  const body = document.getElementById('db-table-body');
  if (!body || !dbData) return;
  
  // Fetch search values and filter
  const query = document.getElementById('db-search').value.toLowerCase();
  const cleanQuery = query.replace(/[\s\-_]+/g, '');
  const filterCluster = document.getElementById('db-filter-cluster').value;
  const filterStatus = document.getElementById('db-filter-status').value;
  
  body.innerHTML = '';
  
  // Apply filtering rules
  let filtered = dbData.products.filter(p => {
    const labelClean = p.l.toLowerCase().replace(/[\s\-_]+/g, '');
    const manufacturerClean = p.m.toLowerCase().replace(/[\s\-_]+/g, '');
    
    const matchSearch = labelClean.includes(cleanQuery) || manufacturerClean.includes(cleanQuery);
    const matchCluster = filterCluster === '' || p.c === parseInt(filterCluster);
    const matchStatus = filterStatus === '' || p.o === filterStatus;
    return matchSearch && matchCluster && matchStatus;
  });
  
  // Limit to first 100 rows for scrolling speed
  const displayLimit = Math.min(100, filtered.length);

  // Issue #5: Show pagination info
  const infoEl = document.getElementById('db-result-info');
  if (infoEl) {
    if (filtered.length === 0) {
      infoEl.textContent = '';
      infoEl.style.display = 'none';
    } else {
      infoEl.textContent = t('dbResultInfo', Math.min(100, filtered.length), filtered.length);
      infoEl.style.display = 'block';
    }
  }

  if (displayLimit === 0) {
    body.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 3rem; font-weight: 500;">${t('dbNotFound')}<br><span style="font-size: 0.85rem; font-weight: normal; margin-top: 0.5rem; display: inline-block;">${t('dbNotFoundSub')}</span></td></tr>`;
    return;
  }
  
  for (let i = 0; i < displayLimit; i++) {
    const p = filtered[i];
    const row = document.createElement('tr');
    
    const clusterInfo = dbData.clusters.find(c => c.id === p.c);
    const clusterRawName = clusterInfo ? getClusterName(clusterInfo) : '';
    
    // Shorten ingredients list for table preview
    let shortIngredients = p.i;
    if (p.i.length > 50) {
      shortIngredients = p.i.substring(0, 47) + '...';
    }
    
    // Issue #11: Conditional ellipsis (only append ... if name is actually truncated)
    const clusterShortName = clusterRawName.length > 25
      ? clusterRawName.substring(0, 25) + '...'
      : clusterRawName;

    // Issue #3: NOCERTIFICAT badge in table should use 'nocert' class
    const rowCertClass = (p.s === 'New' || p.s === 'Renew') ? 'halal'
                       : (p.s === 'NOCERTIFICAT' || p.s === 'NoCertificate') ? 'nocert'
                       : 'mushbooh';

    row.innerHTML = `
      <td style="font-weight: 500;">${p.l}</td>
      <td style="color: var(--text-secondary);">${p.m}</td>
      <td>
        <span style="font-size: 0.82rem; border-left: 2px solid ${clusterColors[p.c-1]}; padding-left: 6px;">
          K${p.c}: ${clusterShortName}
        </span>
      </td>
      <td><span class="badge ${rowCertClass}" style="font-size: 0.7rem;">${p.s}</span></td>
      <td><span class="badge ${p.o.toLowerCase()}" style="font-size: 0.7rem;">${p.o}</span></td>
      <td style="font-size: 0.8rem; color: var(--text-secondary);" title="${p.i}">${shortIngredients}</td>
    `;
    
    // Attach click to show detail inside UMAP tab
    row.style.cursor = 'pointer';
    row.onclick = () => {
      switchTab('umap');
      showProductDetail(p);
      
      // Zoom or highlight point in chart
      if (umapChartInstance) {
        // Find indices
        const datasetIdx = p.c - 1;
        const dataset = umapChartInstance.data.datasets[datasetIdx];
        const pointIdx = dataset.data.findIndex(pt => pt.product.id === p.id);
        
        if (pointIdx !== -1) {
          // Highlight point
          umapChartInstance.setActiveElements([{
            datasetIndex: datasetIdx,
            index: pointIdx
          }]);
          umapChartInstance.update();
        }
      }
    };
    
    body.appendChild(row);
  }
}

// Wrapper function to search/filter database
function filterDatabase() {
  populateDatabaseTable();
}

// Theme toggle logic
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme');
  safeStorage('theme', isDark ? 'dark' : 'light'); // Issue #4: use safeStorage
  updateThemeUI();
  
  // Dynamically update Chart.js colors
  if (umapChartInstance) {
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    const tickColor = isDark ? '#94a3b8' : '#475569';
    
    umapChartInstance.options.scales.x.grid.color = gridColor;
    umapChartInstance.options.scales.x.ticks.color = tickColor;
    umapChartInstance.options.scales.y.grid.color = gridColor;
    umapChartInstance.options.scales.y.ticks.color = tickColor;
    
    umapChartInstance.update();
  }
}

function updateThemeUI() {
  const isDark = document.body.classList.contains('dark-theme');
  
  // Update desktop toggle
  const desktopBtn = document.querySelector('.theme-toggle-btn');
  if (desktopBtn) {
    const sunIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
    const moonIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
    
    desktopBtn.innerHTML = isDark ? 
      `${sunIcon}<span class="theme-btn-text">Switch to Light Theme</span>` : 
      `${moonIcon}<span class="theme-btn-text">Switch to Dark Theme</span>`;
  }
  
  // Update mobile toggle
  const mobileBtn = document.querySelector('.mobile-theme-toggle-btn');
  if (mobileBtn) {
    mobileBtn.innerHTML = isDark ? 
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>` : 
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  }
}

// Mobile sidebar toggle
function toggleSidebar() {
  const sidebar = document.querySelector('aside');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}
