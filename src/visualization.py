import os
import numpy as np
import pandas as pd
import matplotlib
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.colors import LinearSegmentedColormap
import seaborn as sns

# Set global matplotlib parameters
matplotlib.rcParams["font.family"] = "DejaVu Sans"
matplotlib.rcParams["axes.unicode_minus"] = False

# Halal Color Palette
PALETTE = {
    "halal":    "#2E8B57", # Sea Green
    "haram":    "#C0392B", # Red
    "mashbooh": "#E67E22", # Orange
    "accent":   "#F1C40F", # Yellow
    "bg":       "#FAFAF8", # Ivory Light
    "text":     "#2C3E50", # Dark Slate
}
CLUSTER_COLORS = ["#E63946", "#2D6A4F", "#457B9D", "#1D3557", "#52B788", "#370617", "#FFB703", "#8338EC"]

def plot_scree_plot(mca_eigenvalues, save_path="mca_scree_plot.png"):
    """
    Memvisualisasikan Scree Plot nilai eigen MCA beserta batas kritis Kaiser.
    """
    plt.figure(figsize=(9, 5), dpi=150)
    plt.plot(range(1, len(mca_eigenvalues) + 1), mca_eigenvalues, 'o-', linewidth=2, color=PALETTE["text"])
    plt.axhline(y=1.0, color='r', linestyle='--', label='Kaiser Criterion (Eigenvalue = 1.0)')
    plt.title("MCA Scree Plot (Eigenvalue Distribution)", fontsize=13, fontweight='bold', pad=15)
    plt.xlabel("Principal Components", fontsize=10)
    plt.ylabel("Eigenvalue (Inertia)", fontsize=10)
    plt.grid(True, linestyle='--', alpha=0.3)
    plt.legend()
    plt.tight_layout()
    plt.savefig(save_path)
    plt.close()

def plot_umap_clusters(umap_coords, labels, cluster_labels, save_path="mca_spectral_plot.png"):
    """
    Memvisualisasikan hasil Spectral Clustering pada UMAP 2D space.
    """
    plt.figure(figsize=(12, 9), dpi=150)
    n_clusters = len(np.unique(labels))
    
    for cluster_idx in range(n_clusters):
        cluster_mask = (labels == cluster_idx)
        label_text = cluster_labels.get(cluster_idx + 1, f"Cluster {cluster_idx + 1}")
        plt.scatter(
            umap_coords[cluster_mask, 0],
            umap_coords[cluster_mask, 1],
            label=f"{label_text} (N={cluster_mask.sum()})",
            alpha=0.8,
            edgecolors='none',
            s=30,
            c=CLUSTER_COLORS[cluster_idx]
        )
        
    plt.title("UMAP 2D Projection (MCA + Sparse RBF Spectral Clustering)", fontsize=15, fontweight='bold', pad=20)
    plt.xlabel("UMAP Dimension 1", fontsize=11, fontweight='bold')
    plt.ylabel("UMAP Dimension 2", fontsize=11, fontweight='bold')
    plt.grid(True, linestyle='--', alpha=0.3)
    plt.legend(loc='best', frameon=True, shadow=True, facecolor='white', edgecolor='none', fontsize=9)
    plt.tight_layout()
    plt.savefig(save_path)
    plt.close()

def plot_kmeans_vs_spectral(umap_coords, km_labels, sc_labels, save_path="kmeans_vs_spectral_comparison.png"):
    """
    Membandingkan struktur spasial linear K-Means (Euclidean cuts) vs Spectral (Topologi graf) pada UMAP space.
    """
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 7), dpi=150)
    
    # 1. K-Means
    for i in range(8):
        mask = (km_labels == i)
        ax1.scatter(umap_coords[mask, 0], umap_coords[mask, 1], s=10, alpha=0.7, label=f"C{i+1} (N={mask.sum()})")
    ax1.set_title("K-Means Clustering baseline (Euclidean Spherical Cuts)\nMenumpuk data di pusat klaster", fontsize=12, fontweight='bold')
    ax1.set_xlabel("UMAP 1")
    ax1.set_ylabel("UMAP 2")
    ax1.grid(True, linestyle='--', alpha=0.3)
    ax1.legend(loc='lower left', fontsize=8)
    
    # 2. Spectral Clustering
    for i in range(8):
        mask = (sc_labels == i)
        ax2.scatter(umap_coords[mask, 0], umap_coords[mask, 1], s=10, alpha=0.7, label=f"C{i+1} (N={mask.sum()})")
    ax2.set_title("Spectral Clustering (Graph connectivity & local density)\nMengikuti struktur manifold alami", fontsize=12, fontweight='bold')
    ax2.set_xlabel("UMAP 1")
    ax2.set_ylabel("UMAP 2")
    ax2.grid(True, linestyle='--', alpha=0.3)
    ax2.legend(loc='lower left', fontsize=8)
    
    plt.tight_layout()
    plt.savefig(save_path)
    plt.close()

def plot_synthetic_spiral_comparison(X, km_labels, sc_labels, save_path="synthetic_spiral_comparison.png"):
    """
    Memvisualisasikan performa pemisahan data non-konveks spiral K-Means vs Spectral.
    """
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6), dpi=150)
    
    # K-Means
    ax1.scatter(X[:, 0], X[:, 1], c=km_labels, cmap='rainbow', s=15, alpha=0.8)
    ax1.set_title("K-Means Clustering baseline\n(Gagal memisahkan spiral karena Voronoi cut linear)", fontsize=11, fontweight='bold')
    ax1.grid(True, linestyle='--', alpha=0.3)
    
    # Spectral
    ax2.scatter(X[:, 0], X[:, 1], c=sc_labels, cmap='rainbow', s=15, alpha=0.8)
    ax2.set_title("Spectral Clustering\n(Berhasil memisahkan spiral berdasarkan konektivitas graf)", fontsize=11, fontweight='bold')
    ax2.grid(True, linestyle='--', alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(save_path)
    plt.close()


