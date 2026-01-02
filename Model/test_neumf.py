import numpy as np
import heapq

def get_top(userid=1, K=3):
    import os
    import Model.config as config
    from Model.Dataset import Dataset
    import Model.NeuMF as NeuMF  # 파일명이 NeuMF.py면 이게 맞음

    dataset_name = "study"   # GMF랑 동일하게 쓰고 싶으면 여기만 통일
    mf_dim = 8
    layers = [64, 32, 16, 8]

    # 1) 데이터 로드 (DB 기반)
    dataset = Dataset()
    train = dataset.trainMatrix
    num_users, num_items = train.shape

    # 2) 모델 생성 (학습과 동일한 구조여야 함)
    model = NeuMF.get_model(
        num_users=num_users,
        num_items=num_items,
        mf_dim=mf_dim,
        layers=layers,
        reg_layers=[0] * len(layers),
        reg_mf=0
    )

    # 3) 가중치 로드
    weight_path = os.path.join(config.PRETRAIN_DIR, f"{dataset_name}_NeuMF.weights.h5")
    if not os.path.exists(weight_path):
        raise FileNotFoundError(f"❌ NeuMF weights not found: {weight_path}")

    model.load_weights(weight_path)

    # 4) 전체 item 예측 (1..num_items-1)  ※ GMF 코드와 동일
    users = np.array([userid] * (num_items - 1), dtype=np.int32)
    items = np.array(range(1, num_items), dtype=np.int32)

    pred = model.predict([users, items], verbose=0).reshape(-1)
    map_item_score = {int(items[i]): float(pred[i]) for i in range(num_items - 1)}
    ranklist = heapq.nlargest(K, map_item_score, key=map_item_score.get)

    # 5) usermeta 출력(실력 low 등)
    if hasattr(dataset, "usermeta"):
        user_meta_dict = dataset.usermeta
        if userid in user_meta_dict:
            print(user_meta_dict[userid])
            print("해당 학생의 실력 : ", user_meta_dict[userid][0])

    print("추천 학습 경로:")
    for itemid in ranklist:
        print(f"LP{itemid}", end=" ")
    print()


if __name__ == "__main__":
    get_top(userid=3, K=3)
