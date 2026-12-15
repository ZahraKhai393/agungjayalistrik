"""
train_model.py
Melatih, mengevaluasi, dan membuat grafik hasil model prediksi status SPH (Deal / Batal).

Algoritma utama : Random Forest Classifier
Pembanding      : Logistic Regression
Data            : dataset_sph.csv (250 SPH simulasi, pemisah ';')

Jalankan dari folder agungjayalistrik:
    python backend/train_model.py
Hasil:
    - Metrik evaluasi di terminal
    - File model terlatih: backend/model_sph.pkl
    - 4 grafik hasil Random Forest (.png) di folder backend/grafik/
"""

import json
import os
import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import plot_tree

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "dataset_sph.csv")
MODEL_PATH = os.path.join(BASE_DIR, "model_sph.pkl")
GRAFIK_DIR = os.path.join(BASE_DIR, "grafik")

FITUR_KATEGORI = ["kategori_klien"]
FITUR_NUMERIK = [
    "nilai_sph", "jumlah_item", "total_qty", "diskon_persen",
    "lama_tunggu_hari", "jumlah_followup", "histori_repeat_order",
]
TARGET = "status_sph"

LABEL_FITUR = {
    "lama_tunggu_hari": "Lama Tunggu (Hari)",
    "jumlah_followup": "Jumlah Follow-up",
    "total_qty": "Total Kuantitas",
    "nilai_sph": "Nilai SPH (Rp)",
    "jumlah_item": "Jumlah Jenis Item",
    "diskon_persen": "Diskon (%)",
    "histori_repeat_order": "Histori Repeat Order",
    "kategori_klien_Perorangan": "Kategori: Perorangan",
    "kategori_klien_Kontraktor": "Kategori: Kontraktor",
    "kategori_klien_Toko Listrik": "Kategori: Toko Listrik",
    "kategori_klien_Instansi": "Kategori: Instansi",
}


def buat_pipeline(classifier):
    """Praproses yang sama untuk kedua algoritma, lalu classifier."""
    preprocessor = ColumnTransformer([
        ("cat", OneHotEncoder(handle_unknown="ignore"), FITUR_KATEGORI),
        ("num", StandardScaler(), FITUR_NUMERIK),
    ])
    return Pipeline([("preprocessor", preprocessor), ("classifier", classifier)])


def evaluasi(nama, model, X_test, y_test):
    y_pred = model.predict(X_test)
    akurasi = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred, labels=["Batal", "Deal"])
    prec_deal = precision_score(y_test, y_pred, pos_label="Deal")
    rec_deal = recall_score(y_test, y_pred, pos_label="Deal")
    f1_deal = f1_score(y_test, y_pred, pos_label="Deal")
    prec_batal = precision_score(y_test, y_pred, pos_label="Batal")
    rec_batal = recall_score(y_test, y_pred, pos_label="Batal")
    f1_batal = f1_score(y_test, y_pred, pos_label="Batal")

    print(f"\n=== {nama} ===")
    print(f"Akurasi: {akurasi * 100:.2f}%")
    print("Confusion matrix (baris = aktual, kolom = prediksi) [Batal, Deal]:")
    print(cm)
    print(classification_report(y_test, y_pred, digits=3))
    return {
        "accuracy": float(akurasi),
        "precision_deal": float(prec_deal),
        "recall_deal": float(rec_deal),
        "f1_deal": float(f1_deal),
        "precision_batal": float(prec_batal),
        "recall_batal": float(rec_batal),
        "f1_batal": float(f1_batal),
        "confusion_matrix": cm.tolist(),
    }


def buat_semua_grafik(rf, fitur_urut, metrik_rf, metrik_lr, jumlah_total, jumlah_latih, jumlah_uji):
    """Simpan 4 grafik PNG resolusi tinggi hasil evaluasi Random Forest."""
    os.makedirs(GRAFIK_DIR, exist_ok=True)
    plt.rcParams["font.sans-serif"] = ["DejaVu Sans", "Arial"]
    plt.rcParams["axes.edgecolor"] = "#cbd5e1"
    plt.rcParams["axes.linewidth"] = 0.8

    # 1. Heatmap Confusion Matrix Random Forest
    cm = np.array(metrik_rf["confusion_matrix"])
    fig, ax = plt.subplots(figsize=(6.4, 5.2), dpi=200)
    fig.patch.set_facecolor("white")
    im = ax.imshow(cm, cmap="Blues", vmin=0, vmax=max(cm.max() * 1.15, 1))

    label_sel = [
        ["Benar Batal\n(TN)", "Salah Tebak Deal\n(FP)"],
        ["Salah Tebak Batal\n(FN)", "Benar Deal\n(TP)"],
    ]
    total_uji = int(cm.sum())
    benar = int(cm[0, 0] + cm[1, 1])

    for i in range(2):
        for j in range(2):
            val = int(cm[i, j])
            persen = val / total_uji * 100
            warna_teks = "#ffffff" if val > cm.max() * 0.55 else "#0f172a"
            ax.text(
                j, i,
                f"{val}\n({persen:.1f}%)\n{label_sel[i][j]}",
                ha="center", va="center",
                fontsize=10.5, fontweight="bold", color=warna_teks,
                linespacing=1.35,
            )

    ax.set_xticks([0, 1])
    ax.set_yticks([0, 1])
    ax.set_xticklabels(["Prediksi: Batal", "Prediksi: Deal"], fontsize=10.5, fontweight="bold", color="#1e293b")
    ax.set_yticklabels(["Aktual: Batal", "Aktual: Deal"], fontsize=10.5, fontweight="bold", color="#1e293b")
    ax.set_xlabel("Hasil Prediksi Model", fontsize=11, fontweight="bold", color="#334155", labelpad=10)
    ax.set_ylabel("Status Sebenarnya (Aktual)", fontsize=11, fontweight="bold", color="#334155", labelpad=10)
    ax.set_title(
        f"Confusion Matrix — Random Forest\n"
        f"Akurasi: {metrik_rf['accuracy'] * 100:.1f}% ({benar} benar dari {total_uji} data uji SPH)",
        fontsize=12, fontweight="bold", color="#0f172a", pad=14,
    )
    cbar = fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    cbar.set_label("Jumlah SPH", fontsize=9.5, color="#475569")
    fig.tight_layout()
    fig.savefig(os.path.join(GRAFIK_DIR, "1_confusion_matrix.png"), dpi=200, bbox_inches="tight")
    plt.close(fig)

    # 2. Horizontal Bar Chart Feature Importance
    label_y = [item["label"] for item in fitur_urut][::-1]
    nilai_x = [item["importance"] * 100 for item in fitur_urut][::-1]
    n_fitur = len(label_y)
    warna_bar = ["#dc2626" if idx >= n_fitur - 3 else "#64748b" for idx in range(n_fitur)]

    fig, ax = plt.subplots(figsize=(8.2, 5.4), dpi=200)
    fig.patch.set_facecolor("white")
    bars = ax.barh(label_y, nilai_x, color=warna_bar, height=0.66, edgecolor="none")
    ax.set_xlim(0, max(nilai_x) * 1.22)
    ax.grid(axis="x", linestyle="--", alpha=0.45, color="#cbd5e1")
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    for bar, v in zip(bars, nilai_x):
        ax.text(
            bar.get_width() + 0.45,
            bar.get_y() + bar.get_height() / 2,
            f"{v:.1f}%",
            va="center", ha="left",
            fontsize=9.5, fontweight="bold", color="#1e293b",
        )

    ax.set_xlabel("Tingkat Pengaruh / Feature Importance (%)", fontsize=10.5, fontweight="bold", color="#334155")
    ax.set_title(
        "Faktor Paling Berpengaruh Menentukan SPH Deal / Batal\n"
        "Model Random Forest (100 Pohon Keputusan, Merah = 3 Faktor Terbesar)",
        fontsize=11.5, fontweight="bold", color="#0f172a", pad=14,
    )
    ax.tick_params(axis="y", labelsize=9.5, colors="#1e293b")
    ax.tick_params(axis="x", labelsize=9.5, colors="#475569")
    fig.tight_layout()
    fig.savefig(os.path.join(GRAFIK_DIR, "2_feature_importance.png"), dpi=200, bbox_inches="tight")
    plt.close(fig)

    # 3. Perbandingan Random Forest vs Logistic Regression
    kategori_metrik = ["Akurasi\nKeseluruhan", "Precision\n(Deal)", "Recall\n(Deal)", "F1-Score\n(Deal)"]
    skor_rf = [
        metrik_rf["accuracy"] * 100,
        metrik_rf["precision_deal"] * 100,
        metrik_rf["recall_deal"] * 100,
        metrik_rf["f1_deal"] * 100,
    ]
    skor_lr = [
        metrik_lr["accuracy"] * 100,
        metrik_lr["precision_deal"] * 100,
        metrik_lr["recall_deal"] * 100,
        metrik_lr["f1_deal"] * 100,
    ]

    x = np.arange(len(kategori_metrik))
    lebar = 0.35

    fig, ax = plt.subplots(figsize=(7.8, 5.0), dpi=200)
    fig.patch.set_facecolor("white")
    b1 = ax.bar(x - lebar / 2, skor_rf, lebar, label="Random Forest (Utama)", color="#dc2626", zorder=3)
    b2 = ax.bar(x + lebar / 2, skor_lr, lebar, label="Logistic Regression (Pembanding)", color="#64748b", zorder=3)

    for bars_group in (b1, b2):
        for bar in bars_group:
            h = bar.get_height()
            ax.text(
                bar.get_x() + bar.get_width() / 2, h + 1.4,
                f"{h:.1f}%", ha="center", va="bottom",
                fontsize=9.5, fontweight="bold", color="#1e293b",
            )

    ax.set_ylim(0, 114)
    ax.set_xticks(x)
    ax.set_xticklabels(kategori_metrik, fontsize=10, fontweight="bold", color="#1e293b")
    ax.set_ylabel("Nilai Metrik (%)", fontsize=10.5, fontweight="bold", color="#334155")
    ax.set_title(
        f"Perbandingan Performa: Random Forest vs Logistic Regression\n"
        f"Dataset {jumlah_total} SPH ({jumlah_latih} Latih · {jumlah_uji} Uji Stratified)",
        fontsize=11.5, fontweight="bold", color="#0f172a", pad=14,
    )
    ax.grid(axis="y", linestyle="--", alpha=0.45, color="#cbd5e1", zorder=0)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.legend(frameon=True, facecolor="#f8fafc", edgecolor="#e2e8f0", fontsize=9.5, loc="upper center", ncol=2)
    fig.tight_layout()
    fig.savefig(os.path.join(GRAFIK_DIR, "3_perbandingan_model.png"), dpi=200, bbox_inches="tight")
    plt.close(fig)

    # 4. Visualisasi Contoh 1 Pohon Keputusan (Pohon ke-1 dari 100 Pohon)
    nama_mentah = [f.split("__")[-1] for f in rf.named_steps["preprocessor"].get_feature_names_out()]
    nama_bersih = [LABEL_FITUR.get(n, n) for n in nama_mentah]
    pohon_pertama = rf.named_steps["classifier"].estimators_[0]

    fig, ax = plt.subplots(figsize=(15, 7.2), dpi=200)
    fig.patch.set_facecolor("white")
    plot_tree(
        pohon_pertama,
        max_depth=2,
        feature_names=nama_bersih,
        class_names=["Batal", "Deal"],
        filled=True,
        rounded=True,
        impurity=False,
        proportion=True,
        fontsize=10,
        ax=ax,
    )
    ax.set_title(
        "Contoh Visualisasi Pohon Keputusan ke-1 dari 100 Pohon Random Forest (3 Tingkat Teratas)\n"
        "Biru = Condong Deal · Oranye = Condong Batal · Nilai batas memakai skala StandardScaler",
        fontsize=12.5, fontweight="bold", color="#0f172a", pad=16,
    )
    fig.tight_layout()
    fig.savefig(os.path.join(GRAFIK_DIR, "4_contoh_pohon_keputusan.png"), dpi=200, bbox_inches="tight")
    plt.close(fig)

    print(f"\n4 grafik hasil Random Forest disimpan ke folder: {GRAFIK_DIR}")


def main():
    # 1. Baca data
    df = pd.read_csv(DATA_PATH, sep=";")
    X = df[FITUR_KATEGORI + FITUR_NUMERIK]
    y = df[TARGET]
    print(f"Jumlah data: {len(df)} SPH")
    print(y.value_counts().to_string())

    # 2. Bagi data latih 80% dan data uji 20% (proporsi Deal/Batal dijaga)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Data latih: {len(X_train)} | Data uji: {len(X_test)}")

    # 3. Latih Random Forest (100 pohon, kedalaman maks 6)
    rf = buat_pipeline(RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42))
    rf.fit(X_train, y_train)
    metrik_rf = evaluasi("Random Forest", rf, X_test, y_test)

    # 4. Latih Logistic Regression sebagai pembanding
    lr = buat_pipeline(LogisticRegression(max_iter=1000))
    lr.fit(X_train, y_train)
    metrik_lr = evaluasi("Logistic Regression", lr, X_test, y_test)

    # 5. Fitur yang paling berpengaruh menurut Random Forest
    nama_fitur = rf.named_steps["preprocessor"].get_feature_names_out()
    pentingnya = rf.named_steps["classifier"].feature_importances_
    fitur_urut = []
    print("\nFeature importance Random Forest:")
    for nama, nilai in sorted(zip(nama_fitur, pentingnya), key=lambda t: -t[1]):
        kode = nama.split("__")[-1]
        fitur_urut.append({
            "kode": kode,
            "label": LABEL_FITUR.get(kode, kode),
            "importance": round(float(nilai), 4),
        })
        print(f"  {kode:<30} {nilai:.3f}")

    # 6. Buat 4 grafik PNG hasil evaluasi Random Forest
    buat_semua_grafik(rf, fitur_urut, metrik_rf, metrik_lr, len(df), len(X_train), len(X_test))

    # 7. Susun ringkasan evaluasi untuk API & Dashboard
    ringkasan_evaluasi = {
        "dataset": {
            "total": int(len(df)),
            "deal": int((y == "Deal").sum()),
            "batal": int((y == "Batal").sum()),
            "latih": int(len(X_train)),
            "uji": int(len(X_test)),
        },
        "parameter": {
            "algoritma": "Random Forest Classifier",
            "n_estimators": 100,
            "max_depth": 6,
            "random_state": 42,
        },
        "random_forest": metrik_rf,
        "logistic_regression": metrik_lr,
        "feature_importance": fitur_urut,
    }

    with open(os.path.join(GRAFIK_DIR, "evaluasi_rf.json"), "w", encoding="utf-8") as f:
        json.dump(ringkasan_evaluasi, f, indent=2, ensure_ascii=False)

    # 8. Simpan model Random Forest untuk dipakai app.py
    joblib.dump({
        "model": rf,
        "feature_categorical": FITUR_KATEGORI,
        "feature_numerical": FITUR_NUMERIK,
        "accuracy": metrik_rf["accuracy"],
        "accuracy_logreg": metrik_lr["accuracy"],
        "classes": list(rf.classes_),
        "evaluasi": ringkasan_evaluasi,
    }, MODEL_PATH)
    print(f"Model Random Forest disimpan ke: {MODEL_PATH}")


if __name__ == "__main__":
    main()
