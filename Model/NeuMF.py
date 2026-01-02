"""
Model/NeuMF.py
- DB 기반 Dataset() 사용
- GMF / MLP 사전학습 가중치 있으면 로드
- 없으면 scratch 학습
- GMF 코드와 동일한 학습/평가/저장 흐름
"""

import os
import math
import heapq
import numpy as np
import tensorflow as tf
from time import time

from tensorflow.keras import Model
from tensorflow.keras.layers import (
    Embedding, Input, Dense, Flatten, Concatenate, Multiply
)
from tensorflow.keras.regularizers import l2
from tensorflow.keras.optimizers import Adam, SGD

import h5py

import Model.config as config
from Model.Dataset import Dataset

# evaluate.py가 있더라도 이름 충돌 방지
try:
    from evaluate import evaluate_model as evaluate_model_original
except Exception:
    evaluate_model_original = None


# ======================================================
# 1. NeuMF 모델 정의
# ======================================================
def get_model(num_users, num_items,
              mf_dim=8,
              layers=(64, 32, 16, 8),
              reg_layers=None,
              reg_mf=0.0):

    if reg_layers is None:
        reg_layers = [0.0] * len(layers)

    num_layer = len(layers)

    user_input = Input(shape=(1,), dtype="int32", name="user_input")
    item_input = Input(shape=(1,), dtype="int32", name="item_input")

    # ---------- MF Part ----------
    mf_user_emb = Embedding(
        input_dim=num_users,
        output_dim=mf_dim,
        name="mf_embedding_user",
        embeddings_initializer="random_normal",
        embeddings_regularizer=l2(reg_mf),
        input_length=1
    )
    mf_item_emb = Embedding(
        input_dim=num_items,
        output_dim=mf_dim,
        name="mf_embedding_item",
        embeddings_initializer="random_normal",
        embeddings_regularizer=l2(reg_mf),
        input_length=1
    )

    mf_user_latent = Flatten()(mf_user_emb(user_input))
    mf_item_latent = Flatten()(mf_item_emb(item_input))
    mf_vector = Multiply()([mf_user_latent, mf_item_latent])

    # ---------- MLP Part ----------
    mlp_user_emb = Embedding(
        input_dim=num_users,
        output_dim=int(layers[0] / 2),
        name="mlp_embedding_user",
        embeddings_initializer="random_normal",
        embeddings_regularizer=l2(reg_layers[0]),
        input_length=1
    )
    mlp_item_emb = Embedding(
        input_dim=num_items,
        output_dim=int(layers[0] / 2),
        name="mlp_embedding_item",
        embeddings_initializer="random_normal",
        embeddings_regularizer=l2(reg_layers[0]),
        input_length=1
    )

    mlp_user_latent = Flatten()(mlp_user_emb(user_input))
    mlp_item_latent = Flatten()(mlp_item_emb(item_input))
    mlp_vector = Concatenate()([mlp_user_latent, mlp_item_latent])

    for idx in range(1, num_layer):
        mlp_vector = Dense(
            layers[idx],
            activation="relu",
            kernel_regularizer=l2(reg_layers[idx]),
            name=f"layer{idx}"
        )(mlp_vector)

    # ---------- Merge ----------
    predict_vector = Concatenate()([mf_vector, mlp_vector])

    prediction = Dense(
        1,
        activation="sigmoid",
        kernel_initializer="lecun_uniform",
        name="prediction"
    )(predict_vector)

    return Model(inputs=[user_input, item_input], outputs=prediction)


# ======================================================
# 2. Negative Sampling (GMF와 동일)
# ======================================================
def get_train_instances(train, num_negatives, num_items):
    user_input, item_input, labels = [], [], []

    for (u, i) in train.keys():
        user_input.append(u)
        item_input.append(i)
        labels.append(1)

        for _ in range(num_negatives):
            j = np.random.randint(num_items)
            while (u, j) in train:
                j = np.random.randint(num_items)
            user_input.append(u)
            item_input.append(j)
            labels.append(0)

    return (
        np.array(user_input, dtype=np.int32),
        np.array(item_input, dtype=np.int32),
        np.array(labels, dtype=np.float32)
    )


# ======================================================
# 3. 평가 (GMF와 동일한 벡터화 방식)
# ======================================================
def evaluate_model(model, testRatings, testNegatives, K):
    hits, ndcgs = [], []

    items_per_user = len(testNegatives[0]) + 1
    all_users, all_items = [], []

    for idx in range(len(testRatings)):
        u = testRatings[idx][0]
        gtItem = testRatings[idx][1]
        items = testNegatives[idx] + [gtItem]

        all_users.extend([u] * items_per_user)
        all_items.extend(items)

    preds = model.predict(
        [np.array(all_users, dtype=np.int32),
         np.array(all_items, dtype=np.int32)],
        batch_size=2048,
        verbose=0
    ).reshape(-1)

    for idx in range(len(testRatings)):
        start = idx * items_per_user
        end = start + items_per_user

        user_pred = preds[start:end]
        gtItem = testRatings[idx][1]
        items = testNegatives[idx] + [gtItem]

        item_score = {items[i]: float(user_pred[i]) for i in range(items_per_user)}
        ranklist = heapq.nlargest(K, item_score, key=item_score.get)

        if gtItem in ranklist:
            hits.append(1)
            rank = ranklist.index(gtItem)
            ndcgs.append(math.log(2) / math.log(rank + 2))
        else:
            hits.append(0)
            ndcgs.append(0)

    return float(np.mean(hits)), float(np.mean(ndcgs))


# ======================================================
# 4. H5 가중치 안전 로드
# ======================================================
def safe_load_h5_weights(model, weight_path, desc=""):
    try:
        model.load_weights(weight_path)
        print(f"[Pretrain] {desc} loaded (plain) ✅")
        return True
    except Exception as e1:
        print(f"[Pretrain] {desc} plain load failed: {e1}")

    try:
        from tensorflow.keras.saving.legacy import hdf5_format
        with h5py.File(weight_path, "r") as f:
            grp = f["model_weights"] if "model_weights" in f else f
            hdf5_format.load_weights_from_hdf5_group(grp, model)
        print(f"[Pretrain] {desc} loaded (legacy H5) ✅")
        return True
    except Exception as e2:
        print(f"[Pretrain] {desc} legacy load failed: {e2}")
        return False


# ======================================================
# 5. GMF + MLP → NeuMF 초기화
# ======================================================
def load_pretrain_into_neumf(neumf, gmf, mlp, num_layers):
    neumf.get_layer("mf_embedding_user").set_weights(
        gmf.get_layer("user_embedding").get_weights()
    )
    neumf.get_layer("mf_embedding_item").set_weights(
        gmf.get_layer("item_embedding").get_weights()
    )

    neumf.get_layer("mlp_embedding_user").set_weights(
        mlp.get_layer("user_embedding").get_weights()
    )
    neumf.get_layer("mlp_embedding_item").set_weights(
        mlp.get_layer("item_embedding").get_weights()
    )

    for i in range(1, num_layers):
        neumf.get_layer(f"layer{i}").set_weights(
            mlp.get_layer(f"layer{i}").get_weights()
        )

    gmf_w, gmf_b = gmf.get_layer("prediction").get_weights()
    mlp_w, mlp_b = mlp.get_layer("prediction").get_weights()

    new_w = np.concatenate((gmf_w, mlp_w), axis=0)
    new_b = gmf_b + mlp_b

    neumf.get_layer("prediction").set_weights([0.5 * new_w, 0.5 * new_b])
    print("[Pretrain] NeuMF initialized from GMF + MLP ✅")

    return neumf


# ======================================================
# 6. Main (GMF와 동일한 학습 흐름)
# ======================================================
if __name__ == "__main__":

    dataset_name = "study"
    epochs = 1500
    batch_size = 256
    num_negatives = 4
    learning_rate = 0.001
    topK = 3

    mf_dim = 8
    layers = [64, 32, 16, 8]
    reg_layers = [0.0, 0.0, 0.0, 0.0]
    reg_mf = 0.0

    os.makedirs(config.PRETRAIN_DIR, exist_ok=True)

    neumf_path = os.path.join(
        config.PRETRAIN_DIR, f"{dataset_name}_NeuMF.weights.h5"
    )
    gmf_path = os.path.join(
        config.PRETRAIN_DIR, f"{dataset_name}_GMF.weights.h5"
    )
    mlp_path = os.path.join(
        config.PRETRAIN_DIR, f"{dataset_name}_MLP.weights.h5"
    )

    # ----- Load dataset -----
    t0 = time()
    dataset = Dataset()
    train, testRatings, testNegatives = (
        dataset.trainMatrix,
        dataset.testRatings,
        dataset.testNegatives,
    )
    num_users, num_items = train.shape

    print(
        "Load data done [%.1f s]. #user=%d, #item=%d, #train=%d, #test=%d"
        % (time() - t0, num_users, num_items, train.nnz, len(testRatings))
    )

    # ----- Build model -----
    model = get_model(
        num_users, num_items,
        mf_dim=mf_dim,
        layers=layers,
        reg_layers=reg_layers,
        reg_mf=reg_mf
    )

    optimizer = Adam(learning_rate=learning_rate)

    # ----- Pretrain load -----
    if os.path.exists(gmf_path) and os.path.exists(mlp_path):
        print("[Pretrain] GMF / MLP weights found")

        import Model.GMF as GMF
        import Model.MLP as MLP

        gmf_model = GMF.get_model(num_users, num_items, mf_dim)
        mlp_model = MLP.get_model(num_users, num_items, layers, reg_layers)

        ok_gmf = safe_load_h5_weights(gmf_model, gmf_path, "GMF")
        ok_mlp = safe_load_h5_weights(mlp_model, mlp_path, "MLP")

        if ok_gmf and ok_mlp:
            model = load_pretrain_into_neumf(model, gmf_model, mlp_model, len(layers))
            optimizer = SGD(learning_rate=learning_rate)
        else:
            print("[Pretrain] load failed → scratch training")

    model.compile(optimizer=optimizer, loss="binary_crossentropy")

    # ----- Train loop -----
    best_hr, best_ndcg, best_iter = 0.0, 0.0, -1

    for epoch in range(epochs):
        t1 = time()

        u_in, i_in, lbl = get_train_instances(
            train, num_negatives, num_items
        )

        hist = model.fit(
            [u_in, i_in],
            lbl,
            batch_size=batch_size,
            epochs=1,
            verbose=1,
            shuffle=True,
        )

        hr, ndcg = evaluate_model(model, testRatings, testNegatives, topK)
        loss = float(hist.history["loss"][0])

        print(
            f"Iteration {epoch}: "
            f"Loss={loss:.4f}, HR={hr:.4f}, NDCG={ndcg:.4f} "
            f"[{time() - t1:.1f}s]"
        )

        if hr > best_hr:
            best_hr, best_ndcg, best_iter = hr, ndcg, epoch
            model.save_weights(neumf_path, overwrite=True)
            print(f"[SAVE] Best NeuMF -> {neumf_path}")

    print(
        f"End. Best Iteration {best_iter}: "
        f"HR={best_hr:.4f}, NDCG={best_ndcg:.4f}"
    )
