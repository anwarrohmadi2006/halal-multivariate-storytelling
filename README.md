# NAVIGASI INTEGRITAS HALAL: PEMETAAN KOMPOSISI PANGAN RIIL MENGGUNAKAN MULTIPLE CORRESPONDENCE ANALYSIS (MCA) DAN SPARSE RBF SPECTRAL CLUSTERING

**Live Web Dashboard:** [https://halal-analyzer.pages.dev](https://halal-analyzer.pages.dev)
**GitHub Repository:** [https://github.com/anwarrohmadi2006/halal-multivariate-analysis](https://github.com/anwarrohmadi2006/halal-multivariate-analysis)

Repositori ini memuat seluruh kode sumber (*source code*), himpunan data (*dataset*), serta modul interaktif yang ditujukan untuk keperluan pemenuhan **Tugas Akhir Mata Kuliah Analisis Multivariat**. Proyek ini mengimplementasikan pendekatan statistika multivariat guna memetakan pola keterkaitan (ko-kemunculan) komposisi bahan pangan komersial.

## 1. Ringkasan Abstrak
Pendekatan klasterisasi K-Means konvensional memiliki kelemahan dalam menangani data biner karena cenderung mengelompokkan data dalam bentuk sferis (*spherical*), yang berpotensi memotong struktur topologi data kontinu (*manifold*) dari resep bahan pangan. Penelitian ini mengatasi keterbatasan tersebut dengan mengintegrasikan **Multiple Correspondence Analysis (MCA)** untuk pereduksian dimensi data biner dan **Spectral Clustering (berbasis RBF Sparse KNN Graph)**. Hasil pengelompokan divalidasi dan divisualisasikan melalui purwarupa **Dasbor Web Interaktif**, yang juga berfungsi sebagai sistem pemindai komposisi halal (*Live Halal Ingredient Scanner*) secara waktu nyata.

---

## 2. Persyaratan Lingkungan Pengembangan (*Prerequisites*)
Kompilasi dan eksekusi program membutuhkan instalasi **Python 3.9** atau versi yang lebih baru (direkomendasikan Python 3.10 atau 3.11).

Prosedur instalasi dependensi:
1. Buka *Terminal* atau *Command Prompt* dan arahkan pada direktori utama repositori ini.
2. Jalankan perintah instalasi berikut menggunakan manajer paket `pip`:
   ```bash
   pip install -r requirements.txt
   ```

---

## 3. Prosedur Pengujian Sistem (Tahapan Analisis Data)
Bagian ini merupakan panduan teknis yang disusun bagi tenaga pendidik atau penguji untuk melakukan replikasi dan validasi terhadap seluruh jalur pemrosesan (*pipeline*) penelitian secara komprehensif.

### Tahap 3.1: Ekstraksi Data Mentah (*Data Extraction*)
Himpunan data primer bersumber dari **LOD Halal (Linked Open Data)** pada repositori Zenodo (Record 4099125). Berkas asli dengan nama `lodhalalturtle.ttl` (~39 MB) telah dilampirkan dalam direktori `data/raw/` guna memfasilitasi pemrosesan langsung.
*(Catatan: Verifikasi pengunduhan otomatis dari Zenodo dapat diuji melalui eksekusi berkas `scripts/download_zenodo_data.py`).*

Langkah pertama difokuskan pada ekstraksi format *RDF Turtle* menjadi format tabular (*CSV*) untuk keperluan analisis multivariat.
Eksekusi perintah berikut:
```bash
python scripts/extract_data.py
```
**Luaran Tahap 3.1:** 
Sistem akan mengekstraksi graf `lodhalalturtle.ttl` melalui reguler ekspresi semantik, menyaring entri produk yang memuat kelengkapan data komposisi (*ingredients*), serta menghasilkan berkas `data/processed/halal_products_tabular.csv` yang memuat $N = 15.739$ entri produk terverifikasi.

---

### Tahap 3.2: Binerisasi, Reduksi Dimensi, dan Klasterisasi Spektral (*Modeling*)
Tahapan ini merupakan proses inti analisis komputasional. Dimensi matriks komposisi bahan pangan akan direduksi menjadi 500 fitur utama, ditransformasikan menjadi matriks biner, dan diproyeksikan melalui dekomposisi **MCA 8 Dimensi** (dengan penerapan koreksi signifikansi *Greenacre*).
Eksekusi perintah berikut:
```bash
python scripts/run_modeling.py
```
**Luaran Tahap 3.2:** 
- Komputasi algoritma *K-Means Clustering* sebagai model pembanding (*baseline*) dan *Spectral Clustering* pada struktur graf KNN.
- Penyimpanan koordinat dan label klaster produk pada `product_spectral_clusters.csv`.
- Eksekusi algoritma UMAP guna menghasilkan visualisasi komparatif dua dimensi (`kmeans_vs_spectral_comparison.png` dan `mca_spectral_plot.png`) yang tersimpan di direktori utama.

*(Catatan: Untuk mengkaji pengujian evaluasi metrik dalam penentuan parameter $K=8$, silakan jalankan perintah `python scripts/run_evaluation_tuning.py`. Perintah ini akan mencetak hasil kalkulasi 8 metrik validasi dan mengekspor kurva evaluasi pada berkas `spectral_k_range_evaluation.png`).*

---

### Tahap 3.3: Pembangkitan Data Dasbor (*Web Data Generation*)
Skrip pada tahap ini berfungsi mengambil hasil komputasi model dari Tahap 3.2 dan melakukan kompresi ke dalam format struktur data **JSON** dan **MessagePack**. Optimasi ini krusial untuk memastikan kinerja pemuatan (*loading time*) antarmuka web yang efisien.
Eksekusi perintah berikut:
```bash
python web_dashboard/generate_web_data.py
```
**Luaran Tahap 3.3:** 
Direktori `web_dashboard/data/` akan diperbarui dengan berkas luaran akhir `products_data.json` dan `products_data.msgpack`.

---

### Tahap 3.4: Simulasi Implementasi (*Deployment & Live Testing*)
Versi final dari Dasbor Web Interaktif telah dipublikasikan secara publik menggunakan infrastruktur **Cloudflare Pages** dan dapat diakses langsung tanpa proses kompilasi melalui tautan berikut:
**[https://halal-analyzer.pages.dev](https://halal-analyzer.pages.dev)**

Apabila penguji ingin melakukan simulasi peluncuran secara lokal (*localhost*) guna memvalidasi arsitektur *Static Site Generation* (HTML/JS murni), eksekusi peladen web lokal (*local web server*) sangat diwajibkan untuk menghindari restriksi keamanan *Cross-Origin Resource Sharing (CORS)* pada peramban.
Eksekusi perintah berikut:
```bash
python -m http.server 8000 --directory web_dashboard
```
**Luaran Tahap 3.4:** 
Kompilator Python akan menginisiasi peladen HTTP lokal pada porta **8000**.
Tautan akses pengujian: **[http://localhost:8000](http://localhost:8000)**

**Modul Pengujian Fungsionalitas:**
1. **Eksplorasi Topologi UMAP 2D:** Melalui menu *UMAP Explorer*, pengguna dapat melakukan interaksi kursor (*hovering*) pada titik sebaran data untuk meninjau detail komposisi bahan. Hal ini membuktikan efektivitas proyeksi struktur data riil yang nonlinear.
2. **Sistem Pemindai (*Live Scanner*):** Masukkan senarai komposisi kritis, contohnya: `"sugar, gelatin, e120 (carmine), water, e471"`. Algoritma sistem akan mendeteksi `carmine` sebagai *Haraam* dan `gelatin` sebagai *Mushbooh*, disertai anotasi justifikasi. Sistem juga telah dilengkapi metode kompensasi kesalahan (*error handling*) yang melabeli bahan di luar pustaka sebagai entitas **"Tidak Ditemukan"**.

---

## 4. Struktur Repositori
- `data/raw/` - Memuat himpunan data mentah (format `.ttl`).
- `data/processed/` - Direktori luaran untuk data tabular dan koordinat hasil klasterisasi.
- `src/` - Memuat kode sumber modular untuk evaluasi algoritma, klasifikasi justifikasi halal, ekstraktor teks, pemodelan MCA, dan proyeksi UMAP.
- `scripts/` - Skrip operasional berbasis *Command Line Interface (CLI)* (`extract_data.py`, `run_modeling.py`, `run_evaluation_tuning.py`).
- `web_dashboard/` - Direktori arsip web statis (HTML, JavaScript, CSS) pembentuk antarmuka dasbor.
- `reports/` - Direktori dokumen laporan akademik dan grafik landasan penentuan parameter analisis.
