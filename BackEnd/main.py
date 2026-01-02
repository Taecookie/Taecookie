from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import math

import BackEnd.models as models
import BackEnd.schemas as schemas
from BackEnd.database import SessionLocal

app = FastAPI(title="AI Learning Path API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB 세션
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =========================
# Health Check
# =========================
@app.get("/api/health")
def health():
    return {"ok": True}

# =========================
# Root
# =========================
@app.get("/")
def read_root():
    return {
        "message": "AI 맞춤형 학습 경로 시스템 API",
        "endpoints": {
            "health": "/api/health",
            "recommend": "/api/recommend"
        }
    }

# =========================
# Recommend API
# =========================
@app.post("/api/recommend", response_model=schemas.LearningPathResponse)
def get_recommendation_only(
    data: schemas.OnboardingInput,
    db: Session = Depends(get_db)
):
    # 1. 성적 기반 티어
    if data.mockScore >= 85:
        tier = "high"
    elif data.mockScore >= 60:
        tier = "mid"
    else:
        tier = "low"

    # 2. 유저 저장
    new_user = models.User(
        name=data.name,
        gender=data.gender,
        grade=data.grade,
        recent_score=data.mockScore,
        level_tier=tier,
        available_time=data.availableTime,
        preferred_method=data.preferredMethod
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 3. 프로필 + 벡터
    db.add(models.UserProfileInfo(
        user_id=new_user.user_id,
        subject=data.profile.subject,
        topic=data.profile.topic,
        learning_goal=data.profile.learning_goal,
        last_activity="추천 완료"
    ))

    db.add(models.UserVector(
        user_id=new_user.user_id,
        **data.vector.dict()
    ))
    db.commit()

    # 4. LP 코드
    if data.mockScore >= 90:
        lp_code = "LP-08"
    elif data.mockScore >= 70:
        lp_code = "LP-04"
    else:
        lp_code = "LP-01"

    db.add(models.UserPathAssignment(
        user_id=new_user.user_id,
        class_id=lp_code
    ))
    db.commit()

    # 5. LP 정보
    lp_master = db.query(models.LearningPath).filter(
        models.LearningPath.class_id == lp_code
    ).first()
    lp_title = lp_master.title if lp_master else "개념 보완형"

    # 6. 유사 유저
    similar_users = db.query(models.User) \
        .join(models.UserVector) \
        .join(models.UserProfileInfo) \
        .filter(
            models.User.user_id != new_user.user_id,
            models.User.grade == new_user.grade,
            models.UserProfileInfo.subject == data.profile.subject
        ).limit(3).all()

    similar_users_list = []
    for su in similar_users:
        dist = math.sqrt(
            (data.vector.prefer_practice - su.vector.prefer_practice) ** 2 +
            (data.vector.challenge_seeking - su.vector.challenge_seeking) ** 2 +
            (data.vector.session_length - su.vector.session_length) ** 2
        )
        match_score = int(max(0, 100 - dist * 40))

        similar_users_list.append({
            "user_id": str(su.user_id),
            "name": su.name,
            "grade": su.grade,
            "subject": su.profile.subject,
            "topic": su.profile.topic,
            "mockScore": su.recent_score,
            "matchScore": match_score,
            "lpClass": lp_code,
            "lpName": lp_title
        })

    return {
        "lpClass": lp_code,
        "lpName": lp_title,
        "description": f"{tier.upper()} 등급 학습자를 위한 경로",
        "predictedSuccessRate": 0.88 if new_user.recent_score >= 70 else 0.62,
        "steps": [
            {
                "id": "step1",
                "title": "기초 개념 학습",
                "type": "video",
                "estimatedMinutes": 30
            },
            {
                "id": "step2",
                "title": "실전 문제 풀이",
                "type": "quiz",
                "estimatedMinutes": 45
            }
        ],
        "similarUsers": similar_users_list
    }
