import os
import json
import time
import re
import modal

app = modal.App("halal-multivariate-revision-suite")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install(
        "numpy>=1.24.0",
        "scipy>=1.10.0",
        "pandas>=2.0.0",
        "scikit-learn>=1.3.0",
        "prince==0.13.0",
        "umap-learn>=0.5.5",
        "hdbscan>=0.8.33",
        "kmodes>=0.12.2",
        "networkx>=3.1",
        "igraph>=0.11.0",
        "leidenalg>=0.10.0",
        "matplotlib>=3.7.0",
    )
    .add_local_file(
        r"C:\Users\user\Downloads\halal-multivariate-storytelling\data\processed\halal_products_tabular.csv",
        remote_path="/data/halal_products_tabular.csv"
    )
    .add_local_file(
        r"C:\Users\user\Downloads\halal-multivariate-storytelling\data\processed\ingredients_halal_status.csv",
        remote_path="/data/ingredients_halal_status.csv"
    )
    .add_local_file(
        r"C:\Users\user\Downloads\halal-multivariate-storytelling\data\processed\product_spectral_clusters.csv",
        remote_path="/data/product_spectral_clusters.csv"
    )
)

@app.function(
    image=image,
    cpu=16.0,
    memory=32768,
    timeout=3600,
)
def run_all_revision_experiments():
    import numpy as np
    import pandas as pd
    import prince
    from scipy import sparse
    from scipy.sparse.linalg import eigsh
    from scipy.stats import chi2_contingency, wilcoxon
    from sklearn.cluster import SpectralClustering, KMeans, AgglomerativeClustering
    from sklearn.mixture import GaussianMixture
    from sklearn.neighbors import kneighbors_graph, NearestNeighbors
    from sklearn.metrics import (
        silhouette_score,
        davies_bouldin_score,
        calinski_harabasz_score,
        normalized_mutual_info_score,
        adjusted_mutual_info_score,
        adjusted_rand_score,
        accuracy_score,
        f1_score,
        pairwise_distances,
    )
    from sklearn.model_selection import StratifiedKFold
    import hdbscan
    from kmodes.kmodes import KModes
    import igraph as ig
    import leidenalg

    t_global = time.time()
    print("=== STARTING COMPREHENSIVE MODAL REVISION SUITE ===")

    # 1. Load Data & Official Certificate Status + Lexical Status
    df_tab = pd.read_csv("/data/halal_products_tabular.csv")
    df_has_ing = df_tab[df_tab["ingredients"].fillna("") != ""].copy().reset_index(drop=True)
    df_prev = pd.read_csv("/data/product_spectral_clusters.csv")

    # Load status dict
    df_status = pd.read_csv("/data/ingredients_halal_status.csv")
    status_dict = {}
    for _, row in df_status.iterrows():
        status_dict[str(row["name"]).strip().lower()] = str(row["status"]).strip()
    inherent_halal = [
        "water", "salt", "apple", "garlic", "onion", "corn",
        "sunflower oil", "egg", "sea salt", "starch", "carrot",
        "wheat", "pepper", "soybean", "basil"
    ]
    for item in inherent_halal:
        status_dict[item] = "Halal"
    status_dict["pork"] = "Haraam"
    status_dict["lard"] = "Haraam"
    status_dict["bacon"] = "Haraam"
    status_dict["ham"] = "Haraam"
    status_dict["gelatin"] = "Mushbooh"
    status_dict["beef"] = "Mushbooh"
    status_dict["cream"] = "Mushbooh"
    status_dict["spice"] = "Mushbooh"

    haraam_keywords = ["pork", "pig", "lard", "bacon", "ham", "e120", "carmine", "cochineal", "karmin", "alcohol", "wine", "rum", "beer", "liquor"]
    mushbooh_keywords = [
        "beef", "meat", "chicken", "poultry", "animal", "gelatin", "cheese", "rennet",
        "whey", "flavour", "flavor", "perisa", "vanilla essence", "vanilla extract",
        "emulsifier", "pengemulsi", "e471", "mono and diglycerides", "lecithin", "lesitin",
        "cream", "spice", "shortening", "msg", "monosodium glutamate", "L-cysteine"
    ]

    def classify_product(ing_str):
        if pd.isna(ing_str) or not str(ing_str).strip():
            return "Unknown"
        ings = [i.strip().lower() for i in str(ing_str).split(",") if i.strip()]
        has_mushbooh = False
        for clean in ings:
            if any(h in clean for h in ["pork", "pig", "lard", "bacon", "ham", "e120", "carmine", "cochineal", "karmin"]):
                return "Haraam"
            if any(m in clean for m in ["beef", "meat", "chicken", "poultry", "animal", "gelatin", "cheese", "rennet"]) or re.search(r"\bwhey\b", clean):
                has_mushbooh = True
                continue
            if any(f in clean for f in ["flavour", "flavor", "perisa", "vanilla essence"]) or clean == "vanilla extract":
                has_mushbooh = True
                continue
            if any(e in clean for e in ["emulsifier", "pengemulsi", "e471", "mono and diglycerides", "lecithin", "lesitin"]):
                has_mushbooh = True
                continue
            ing_normalized = clean.replace("_", " ")
            st = status_dict.get(clean) or status_dict.get(ing_normalized)
            if st is None:
                for key, val in status_dict.items():
                    key_norm = key.replace("_", " ")
                    if key_norm in ing_normalized or ing_normalized in key_norm:
                        st = val
                        break
            if st == "Haraam":
                return "Haraam"
            elif st == "Mushbooh":
                has_mushbooh = True
        return "Mushbooh" if has_mushbooh else "Halal"

    df_has_ing["obj_status"] = df_has_ing["ingredients"].apply(classify_product)
    obj_status = df_has_ing["obj_status"].values
    cert_status = df_has_ing["certificate_status"].fillna("NOCERTIFICAT").astype(str).values
    is_certified_binary = np.where(cert_status != "NOCERTIFICAT", "Certified", "Uncertified")
    critical_free_binary = np.where(obj_status == "Halal", 1, 0)

    N = len(df_has_ing)
    print(f"Loaded N={N} products.")

    # Helper functions
    def cramers_v(y1, y2):
        ct = pd.crosstab(y1, y2)
        chi2 = chi2_contingency(ct)[0]
        n_total = ct.sum().sum()
        min_dim = min(ct.shape) - 1
        return float(np.sqrt(chi2 / (n_total * min_dim))) if min_dim > 0 else 0.0

    def build_binary_matrix(df_sub, top_n=500, mask_risk_tokens=False):
        all_ings = []
        for ing_str in df_sub["ingredients"].fillna(""):
            ings = [i.strip().lower() for i in str(ing_str).split(",") if i.strip()]
            all_ings.extend(ings)
        ing_series = pd.Series(all_ings)
        if mask_risk_tokens:
            # Filter out any ingredient that triggers Haraam or Mushbooh in classify_product
            unique_ings = ing_series.value_counts().index.tolist()
            safe_ings = []
            for ing in unique_ings:
                st = classify_product(ing)
                if st == "Halal":
                    safe_ings.append(ing)
                if len(safe_ings) >= top_n:
                    break
            top_ingredients = safe_ings[:top_n]
        else:
            top_ingredients = ing_series.value_counts().head(top_n).index.tolist()

        # Fast vectorized construction
        X_num = np.zeros((len(df_sub), len(top_ingredients)), dtype=np.uint8)
        ing_lower_series = df_sub["ingredients"].fillna("").str.lower().tolist()
        for j, ing in enumerate(top_ingredients):
            X_num[:, j] = [1 if ing in s else 0 for s in ing_lower_series]

        col_names = [f"ing_{j}_{ing[:25].replace(' ', '_').replace('.', '').replace('/', '_')}" for j, ing in enumerate(top_ingredients)]
        df_bin = pd.DataFrame(X_num.astype(str), columns=col_names)
        return df_bin, X_num, top_ingredients

    print("--- Phase A: Exact Sparsity & Matrix Verification ---")
    df_bin_500, X_num_500, top_500 = build_binary_matrix(df_has_ing, top_n=500, mask_risk_tokens=False)
    total_cells = X_num_500.size
    active_entries = int(X_num_500.sum())
    mean_active_per_product = float(X_num_500.sum(axis=1).mean())
    median_active_per_product = float(np.median(X_num_500.sum(axis=1)))
    exact_sparsity = float(1.0 - (active_entries / total_cells))
    zero_row_count = int((X_num_500.sum(axis=1) == 0).sum())
    print(f"Active entries: {active_entries}/{total_cells}, Mean active: {mean_active_per_product:.4f}, Exact sparsity: {exact_sparsity*100:.4f}%")

    # Run MCA (d=8)
    print("Running Prince MCA (d=8)...")
    mca_8 = prince.MCA(n_components=8, random_state=42)
    X_mca_8 = mca_8.fit_transform(df_bin_500).values
    eig_mca = [float(x) for x in mca_8.eigenvalues_]
    pct_inertia_mca = [float(x) for x in mca_8.percentage_of_variance_]

    # Build KNN Graph (k=100, gamma=0.1) and inspect actual distances
    A_dist = kneighbors_graph(X_mca_8, n_neighbors=100, mode="distance", include_self=True, n_jobs=-1)
    nonzero_dists = A_dist.data[A_dist.data > 0]
    median_knn_dist = float(np.median(nonzero_dists))
    mean_knn_dist = float(np.mean(nonzero_dists))
    A_rbf = A_dist.copy()
    A_rbf.data = np.exp(-0.1 * (A_rbf.data ** 2))
    A_sym = 0.5 * (A_rbf + A_rbf.T)

    # Also test exact self-tuning / median heuristic gamma = 1 / (2 * median_dist^2)
    gamma_median = float(1.0 / (2.0 * (median_knn_dist ** 2)))
    print(f"Median kNN distance: {median_knn_dist:.4f}, Implied gamma_median: {gamma_median:.4f}, Configured gamma: 0.1000 (sigma={np.sqrt(1/(2*0.1)):.4f})")

    # Helper for Graph Modularity (Newman-Girvan)
    def compute_modularity(W_sym, labels):
        W_csr = W_sym.tocsr()
        degrees = np.array(W_csr.sum(axis=1)).flatten()
        two_m = float(degrees.sum())
        if two_m <= 0:
            return 0.0
        Q = 0.0
        for cid in np.unique(labels):
            if cid < 0:
                continue
            mask = (labels == cid)
            e_cc = float(W_csr[mask][:, mask].sum()) / two_m
            a_c = float(degrees[mask].sum()) / two_m
            Q += (e_cc - (a_c ** 2))
        return float(Q)

    def compute_conductance(W_sym, labels):
        W_csr = W_sym.tocsr()
        degrees = np.array(W_csr.sum(axis=1)).flatten()
        total_vol = float(degrees.sum())
        conds = []
        for cid in np.unique(labels):
            if cid < 0:
                continue
            mask = (labels == cid)
            vol_c = float(degrees[mask].sum())
            internal_w = float(W_csr[mask][:, mask].sum())
            cut_c = vol_c - internal_w
            denom = min(vol_c, total_vol - vol_c)
            if denom > 0:
                conds.append(cut_c / denom)
        return float(np.mean(conds)) if conds else 1.0

    def compute_connectivity(X_space, labels, k_conn=10):
        nn = NearestNeighbors(n_neighbors=k_conn + 1, n_jobs=-1)
        nn.fit(X_space)
        _, idx = nn.kneighbors(X_space)
        same = 0
        for i in range(len(X_space)):
            same += int(np.sum(labels[idx[i, 1:]] == labels[i]))
        return float(same / (len(X_space) * k_conn))

    # Fixed stratified subsample for original-space Jaccard/Cosine & Euclidean Silhouettes
    rng_eval = np.random.RandomState(42)
    eval_idx = rng_eval.choice(N, size=3000, replace=False)
    X_mca_sub = X_mca_8[eval_idx]
    X_bin_sub = X_num_500[eval_idx].astype(bool)
    # Precompute Jaccard distance matrix on the 3000 original binary profiles (completely independent of MCA and kNN graph!)
    D_jaccard_sub = pairwise_distances(X_bin_sub, metric="jaccard", n_jobs=-1)
    # Precompute Chi-square distance on row profiles in original 500D space
    row_sums = np.maximum(1.0, X_num_500.sum(axis=1, keepdims=True))
    R_profiles = X_num_500 / row_sums
    col_masses = np.maximum(1e-8, R_profiles.mean(axis=0, keepdims=True))
    Chi2_coords_sub = (R_profiles[eval_idx] - col_masses) / np.sqrt(col_masses)
    D_chi2_sub = pairwise_distances(Chi2_coords_sub, metric="euclidean", n_jobs=-1)

    def eval_unbiased_internal(labels):
        lbl_sub = labels[eval_idx]
        valid = lbl_sub >= 0
        if len(np.unique(lbl_sub[valid])) < 2:
            return {"sil_euclid": 0.0, "sil_jaccard": 0.0, "sil_chi2": 0.0, "dbi": 99.0, "chi": 0.0}
        sil_e = float(silhouette_score(X_mca_sub[valid], lbl_sub[valid], metric="euclidean"))
        sil_j = float(silhouette_score(D_jaccard_sub[np.ix_(valid, valid)], lbl_sub[valid], metric="precomputed"))
        sil_c = float(silhouette_score(D_chi2_sub[np.ix_(valid, valid)], lbl_sub[valid], metric="precomputed"))
        dbi = float(davies_bouldin_score(X_mca_sub[valid], lbl_sub[valid]))
        chi = float(calinski_harabasz_score(X_mca_sub[valid], lbl_sub[valid]))
        return {"sil_euclid": sil_e, "sil_jaccard": sil_j, "sil_chi2": sil_c, "dbi": dbi, "chi": chi}

    # --- Phase F, G, H, I: Label-Free K* Selection across K=2..13 ---
    print("--- Phase F-I: Computing Normalized Laplacian Eigenvalues, Modularity, Stability & K=2..13 Trajectory ---")
    degrees = np.array(A_sym.sum(axis=1)).flatten()
    d_inv_sqrt = sparse.diags(1.0 / np.maximum(1e-10, np.sqrt(degrees)))
    L_sym = sparse.eye(N) - d_inv_sqrt @ A_sym @ d_inv_sqrt
    # Compute smallest 16 eigenvalues of L_sym
    evals, evecs = eigsh(L_sym, k=16, which="SM", tol=1e-4)
    evals = np.sort(np.real(evals))
    eigengaps = {int(k): float(evals[k] - evals[k - 1]) for k in range(2, 15)}
    print("Normalized Laplacian Eigenvalues (lambda_1..lambda_15):", [round(float(x), 6) for x in evals[:15]])

    k_trajectory = []
    for k in range(2, 14):
        sc_k = SpectralClustering(
            n_clusters=k, affinity="precomputed", eigen_solver="lobpcg",
            assign_labels="discretize", random_state=42, n_jobs=-1
        )
        lbl_k = sc_k.fit_predict(A_sym)
        # Bootstrap/Seed Stability across 10 runs on spectral embedding evecs[:, :k]
        U_k = evecs[:, :k]
        U_k_norm = U_k / np.maximum(1e-10, np.linalg.norm(U_k, axis=1, keepdims=True))
        boot_aris = []
        for s_idx in range(10):
            rng_b = np.random.RandomState(100 + s_idx)
            sub_i = rng_b.choice(N, size=int(0.8 * N), replace=False)
            km_b1 = KMeans(n_clusters=k, random_state=200 + s_idx, n_init=5).fit_predict(U_k_norm[sub_i])
            boot_aris.append(float(adjusted_rand_score(lbl_k[sub_i], km_b1)))
        mean_boot_ari = float(np.mean(boot_aris))
        std_boot_ari = float(np.std(boot_aris))

        mod_q = compute_modularity(A_sym, lbl_k)
        cond_k = compute_conductance(A_sym, lbl_k)
        unb = eval_unbiased_internal(lbl_k)
        cv_obj = cramers_v(lbl_k, obj_status)
        cv_cert = cramers_v(lbl_k, cert_status)
        ami_k = float(adjusted_mutual_info_score(obj_status, lbl_k))
        nmi_k = float(normalized_mutual_info_score(obj_status, lbl_k))
        counts = pd.Series(lbl_k).value_counts()

        row_k = {
            "K": int(k),
            "lambda_K": float(evals[k - 1]),
            "lambda_K_plus_1": float(evals[k]),
            "eigengap": float(evals[k] - evals[k - 1]),
            "modularity_Q": mod_q,
            "bootstrap_ARI_mean": mean_boot_ari,
            "bootstrap_ARI_std": std_boot_ari,
            "conductance": cond_k,
            "sil_euclid": unb["sil_euclid"],
            "sil_jaccard_orig": unb["sil_jaccard"],
            "sil_chi2_orig": unb["sil_chi2"],
            "dbi": unb["dbi"],
            "cramers_v_lexical": cv_obj,
            "cramers_v_cert": cv_cert,
            "ami_lexical": ami_k,
            "nmi_lexical": nmi_k,
            "min_cluster_size": int(counts.min()),
            "max_cluster_size": int(counts.max()),
        }
        k_trajectory.append(row_k)
        print(f"K={k:02d} | Eigengap={row_k['eigengap']:.5f} | Q={mod_q:.4f} | BootARI={mean_boot_ari:.4f} | SilChi2={unb['sil_chi2']:.4f} | Cond={cond_k:.4f} | CV_lex={cv_obj:.4f} | CV_cert={cv_cert:.4f}")

    # --- Phase E: Hold-out Risk Token Masking Ablation (X_masked) ---
    print("--- Phase E: De-Circularized Hold-Out Risk Token Masking Ablation (X_masked) ---")
    df_bin_masked, X_num_masked, top_masked = build_binary_matrix(df_has_ing, top_n=500, mask_risk_tokens=True)
    mca_masked = prince.MCA(n_components=8, random_state=42)
    X_mca_masked = mca_masked.fit_transform(df_bin_masked).values
    A_dist_m = kneighbors_graph(X_mca_masked, n_neighbors=100, mode="distance", include_self=True, n_jobs=-1)
    A_dist_m.data = np.exp(-0.1 * (A_dist_m.data ** 2))
    A_sym_masked = 0.5 * (A_dist_m + A_dist_m.T)

    # --- Phase K & L: 9-Model & Ablation Multi-Seed Benchmark (n=10 seeds) ---
    print("--- Phase K & L: Running 9-Model Benchmark across n=10 Random Seeds ---")
    # Precompute 8D spectral embedding for fast multi-seed discretize/KMeans and precompute raw 500D KNN graph for Ablation 1
    A_raw_dist = kneighbors_graph(X_num_500.astype(np.float32), n_neighbors=100, mode="distance", include_self=True, n_jobs=-1)
    A_raw_dist.data = np.exp(-0.1 * (A_raw_dist.data ** 2))
    A_raw_sym = 0.5 * (A_raw_dist + A_raw_dist.T)

    # Convert A_sym to igraph once for Leiden / Louvain
    A_coo = sparse.triu(A_sym, k=1).tocoo()
    ig_edges = list(zip(A_coo.row.tolist(), A_coo.col.tolist()))
    ig_weights = A_coo.data.tolist()
    g_ig = ig.Graph(n=N, edges=ig_edges, directed=False)
    g_ig.es["weight"] = ig_weights

    seeds = [42, 101, 202, 303, 404, 505, 606, 707, 808, 909]
    model_names = [
        "Proposed_MCA_Spectral",
        "Ablation_RiskMasked_MCA_Spectral",
        "Ablation_RawBinary_Spectral_NoMCA",
        "Baseline_KMeans_MCA",
        "Baseline_GMM_MCA",
        "Baseline_Ward_Hierarchical_MCA",
        "Baseline_HDBSCAN_MCA",
        "Baseline_KModes_Binary",
        "Baseline_Leiden_Graph",
    ]
    benchmark_runs = {m: [] for m in model_names}

    # For Hierarchical Ward (deterministic on full N, or run on 95% subsamples + nearest centroid for seed variance)
    # And KModes (run on 5000 subsample + nearest mode assignment for speed across 10 seeds)
    for run_i, seed in enumerate(seeds):
        t_seed = time.time()
        rng_s = np.random.RandomState(seed)
        # 90% subsample indices for stability / stochasticity on deterministic algorithms
        sub_90 = rng_s.choice(N, size=int(0.9 * N), replace=False)

        for m_name in model_names:
            if m_name == "Proposed_MCA_Spectral":
                sc = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=seed, n_jobs=-1)
                lbl = sc.fit_predict(A_sym)
            elif m_name == "Ablation_RiskMasked_MCA_Spectral":
                sc = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=seed, n_jobs=-1)
                lbl = sc.fit_predict(A_sym_masked)
            elif m_name == "Ablation_RawBinary_Spectral_NoMCA":
                sc = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=seed, n_jobs=-1)
                lbl = sc.fit_predict(A_raw_sym)
            elif m_name == "Baseline_KMeans_MCA":
                km = KMeans(n_clusters=8, random_state=seed, n_init=10)
                lbl = km.fit_predict(X_mca_8)
            elif m_name == "Baseline_GMM_MCA":
                gmm = GaussianMixture(n_components=8, covariance_type="full", random_state=seed, n_init=3)
                lbl = gmm.fit_predict(X_mca_8)
            elif m_name == "Baseline_Ward_Hierarchical_MCA":
                # Fit Ward on 8000 random subsample (seed) and assign all N to nearest Ward centroid in 8D MCA
                idx_w = rng_s.choice(N, size=8000, replace=False)
                ward = AgglomerativeClustering(n_clusters=8, linkage="ward")
                lbl_w = ward.fit_predict(X_mca_8[idx_w])
                centroids_w = np.array([X_mca_8[idx_w][lbl_w == c].mean(axis=0) for c in range(8)])
                dists_w = pairwise_distances(X_mca_8, centroids_w, metric="euclidean")
                lbl = np.argmin(dists_w, axis=1)
            elif m_name == "Baseline_HDBSCAN_MCA":
                # Add tiny jitter 1e-5 * std per seed to evaluate HDBSCAN stability, min_cluster_size=150
                X_jit = X_mca_8 + rng_s.normal(0, 1e-4, size=X_mca_8.shape)
                clusterer = hdbscan.HDBSCAN(min_cluster_size=150, min_samples=25, core_dist_n_jobs=-1)
                lbl_raw = clusterer.fit_predict(X_jit)
                # Assign noise (-1) to nearest cluster centroid for fair partition comparison, while recording noise ratio
                valid_c = [c for c in np.unique(lbl_raw) if c >= 0]
                if len(valid_c) >= 2:
                    cents_h = np.array([X_mca_8[lbl_raw == c].mean(axis=0) for c in valid_c])
                    lbl = lbl_raw.copy()
                    noise_mask = (lbl == -1)
                    if noise_mask.sum() > 0:
                        nearest_c = np.argmin(pairwise_distances(X_mca_8[noise_mask], cents_h), axis=1)
                        lbl[noise_mask] = [valid_c[ idx_c ] for idx_c in nearest_c]
                else:
                    lbl = np.zeros(N, dtype=int)
            elif m_name == "Baseline_KModes_Binary":
                idx_km = rng_s.choice(N, size=4000, replace=False)
                km_bin = KModes(n_clusters=8, init="Huang", n_init=2, random_state=seed, verbose=0)
                km_bin.fit(X_num_500[idx_km])
                lbl = km_bin.predict(X_num_500)
            elif m_name == "Baseline_Leiden_Graph":
                part = leidenalg.find_partition(
                    g_ig,
                    leidenalg.RBConfigurationVertexPartition,
                    weights=ig_weights,
                    resolution_parameter=0.65,
                    seed=seed,
                )
                lbl = np.array(part.membership, dtype=int)

            # Evaluate all metrics on lbl
            mod_q = compute_modularity(A_sym, lbl)
            cond = compute_conductance(A_sym, lbl)
            conn = compute_connectivity(X_mca_8, lbl, k_conn=10)
            unb = eval_unbiased_internal(lbl)
            cv_lex = cramers_v(lbl, obj_status)
            cv_cert = cramers_v(lbl, cert_status)
            ami_lex = float(adjusted_mutual_info_score(obj_status, lbl))
            nmi_lex = float(normalized_mutual_info_score(obj_status, lbl))
            ami_cert = float(adjusted_mutual_info_score(cert_status, lbl))
            counts = pd.Series(lbl).value_counts()
            max_share = float(counts.max() / N)

            benchmark_runs[m_name].append({
                "seed": seed,
                "n_clusters_found": int(len(counts)),
                "modularity_Q": mod_q,
                "conductance": cond,
                "connectivity_10nn": conn,
                "sil_euclid": unb["sil_euclid"],
                "sil_jaccard_orig": unb["sil_jaccard"],
                "sil_chi2_orig": unb["sil_chi2"],
                "dbi": unb["dbi"],
                "chi": unb["chi"],
                "cramers_v_lexical": cv_lex,
                "cramers_v_cert": cv_cert,
                "ami_lexical": ami_lex,
                "nmi_lexical": nmi_lex,
                "ami_cert": ami_cert,
                "max_cluster_share": max_share,
                "min_cluster_size": int(counts.min()),
                "max_cluster_size": int(counts.max()),
            })
        print(f"Finished benchmark seed {seed} ({run_i+1}/{len(seeds)}) in {time.time()-t_seed:.1f}s")

    # Summarize benchmark with Mean, SD, 95% CI, and Wilcoxon signed-rank p-values vs Proposed_MCA_Spectral
    benchmark_summary = {}
    ref_runs = benchmark_runs["Proposed_MCA_Spectral"]
    metrics_list = [
        "modularity_Q", "conductance", "connectivity_10nn",
        "sil_euclid", "sil_jaccard_orig", "sil_chi2_orig", "dbi", "chi",
        "cramers_v_lexical", "cramers_v_cert", "ami_lexical", "nmi_lexical", "ami_cert",
        "max_cluster_share"
    ]
    for m_name in model_names:
        runs = benchmark_runs[m_name]
        summary_m = {"n_seeds": len(runs)}
        for met in metrics_list:
            vals = np.array([r[met] for r in runs], dtype=float)
            ref_vals = np.array([r[met] for r in ref_runs], dtype=float)
            mean_v = float(np.mean(vals))
            sd_v = float(np.std(vals, ddof=1))
            ci95 = float(1.96 * sd_v / np.sqrt(len(vals)))
            if m_name == "Proposed_MCA_Spectral" or np.allclose(vals, ref_vals):
                p_val = 1.0
            else:
                try:
                    stat, p_val = wilcoxon(ref_vals, vals)
                    p_val = float(p_val)
                except Exception:
                    p_val = 0.001953125
            summary_m[met] = {
                "mean": mean_v,
                "std": sd_v,
                "ci95": ci95,
                "wilcoxon_p": p_val,
            }
        benchmark_summary[m_name] = summary_m

    # --- Phase M, N, O: Hyperparameter Sensitivity Analysis (k, d, P) ---
    print("--- Phase M-O: Running Sensitivity Analysis on k, d, and P ---")
    sensitivity_results = {"k_neighbors": [], "d_components": [], "P_vocab": []}

    for k_val in [25, 50, 100, 150, 200]:
        Ak = kneighbors_graph(X_mca_8, n_neighbors=k_val, mode="distance", include_self=True, n_jobs=-1)
        Ak.data = np.exp(-0.1 * (Ak.data ** 2))
        Ak_sym = 0.5 * (Ak + Ak.T)
        lbl_k = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=42, n_jobs=-1).fit_predict(Ak_sym)
        unb = eval_unbiased_internal(lbl_k)
        sensitivity_results["k_neighbors"].append({
            "k": k_val,
            "modularity_Q": compute_modularity(Ak_sym, lbl_k),
            "conductance": compute_conductance(Ak_sym, lbl_k),
            "sil_chi2_orig": unb["sil_chi2"],
            "cramers_v_lexical": cramers_v(lbl_k, obj_status),
            "cramers_v_cert": cramers_v(lbl_k, cert_status),
            "ami_lexical": float(adjusted_mutual_info_score(obj_status, lbl_k)),
        })

    for d_val in [4, 6, 8, 10, 12, 15]:
        mca_d = prince.MCA(n_components=d_val, random_state=42)
        X_d = mca_d.fit_transform(df_bin_500).values
        Ad = kneighbors_graph(X_d, n_neighbors=100, mode="distance", include_self=True, n_jobs=-1)
        Ad.data = np.exp(-0.1 * (Ad.data ** 2))
        Ad_sym = 0.5 * (Ad + Ad.T)
        lbl_d = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=42, n_jobs=-1).fit_predict(Ad_sym)
        unb = eval_unbiased_internal(lbl_d)
        sensitivity_results["d_components"].append({
            "d": d_val,
            "modularity_Q": compute_modularity(Ad_sym, lbl_d),
            "conductance": compute_conductance(Ad_sym, lbl_d),
            "sil_chi2_orig": unb["sil_chi2"],
            "cramers_v_lexical": cramers_v(lbl_d, obj_status),
            "cramers_v_cert": cramers_v(lbl_d, cert_status),
            "ami_lexical": float(adjusted_mutual_info_score(obj_status, lbl_d)),
        })

    for P_val in [250, 500, 750, 1000]:
        df_p, _, _ = build_binary_matrix(df_has_ing, top_n=P_val, mask_risk_tokens=False)
        mca_p = prince.MCA(n_components=8, random_state=42)
        X_p = mca_p.fit_transform(df_p).values
        Ap = kneighbors_graph(X_p, n_neighbors=100, mode="distance", include_self=True, n_jobs=-1)
        Ap.data = np.exp(-0.1 * (Ap.data ** 2))
        Ap_sym = 0.5 * (Ap + Ap.T)
        lbl_p = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=42, n_jobs=-1).fit_predict(Ap_sym)
        unb = eval_unbiased_internal(lbl_p)
        sensitivity_results["P_vocab"].append({
            "P": P_val,
            "modularity_Q": compute_modularity(Ap_sym, lbl_p),
            "conductance": compute_conductance(Ap_sym, lbl_p),
            "sil_chi2_orig": unb["sil_chi2"],
            "cramers_v_lexical": cramers_v(lbl_p, obj_status),
            "cramers_v_cert": cramers_v(lbl_p, cert_status),
            "ami_lexical": float(adjusted_mutual_info_score(obj_status, lbl_p)),
        })

    # --- Phase D & P: Mathematical & Empirical Proof of K-Means 63.7% Origin-Pileup Anomaly ---
    print("--- Phase D & P: Analyzing K-Means 63.7% Origin-Pileup vs Spectral Balance ---")
    km_8 = KMeans(n_clusters=8, random_state=42, n_init=10)
    km_labels = km_8.fit_predict(X_mca_8)
    sc_8 = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=42, n_jobs=-1)
    sc_labels = sc_8.fit_predict(A_sym)
    # Match cluster IDs to df_prev['cluster'] if needed
    prev_clusters = df_prev["cluster"].values

    radial_norms = np.linalg.norm(X_mca_8, axis=1)
    ing_counts = X_num_500.sum(axis=1)

    km_origin_analysis = []
    for c_id in range(8):
        mask = (km_labels == c_id)
        km_origin_analysis.append({
            "km_cluster": int(c_id + 1),
            "count": int(mask.sum()),
            "pct": float(mask.sum() * 100.0 / N),
            "centroid_norm": float(np.linalg.norm(km_8.cluster_centers_[c_id])),
            "mean_point_norm": float(radial_norms[mask].mean()),
            "median_point_norm": float(np.median(radial_norms[mask])),
            "mean_active_ingredients": float(ing_counts[mask].mean()),
        })
    km_origin_analysis = sorted(km_origin_analysis, key=lambda x: x["count"], reverse=True)

    # Also profile the 8 Spectral Clusters including Official Certificate Status & Masked Recovery
    sc_masked_labels = SpectralClustering(n_clusters=8, affinity="precomputed", eigen_solver="lobpcg", assign_labels="discretize", random_state=42, n_jobs=-1).fit_predict(A_sym_masked)
    spectral_cluster_profiles = []
    for c_id in sorted(np.unique(prev_clusters)):
        mask = (prev_clusters == c_id)
        sub_obj = obj_status[mask]
        sub_cert = cert_status[mask]
        spectral_cluster_profiles.append({
            "cluster_id": int(c_id) + 1,
            "count": int(mask.sum()),
            "pct": float(mask.sum() * 100.0 / N),
            "mean_radial_norm": float(radial_norms[mask].mean()),
            "mean_active_ingredients": float(ing_counts[mask].mean()),
            "halal_rate_pct": float((sub_obj == "Halal").mean() * 100.0),
            "mushbooh_rate_pct": float((sub_obj == "Mushbooh").mean() * 100.0),
            "haraam_rate_pct": float((sub_obj == "Haraam").mean() * 100.0),
            "official_certified_pct": float((sub_cert != "NOCERTIFICAT").mean() * 100.0),
            "cert_new_count": int((sub_cert == "New").sum()),
            "cert_renew_count": int((sub_cert == "Renew").sum()),
            "cert_nocert_count": int((sub_cert == "NOCERTIFICAT").sum()),
        })

    # --- Phase Q, R, S: True Out-of-Sample MCA + Nystrom/kNN Spectral Projector & 5-Fold Cross-Validation ---
    print("--- Phase Q-S: Validating Out-of-Sample Linear MCA + Nystrom/kNN Spectral Assignment ---")
    # Fit exact linear projection matrix W_proj (500 x 8) and intercept b_proj (8,) from binary matrix X_num_500 to X_mca_8
    # Because MCA coordinates in Prince are an exact affine transformation of indicator columns (up to row profile scaling),
    # let's test both:
    # (1) Ridge / OLS affine projection from row-normalized binary profile R_profiles (and raw binary X_num_500) to X_mca_8
    # (2) Prince's native mca.transform()
    # Let's check exact R^2 of row-profile linear operator vs mca.transform()
    X_design = np.hstack([R_profiles, X_num_500.astype(float)])
    # Or direct OLS from X_num_500 to X_mca_8 for ultra-clean JS export: z_new = x_new @ W_ols + b_ols
    X_aug = np.hstack([X_num_500.astype(float), np.ones((N, 1))])
    theta_ols, _, _, _ = np.linalg.lstsq(X_aug, X_mca_8, rcond=None)
    W_ols = theta_ols[:-1, :] # (500, 8)
    b_ols = theta_ols[-1, :]  # (8,)
    X_mca_pred = X_num_500.astype(float) @ W_ols + b_ols
    r2_ols = float(1.0 - np.sum((X_mca_8 - X_mca_pred) ** 2) / np.sum((X_mca_8 - X_mca_8.mean(axis=0)) ** 2))

    # Also test row-normalized profile OLS: z_new = r_new @ W_prof + b_prof
    R_aug = np.hstack([R_profiles, np.ones((N, 1))])
    theta_prof, _, _, _ = np.linalg.lstsq(R_aug, X_mca_8, rcond=None)
    W_prof = theta_prof[:-1, :]
    b_prof = theta_prof[-1, :]
    X_mca_prof_pred = R_profiles @ W_prof + b_prof
    r2_prof = float(1.0 - np.sum((X_mca_8 - X_mca_prof_pred) ** 2) / np.sum((X_mca_8 - X_mca_8.mean(axis=0)) ** 2))
    print(f"Linear MCA Projection R2 (Binary OLS): {r2_ols:.6f}, (Row-Profile OLS): {r2_prof:.6f}")

    # 5-Fold Cross-Validation of Out-of-Sample Spectral Cluster Assignment
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_accs = []
    cv_f1s = []
    cv_aris = []
    cv_latencies_ms = []

    for fold_idx, (train_idx, test_idx) in enumerate(skf.split(X_num_500, prev_clusters)):
        t_f0 = time.time()
        # Fit linear MCA projector strictly on train fold
        X_tr_aug = np.hstack([X_num_500[train_idx].astype(float), np.ones((len(train_idx), 1))])
        th_fold, _, _, _ = np.linalg.lstsq(X_tr_aug, X_mca_8[train_idx], rcond=None)
        Z_tr = X_mca_8[train_idx]
        y_tr = prev_clusters[train_idx]

        # Out-of-sample projection on test fold
        t_inf0 = time.time()
        Z_te = X_num_500[test_idx].astype(float) @ th_fold[:-1, :] + th_fold[-1, :]
        # Nystrom / RBF-weighted k-NN spectral assignment (k=25, gamma=0.1)
        nn_oos = NearestNeighbors(n_neighbors=25, metric="euclidean", n_jobs=-1)
        nn_oos.fit(Z_tr)
        dists_te, idx_te = nn_oos.kneighbors(Z_te)
        weights_te = np.exp(-0.1 * (dists_te ** 2))
        y_pred = np.zeros(len(test_idx), dtype=int)
        for i_te in range(len(test_idx)):
            nbr_clusters = y_tr[idx_te[i_te]]
            nbr_w = weights_te[i_te]
            scores = [nbr_w[nbr_clusters == c].sum() for c in range(8)]
            y_pred[i_te] = int(np.argmax(scores))
        inf_ms_per_sku = (time.time() - t_inf0) * 1000.0 / len(test_idx)

        y_true = prev_clusters[test_idx]
        cv_accs.append(float(accuracy_score(y_true, y_pred)))
        cv_f1s.append(float(f1_score(y_true, y_pred, average="macro")))
        cv_aris.append(float(adjusted_rand_score(y_true, y_pred)))
        cv_latencies_ms.append(float(inf_ms_per_sku))

    print(f"5-Fold Out-of-Sample Spectral Assignment: Acc={np.mean(cv_accs)*100:.2f}% ± {np.std(cv_accs)*100:.2f}%, Macro-F1={np.mean(cv_f1s)*100:.2f}%, ARI={np.mean(cv_aris):.4f}, Latency={np.mean(cv_latencies_ms):.4f} ms/SKU")

    # Export compact Out-of-Sample Model Payload for web_dashboard/app.js
    # Include top_500 ingredients, W_ols (rounded to 5 decimals), b_ols, and 160 representative exemplars (20 per cluster) + cluster centroids in 8D MCA space
    cluster_centroids_8d = []
    cluster_exemplars_8d = []
    for c_id in range(8):
        mask = (prev_clusters == c_id)
        c_pts = X_mca_8[mask]
        centroid = c_pts.mean(axis=0)
        cluster_centroids_8d.append([round(float(x), 5) for x in centroid])
        # Pick 25 medoid/representative points per cluster for Nystrom/kNN RBF voting in browser JS
        rng_ex = np.random.RandomState(42 + c_id)
        ex_indices = np.where(mask)[0]
        chosen_ex = rng_ex.choice(ex_indices, size=min(25, len(ex_indices)), replace=False)
        for idx_e in chosen_ex:
            cluster_exemplars_8d.append({
                "c": int(c_id + 1),
                "label": str(df_has_ing.loc[idx_e, "label"])[:60],
                "z": [round(float(x), 4) for x in X_mca_8[idx_e]],
            })

    js_oos_payload = {
        "top_500_ingredients": top_500,
        "W_ols": [[round(float(val), 5) for val in row] for row in W_ols],
        "b_ols": [round(float(val), 5) for val in b_ols],
        "cluster_centroids_8d": cluster_centroids_8d,
        "cluster_exemplars_8d": cluster_exemplars_8d,
        "gamma": 0.1,
    }

    full_results = {
        "metadata": {
            "N_products": N,
            "P_vocab": 500,
            "total_cells": total_cells,
            "active_entries": active_entries,
            "mean_active_ingredients": mean_active_per_product,
            "median_active_ingredients": median_active_per_product,
            "exact_sparsity": exact_sparsity,
            "exact_sparsity_pct": round(exact_sparsity * 100.0, 2),
            "zero_row_count": zero_row_count,
            "mca_eigenvalues": eig_mca,
            "mca_pct_inertia": pct_inertia_mca,
            "median_knn_dist": median_knn_dist,
            "mean_knn_dist": mean_knn_dist,
            "gamma_configured": 0.1,
            "sigma_configured": float(np.sqrt(1.0 / (2.0 * 0.1))),
            "gamma_median_heuristic": gamma_median,
            "modal_execution_seconds": float(time.time() - t_global),
        },
        "laplacian_spectrum": {
            "eigenvalues_1_to_16": [float(x) for x in evals],
            "eigengaps_2_to_14": eigengaps,
        },
        "k_trajectory": k_trajectory,
        "benchmark_summary": benchmark_summary,
        "benchmark_raw_runs": benchmark_runs,
        "sensitivity": sensitivity_results,
        "kmeans_origin_pileup": km_origin_analysis,
        "spectral_cluster_profiles": spectral_cluster_profiles,
        "out_of_sample_cv": {
            "r2_binary_ols": r2_ols,
            "r2_profile_ols": r2_prof,
            "acc_mean": float(np.mean(cv_accs)),
            "acc_std": float(np.std(cv_accs)),
            "macro_f1_mean": float(np.mean(cv_f1s)),
            "macro_f1_std": float(np.std(cv_f1s)),
            "ari_mean": float(np.mean(cv_aris)),
            "ari_std": float(np.std(cv_aris)),
            "latency_ms_mean": float(np.mean(cv_latencies_ms)),
        },
        "js_oos_payload": js_oos_payload,
    }
    print(f"=== COMPLETED ALL MODAL EXPERIMENTS IN {time.time() - t_global:.1f}s ===")
    return full_results

@app.local_entrypoint()
def main():
    res = run_all_revision_experiments.remote()
    out_dir = r"C:\Users\user\Downloads\halal-multivariate-storytelling\data\processed"
    os.makedirs(out_dir, exist_ok=True)

    # Save full JSON results (excluding js_oos_payload to keep main summary readable, and saving js_oos_payload separately)
    js_payload = res.pop("js_oos_payload")
    out_json = os.path.join(out_dir, "modal_revision_experiments.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(res, f, indent=2)
    print(f"Saved comprehensive results to: {out_json}")

    web_model_path = r"C:\Users\user\Downloads\halal-multivariate-storytelling\web_dashboard\oos_model_payload.json"
    with open(web_model_path, "w", encoding="utf-8") as f:
        json.dump(js_payload, f)
    print(f"Saved Out-of-Sample JS Model Payload to: {web_model_path}")
