import time
import pandas as pd
import numpy as np
import prince
import umap
from scipy import sparse
from scipy.sparse.linalg import eigsh
from sklearn.cluster import SpectralClustering, KMeans
from sklearn.neighbors import kneighbors_graph, NearestNeighbors


def prepare_binary_matrix(df_has_ing: pd.DataFrame, top_n: int = 500, mask_risk_tokens: bool = False, classify_fn=None) -> tuple:
    """
    Ekstrak top_n bahan aditif terpopuler dan buat matriks indikator biner (sparse matrix).
    Mendukung opsi mask_risk_tokens=True untuk ablasi non-sirkular (X_masked) yang menghapus
    seluruh kata kunci pemicu Haraam/Mushbooh sebelum reduksi dimensi MCA.
    """
    print(f"Mengekstrak top {top_n} bahan aditif pangan (mask_risk_tokens={mask_risk_tokens})...")
    all_ings = []
    for ing_str in df_has_ing['ingredients'].fillna(''):
        ings = [i.strip().lower() for i in str(ing_str).split(',') if i.strip()]
        all_ings.extend(ings)

    ing_series = pd.Series(all_ings)
    if mask_risk_tokens and classify_fn is not None:
        unique_ings = ing_series.value_counts().index.tolist()
        safe_ings = [ing for ing in unique_ings if classify_fn(ing) == 'Halal']
        top_ingredients = safe_ings[:top_n]
    else:
        top_ingredients = ing_series.value_counts().head(top_n).index.tolist()

    print("Membangun matriks biner indikator...")
    data_dict = {}
    X_num = np.zeros((len(df_has_ing), len(top_ingredients)), dtype=np.uint8)
    ing_lower_list = df_has_ing['ingredients'].fillna('').str.lower().tolist()
    for j, ing in enumerate(top_ingredients):
        col_name = f"ing_{ing[:40].replace(' ', '_').replace('.', '').replace('/', '_')}"
        col_vals = [1 if ing in s else 0 for s in ing_lower_list]
        X_num[:, j] = col_vals
        data_dict[col_name] = [str(v) for v in col_vals]

    total_cells = X_num.size
    active_entries = int(X_num.sum())
    mean_active = float(X_num.sum(axis=1).mean())
    sparsity_pct = float((1.0 - active_entries / total_cells) * 100.0)
    print(f"Sparsity Matriks ({X_num.shape[0]}x{X_num.shape[1]}): {sparsity_pct:.2f}% | Rata-rata bahan aktif: {mean_active:.2f}")

    return pd.DataFrame(data_dict), top_ingredients


def run_mca(df_binary: pd.DataFrame, n_components: int = 8) -> np.ndarray:
    """
    Menjalankan reduksi dimensi Multiple Correspondence Analysis (MCA) pada ruang biner.
    """
    print(f"Menjalankan analisis multivariat MCA (komponen={n_components})...")
    t0 = time.time()
    mca = prince.MCA(n_components=n_components, random_state=42)
    X_mca = mca.fit_transform(df_binary).values
    print(f"MCA selesai dalam {time.time() - t0:.2f} detik.")
    return X_mca


def build_sparse_knn_graph(X: np.ndarray, n_neighbors: int = 100, gamma: float = 0.1):
    """
    Membangun graf ketetanggaan Sparse KNN dan menerapkan kernel RBF:
    W_ij = exp(-gamma * ||z_i - z_j||^2) dengan gamma = 1/(2*sigma^2) = 0.10 (sigma = sqrt(5) ≈ 2.236).
    """
    print(f"Mengonstruksi graf ketetanggaan Sparse KNN (n_neighbors={n_neighbors}, gamma={gamma})...")
    t0 = time.time()
    A = kneighbors_graph(X, n_neighbors=n_neighbors, mode='distance', include_self=True, n_jobs=-1)

    # Konversi jarak Euclidean ke kemiripan RBF: exp(-gamma * dist^2)
    A.data = np.exp(-gamma * (A.data ** 2))

    # Simetrisasi matriks bobot graf
    A_sym = 0.5 * (A + A.T)
    print(f"Graf selesai dibangun dalam {time.time() - t0:.2f} detik.")
    return A_sym


def compute_laplacian_eigengaps(A_sym, max_k: int = 14) -> dict:
    """
    Menghitung nilai eigen terkecil dari Symmetric Normalized Laplacian L_sym = I - D^(-1/2) W D^(-1/2)
    dan celah eigen (eigengap) Delta_lambda_K = lambda_{K+1} - lambda_K untuk seleksi K* bebas-label.
    """
    n = A_sym.shape[0]
    degrees = np.array(A_sym.sum(axis=1)).flatten()
    d_inv_sqrt = sparse.diags(1.0 / np.maximum(1e-10, np.sqrt(degrees)))
    L_sym = sparse.eye(n) - d_inv_sqrt @ A_sym @ d_inv_sqrt
    evals, _ = eigsh(L_sym, k=max_k + 2, which='SM', tol=1e-4)
    evals = np.sort(np.real(evals))
    return {
        'eigenvalues': evals.tolist(),
        'eigengaps': {int(k): float(evals[k] - evals[k - 1]) for k in range(2, max_k + 1)}
    }


def run_spectral_clustering(A_sym, n_clusters: int = 8) -> np.ndarray:
    """
    Melakukan segmentasi klaster berbasis spektral graf menggunakan solver LOBPCG.
    """
    print(f"Menjalankan Spectral Clustering (K={n_clusters}) pada graf...")
    t0 = time.time()
    sc = SpectralClustering(
        n_clusters=n_clusters,
        affinity='precomputed',
        eigen_solver='lobpcg',
        assign_labels='discretize',
        random_state=42,
        n_jobs=-1
    )
    labels = sc.fit_predict(A_sym)
    print(f"Spectral Clustering selesai dalam {time.time() - t0:.2f} detik.")
    return labels


def run_kmeans(X: np.ndarray, n_clusters: int = 8) -> np.ndarray:
    """
    Melakukan baseline clustering K-Means pada ruang kontinu.
    """
    print(f"Menjalankan K-Means Clustering baseline (K={n_clusters})...")
    t0 = time.time()
    km = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = km.fit_predict(X)
    print(f"K-Means selesai dalam {time.time() - t0:.2f} detik.")
    return labels


def run_umap_projection(X: np.ndarray, n_components: int = 2, n_neighbors: int = 15, min_dist: float = 0.15) -> np.ndarray:
    """
    Memproyeksikan koordinat dimensi tinggi ke ruang visualisasi 2D menggunakan UMAP.
    """
    print("Menjalankan proyeksi reduksi dimensi non-linier UMAP...")
    t0 = time.time()
    reducer = umap.UMAP(n_neighbors=n_neighbors, min_dist=min_dist, n_components=n_components, metric='euclidean', random_state=42)
    umap_coords = reducer.fit_transform(X)
    print(f"UMAP selesai dalam {time.time() - t0:.2f} detik.")
    return umap_coords


class OutOfSampleHalalProjector:
    """
    Proyektor Out-of-Sample MCA + Nystrom / RBF k-NN Spectral Cluster Assignment
    untuk mengaudit komposisi produk baru secara real-time tanpa me-recompute eigendecomposition penuh.
    """
    def __init__(self, top_ingredients: list, gamma: float = 0.1, n_neighbors: int = 25):
        self.top_ingredients = top_ingredients
        self.gamma = gamma
        self.n_neighbors = n_neighbors
        self.W_ols = None
        self.b_ols = None
        self.Z_train = None
        self.y_train = None
        self.nn_model = None

    def fit(self, X_bin_num: np.ndarray, Z_mca: np.ndarray, cluster_labels: np.ndarray):
        n = X_bin_num.shape[0]
        X_aug = np.hstack([X_bin_num.astype(float), np.ones((n, 1))])
        theta, _, _, _ = np.linalg.lstsq(X_aug, Z_mca, rcond=None)
        self.W_ols = theta[:-1, :]
        self.b_ols = theta[-1, :]
        self.Z_train = Z_mca
        self.y_train = cluster_labels
        self.nn_model = NearestNeighbors(n_neighbors=self.n_neighbors, metric='euclidean', n_jobs=-1)
        self.nn_model.fit(self.Z_train)
        return self

    def project_and_assign(self, ingredient_text: str) -> dict:
        s_lower = str(ingredient_text).lower()
        x_vec = np.array([1.0 if ing in s_lower else 0.0 for ing in self.top_ingredients], dtype=float)
        z_new = x_vec @ self.W_ols + self.b_ols
        dists, idxs = self.nn_model.kneighbors(z_new.reshape(1, -1))
        weights = np.exp(-self.gamma * (dists[0] ** 2))
        nbr_clusters = self.y_train[idxs[0]]
        unique_c = np.unique(self.y_train)
        scores = {int(c): float(weights[nbr_clusters == c].sum()) for c in unique_c}
        best_c = max(scores, key=scores.get)
        total_w = sum(scores.values()) or 1.0
        return {
            'mca_coords_8d': z_new.tolist(),
            'assigned_cluster': int(best_c),
            'confidence': float(scores[best_c] / total_w),
            'cluster_affinities': {k: v / total_w for k, v in scores.items()}
        }
