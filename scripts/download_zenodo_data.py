import os
import sys
import urllib.request

def download_data():
    """
    Mengunduh dataset mentah (lodhalalturtle.ttl) dari repositori Zenodo (Record 4099125).
    """
    zenodo_url = "https://zenodo.org/record/4099125/files/lodhalalturtle.ttl?download=1"
    
    # Path output
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    raw_data_dir = os.path.join(base_dir, "data", "raw")
    os.makedirs(raw_data_dir, exist_ok=True)
    
    output_path = os.path.join(raw_data_dir, "lodhalalturtle.ttl")
    
    if os.path.exists(output_path):
        print(f"[Info] File sudah ada di: {output_path}")
        print("Tidak perlu mengunduh ulang.")
        return
        
    print(f"Mulai mengunduh dataset dari Zenodo...\nURL: {zenodo_url}")
    print("Harap tunggu, ukuran file sekitar 39 MB...")
    
    try:
        urllib.request.urlretrieve(zenodo_url, output_path)
        print(f"\n[Sukses] Dataset berhasil diunduh dan disimpan ke:\n{output_path}")
    except Exception as e:
        print(f"\n[Error] Gagal mengunduh data: {e}")
        sys.exit(1)

if __name__ == "__main__":
    download_data()
