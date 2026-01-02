import random
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from BackEnd.database import SessionLocal, engine, Base
from BackEnd.models import User, UserVector, UserProfileInfo, LearningPath, UserPathAssignment
from tqdm import tqdm

# LP 마스터 데이터 정의 (UI 로직 반영)
LP_MAP = {
    'LP-01': '개념 보완형', 'LP-02': '개념 보완혼합형',
    'LP-03': '표준 이해형', 'LP-04': '내신 대비형',
    'LP-05': '마이크로 세션형', 'LP-06': '상위권 정교화형',
    'LP-07': '도전심화형', 'LP-08': '선행심화형'
}

def seed_ui_compatible_data(n_users):
    db = SessionLocal()
    try:
        # 1. LP 마스터 데이터 삽입
        for code, name in LP_MAP.items():
            db.merge(LearningPath(class_id=code, title=name, 
                                  level_band='high' if int(code[-1]) > 5 else 'low'))
        db.commit()

        # 2. 유저 생성
        for i in tqdm(range(n_users)):
            # 상관관계 1: 성적 생성
            score = random.randint(30, 100)
            if score >= 85: tier = 'high'
            elif score >= 60: tier = 'mid'
            else: tier = 'low'

            user = User(
                name=f"학습자_{i+1}", gender=random.choice(['M', 'F']),
                grade=random.choice(['중1', '중2', '중3', '고1', '고2', '고3']),
                recent_score=score, level_tier=tier,
                available_time=random.choice([60, 120, 180]),
                preferred_method=random.choice(['lecture', 'textbook', 'practice'])
            )
            db.add(user)
            db.commit()

            # 상관관계 2: 티어별 벡터 데이터 (Radar Chart 지표)
            # 상위권일수록 챌린지, 지속성, 주도성 점수가 높게 형성
            base_v = 0.6 if tier == 'high' else (0.4 if tier == 'mid' else 0.2)
            vector = UserVector(
                user_id=user.user_id,
                prefer_practice=random.uniform(base_v, 1.0),
                challenge_seeking=random.uniform(base_v, 1.0),
                session_length=random.uniform(base_v, 1.0),
                feedback_style=random.uniform(0.1, 1.0),
                persistence=random.uniform(base_v, 1.0),
                confidence_level=random.uniform(base_v, 1.0)
            )
            db.add(vector)

            # 상관관계 3: 성적에 따른 LP 배정 (UI mockDatabase 로직)
            if score >= 90: lp_code = random.choice(['LP-07', 'LP-08'])
            elif score >= 80: lp_code = random.choice(['LP-05', 'LP-06'])
            elif score >= 60: lp_code = random.choice(['LP-03', 'LP-04'])
            else: lp_code = random.choice(['LP-01', 'LP-02'])

            db.add(UserPathAssignment(user_id=user.user_id, class_id=lp_code, progress_rate=random.random()))
            db.add(UserProfileInfo(user_id=user.user_id, subject=random.choice(['math', 'korean', 'english']),
                                   topic='미적분' if tier == 'high' else '기초연산',
                                   learning_goal='score', last_activity='핵심 개념 인강 시청 완료'))
            
        db.commit()
    finally: db.close()

def export_advanced_dashboard():
    df = pd.read_sql("""
        SELECT u.level_tier, upa.class_id, u.recent_score, uv.persistence 
        FROM users u 
        JOIN user_path_assignment upa ON u.user_id = upa.user_id
        JOIN user_vectors uv ON u.user_id = uv.user_id
    """, engine)

    plt.figure(figsize=(18, 10))
    plt.rcParams['font.family'] = 'Malgun Gothic'

    # 1. 티어별 LP 점유율 (히트맵/스택 바)
    plt.subplot(1, 2, 1)
    lp_dist = df.groupby(['level_tier', 'class_id']).size().unstack().fillna(0)
    lp_dist.plot(kind='bar', stacked=True, ax=plt.gca(), colormap='tab20')
    plt.title('Tier별 학습경로(LP) 배정 분포', fontsize=15)
    plt.ylabel('사용자 수')

    # 2. 성적 vs 성실도 상관관계 (티어별 색상 구분)
    plt.subplot(1, 2, 2)
    sns.scatterplot(x='recent_score', y='persistence', hue='level_tier', 
                    palette={'high': '#4f46e5', 'mid': '#10b981', 'low': '#f59e0b'}, 
                    data=df, s=100, alpha=0.7)
    plt.title('성적 vs 성실도(Persistence) 분포', fontsize=15)

    plt.tight_layout()
    plt.savefig('ui_data_dashboard.png')
    print("[SUCCESS] 대시보드가 생성되었습니다.")

def exec():
    # reset_db() 호출 후 실행
    n = int(input("생성 유저 수: "))
    seed_ui_compatible_data(n)
    export_advanced_dashboard()