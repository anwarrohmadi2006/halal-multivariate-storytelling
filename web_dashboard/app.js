// Global database holder
let dbData = null;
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

// Comprehensive Halal Audit Rule Matcher (Fikih & Sains)
function getIngredientStatus(ing) {
  const clean = ing.toLowerCase().trim();
  
  // 1. Direct match in the database status rules
  for (let rule in dbData.status_rules) {
    if (rule === clean || clean === rule.replace(/_/g, ' ')) {
      return { status: dbData.status_rules[rule], matchedRule: rule.replace(/_/g, ' ').toUpperCase() };
    }
  }
  
  // 2. Specific override rules for high-risk halal targets
  if (clean.includes('pork') || clean.includes('pig') || clean.includes('lard') || clean.includes('bacon') || clean.includes('ham') || clean.includes('e120') || clean.includes('carmine') || clean.includes('cochineal') || clean.includes('karmin')) {
    if (clean.includes('e120') || clean.includes('carmine') || clean.includes('cochineal') || clean.includes('karmin')) {
      return { status: 'Haraam', matchedRule: t('ruleCarmine') };
    }
    return { status: 'Haraam', matchedRule: t('rulePork') };
  }
  
  if (clean.includes('beef') || clean.includes('meat') || clean.includes('chicken') || clean.includes('poultry') || clean.includes('animal') || clean.includes('gelatin') || /\bwhey\b/.test(clean) || clean.includes('cheese') || clean.includes('rennet')) {
    return { status: 'Mushbooh', matchedRule: t('ruleAnimal') };
  }
  
  if (clean.includes('flavour') || clean.includes('flavor') || clean.includes('perisa') || clean === 'vanilla extract' || clean.includes('vanilla essence')) {
    return { status: 'Mushbooh', matchedRule: t('ruleFlavour') };
  }

  if (clean.includes('emulsifier') || clean.includes('pengemulsi') || clean.includes('e471') || clean.includes('mono and diglycerides') || clean.includes('lecithin') || clean.includes('lesitin')) {
    return { status: 'Mushbooh', matchedRule: t('ruleEmulsifier') };
  }
  
  // 3. Scan for any sub-tokens inside parentheses (recursive evaluation)
  const parenMatch = clean.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const subText = parenMatch[1];
    const subIngs = splitIngredients(subText);
    let worst = { status: 'Halal', matchedRule: null };
    for (let sub of subIngs) {
      const subRes = getIngredientStatus(sub);
      if (subRes.status === 'Haraam') {
        return { status: 'Haraam', matchedRule: t('ruleParenAnimal', subRes.matchedRule) };
      } else if (subRes.status === 'Mushbooh') {
        worst = { status: 'Mushbooh', matchedRule: t('ruleParenAnimal', subRes.matchedRule) };
      }
    }
    if (worst.status !== 'Halal') return worst;
  }
  
  // 4. Default to Halal for typical botanical/mineral items
  return { status: 'Halal', matchedRule: t('ruleDefault') };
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

// 4. Live Halal Scanner Logic
function runLiveAudit() {
  const inputText = document.getElementById('scanner-input-text').value;
  if (!inputText.trim()) {
    alert(t('scannerAlertEmpty'));
    return;
  }
  
  // Use our Parenthesis-Aware Splitter
  const ings = splitIngredients(inputText);
  const resultsContainer = document.getElementById('scan-results-list');
  resultsContainer.innerHTML = '';
  
  let finalStatus = 'Halal';
  let hasMushbooh = false;
  
  document.getElementById('scan-list-title').style.display = 'block';
  
  ings.forEach(ing => {
    const result = getIngredientStatus(ing);
    const status = result.status;
    const rule = result.matchedRule;
    
    if (status === 'Haraam') {
      finalStatus = 'Haraam';
    } else if (status === 'Mushbooh') {
      hasMushbooh = true;
    }
    
    const row = document.createElement('div');
    row.className = 'audited-ing-item';
    row.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.25rem;">
        <span class="audited-ing-name" style="font-weight: 500;">${ing}</span>
        <span style="font-size: 0.72rem; color: var(--text-muted);">${rule}</span>
      </div>
      <span class="badge ${status.toLowerCase()}">${status}</span>
    `;
    resultsContainer.appendChild(row);
  });
  
  if (finalStatus !== 'Haraam' && hasMushbooh) {
    finalStatus = 'Mushbooh';
  }
  
  // Render Banner Status
  const banner = document.getElementById('scanner-banner');
  banner.className = `scanner-status-banner ${finalStatus.toLowerCase()}`;
  banner.style.display = 'block';
  
  const title = document.getElementById('scanner-status-title');
  const desc = document.getElementById('scanner-status-desc');
  
  if (finalStatus === 'Halal') {
    title.textContent = t('scannerHalal');
    desc.textContent  = t('scannerHalalDesc');
  } else if (finalStatus === 'Mushbooh') {
    title.textContent = t('scannerMushbooh');
    desc.textContent  = t('scannerMushboohDesc');
  } else if (finalStatus === 'Haraam') {
    title.textContent = t('scannerHaraam');
    desc.textContent  = t('scannerHaraamDesc');
  }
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
