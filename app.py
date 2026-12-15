"""
app.py
REST API Backend menggunakan Flask untuk melayani prediksi peluang SPH
toko alat listrik Agung Jaya Listrik berbasis Machine Learning.
"""

import os
import joblib
import pandas as pd
from flask import Flask, request, jsonify

app = Flask(__name__)

# Konfigurasi CORS agar frontend HTML bisa memanggil API dari browser
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response

# Handle preflight OPTIONS request
@app.route("/api/predict", methods=["OPTIONS"])
def handle_options():
    return jsonify({"status": "ok"}), 200

# Muat model machine learning
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model_sph.pkl")

model_data = None
try:
    if os.path.exists(MODEL_PATH):
        model_data = joblib.load(MODEL_PATH)
        print(f"[OK] Model berhasil dimuat dari: {MODEL_PATH}")
    else:
        print(f"[PERINGATAN] File model belum ditemukan di: {MODEL_PATH}")
except Exception as e:
    print(f"[ERROR] Gagal memuat model: {e}")


@app.route("/", methods=["GET"])
def index():
    return jsonify({
        "aplikasi": "API Prediksi SPH - Agung Jaya Listrik",
        "status": "Online",
        "model_tersedia": model_data is not None,
        "akurasi_model": f"{model_data['accuracy'] * 100:.2f}%" if model_data else None,
        "endpoint": {
            "prediksi": "POST /api/predict",
            "evaluasi": "GET /api/evaluasi"
        }
    })


@app.route("/api/evaluasi", methods=["GET"])
def evaluasi_model():
    if model_data is None:
        return jsonify({
            "success": False,
            "error": "Model belum dilatih. Jalankan: python backend/train_model.py"
        }), 500
    data_eval = model_data.get("evaluasi")
    if not data_eval:
        return jsonify({
            "success": False,
            "error": "Data evaluasi belum tersimpan di model. Jalankan ulang: python backend/train_model.py"
        }), 404
    return jsonify({
        "success": True,
        "sumber": "API Random Forest (model_sph.pkl)",
        "evaluasi": data_eval
    })


@app.route("/api/predict", methods=["POST"])
def predict():
    if model_data is None:
        return jsonify({
            "success": False,
            "error": "Model Machine Learning belum dilatih. Jalankan: python backend/train_model.py"
        }), 500

    try:
        data = request.get_json(force=True)
        if not data:
            return jsonify({"success": False, "error": "Request body kosong"}), 400

        # Ambil dan validasi input fitur
        kategori_klien = str(data.get("kategori_klien", "Perorangan")).strip()
        nilai_sph = float(data.get("nilai_sph", 0))
        jumlah_item = int(data.get("jumlah_item", 1))
        total_qty = int(data.get("total_qty", 1))
        diskon_persen = float(data.get("diskon_persen", 0))
        lama_tunggu_hari = int(data.get("lama_tunggu_hari", 1))
        jumlah_followup = int(data.get("jumlah_followup", 0))
        histori_repeat_order = int(data.get("histori_repeat_order", 0))

        # Susun ke format DataFrame untuk pipeline Scikit-Learn
        input_df = pd.DataFrame([{
            "kategori_klien": kategori_klien,
            "nilai_sph": nilai_sph,
            "jumlah_item": jumlah_item,
            "total_qty": total_qty,
            "diskon_persen": diskon_persen,
            "lama_tunggu_hari": lama_tunggu_hari,
            "jumlah_followup": jumlah_followup,
            "histori_repeat_order": histori_repeat_order
        }])

        model = model_data["model"]
        classes = list(model.classes_)  # ['Batal', 'Deal']

        # Dapatkan prediksi kelas dan probabilitas
        prediksi_kelas = model.predict(input_df)[0]
        probabilitas = model.predict_proba(input_df)[0]

        # Temukan probabilitas deal
        idx_deal = classes.index("Deal") if "Deal" in classes else 1
        idx_batal = classes.index("Batal") if "Batal" in classes else 0
        prob_deal = round(float(probabilitas[idx_deal]) * 100, 1)
        prob_batal = round(float(probabilitas[idx_batal]) * 100, 1)

        # Tentukan tingkat prioritas & rekomendasi tindakan
        if prob_deal >= 70:
            prioritas = "Tinggi"
            rekomendasi = "Peluang Deal sangat tinggi. Segera konfirmasi ketersediaan stok & hubungi pelanggan."
            warna = "emerald"
        elif prob_deal >= 45:
            prioritas = "Sedang"
            rekomendasi = "Peluang Deal moderat. Berikan follow-up berkala atau tawarkan penyesuaian diskon."
            warna = "amber"
        else:
            prioritas = "Rendah"
            rekomendasi = "Risiko Batal tinggi. Pertimbangkan evaluasi harga atau follow-up khusus untuk retensi."
            warna = "red"

        return jsonify({
            "success": True,
            "metode": "Random Forest",
            "akurasi_model": round(float(model_data["accuracy"]) * 100, 1),
            "prediksi": prediksi_kelas,
            "probabilitas_deal": prob_deal,
            "probabilitas_batal": prob_batal,
            "tingkat_prioritas": prioritas,
            "warna": warna,
            "rekomendasi": rekomendasi,
            "input": {
                "kategori_klien": kategori_klien,
                "nilai_sph": nilai_sph,
                "lama_tunggu_hari": lama_tunggu_hari,
                "jumlah_followup": jumlah_followup,
                "diskon_persen": diskon_persen
            }
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


if __name__ == "__main__":
    print("Menjalankan API Agung Jaya Listrik di http://127.0.0.1:5000 ...")
    app.run(host="127.0.0.1", port=5000, debug=False)
