from __future__ import annotations

import numpy as np
import pandas as pd

# ---------------------------
# 1) 입력 CSV 경로
# ---------------------------
CSV_PATH = r"D:\project\test.csv"   # 네 파일 위치로 맞추기

# test.csv 기준 6축 컬럼명
AXES = [
    "prefer_practice",
    "challenge_seeking",
    "session_length",
    "feedback_style",
    "persistence",
    "confidence_level",
]

TOP_K = 5  # 3/5 등 원하는 값

# ---------------------------
# 2) 프로토타입(6개 타입) - 예시
# ---------------------------
# "각 축이 대표 타입"인 단순 예시
PROTOTYPES = {
    "TYPE_PRACTICE":     np.array([1, 0, 0, 0, 0, 0], dtype=float),
    "TYPE_CHALLENGE":    np.array([0, 1, 0, 0, 0, 0], dtype=float),
    "TYPE_SESSION":      np.array([0, 0, 1, 0, 0, 0], dtype=float),
    "TYPE_FEEDBACK":     np.array([0, 0, 0, 1, 0, 0], dtype=float),
    "TYPE_PERSISTENCE":  np.array([0, 0, 0, 0, 1, 0], dtype=float),
    "TYPE_CONFIDENCE":   np.array([0, 0, 0, 0, 0, 1], dtype=float),
}

# ---------------------------
# 3) 유사도 함수
# ---------------------------
def l2_normalize(v: np.ndarray, eps: float = 1e-12) -> np.ndarray:
    norm = np.linalg.norm(v)
    if norm < eps:
        return v.copy()
    return v / norm

def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    na = np.linalg.norm(a)
    nb = np.linalg.norm(b)
    if na == 0.0 or nb == 0.0:
        return 0.0
    return float(np.dot(a, b) / (na * nb))

def topk_types(user_vec: np.ndarray, proto_map: dict[str, np.ndarray], k: int) -> list[dict]:
    u = l2_normalize(user_vec)

    scores = []
    for name, proto in proto_map.items():
        p = l2_normalize(proto)
        sim = cosine_similarity(u, p)
        scores.append({"type": name, "similarity": sim})

    scores.sort(key=lambda x: x["similarity"], reverse=True)
    return scores[:k]

# ---------------------------
# 4) 실행
# ---------------------------
def main():
    df = pd.read_csv(CSV_PATH)

    # 필수 컬럼 체크
    need_cols = ["user_id"] + AXES
    missing = [c for c in need_cols if c not in df.columns]
    if missing:
        print("CSV에 없는 컬럼:", missing)
        print("현재 컬럼:", list(df.columns))
        return

    # 결측 제거(원하면 다른 방식으로 처리 가능)
    df = df.dropna(subset=AXES)

    out_rows = []
    for _, row in df.iterrows():
        user_id = int(row["user_id"])
        vec = row[AXES].to_numpy(dtype=float)

        topk = topk_types(vec, PROTOTYPES, TOP_K)

        # Top-K를 컬럼으로 펼쳐서 저장(프론트/확인용)
        out = {"user_id": user_id}
        for i, item in enumerate(topk, start=1):
            out[f"top{i}_type"] = item["type"]
            out[f"top{i}_sim"] = item["similarity"]
        out_rows.append(out)

    out_df = pd.DataFrame(out_rows)

    print(out_df.head(10))
    out_df.to_csv(r"D:\project\cluster_result.csv", index=False, encoding="utf-8-sig")
    print("저장 완료: D:\\project\\cluster_result.csv")

if __name__ == "__main__":
    main()
