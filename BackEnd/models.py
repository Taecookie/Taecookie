from sqlalchemy import Column, BigInteger, String, Integer, Enum, Float, ForeignKey, TIMESTAMP, JSON
from sqlalchemy.sql import func
from BackEnd.database import Base
from sqlalchemy.orm import relationship

class User(Base):
    __tablename__ = "users"
    user_id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    gender = Column(Enum('M', 'F'), nullable=False)
    grade = Column(String(10)) # UI: '중1' ~ '고3'
    recent_score = Column(Integer) # UI: mockScore
    level_tier = Column(Enum('high', 'mid', 'low'))
    available_time = Column(Integer) # UI: 15~240분
    preferred_method = Column(Enum('lecture', 'textbook', 'practice')) # UI: 학습 방식
    profile = relationship("UserProfileInfo", backref="user", uselist=False)
    vector = relationship("UserVector", backref="user", uselist=False)

class UserVector(Base):
    __tablename__ = "user_vectors"
    user_id = Column(BigInteger, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
    # 레이더 차트 6개 축
    prefer_practice = Column(Float)   # 실전력
    challenge_seeking = Column(Float) # 도전 선호도
    session_length = Column(Float)    # 집중 지속 시간
    feedback_style = Column(Float)    # 피드백 의존도
    persistence = Column(Float)       # 목표 이행력
    confidence_level = Column(Float)  # 학습 주도성

class UserProfileInfo(Base):
    __tablename__ = "user_profile_info"
    user_id = Column(BigInteger, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
    subject = Column(String(20)) # korean, english, math
    topic = Column(String(50))
    learning_goal = Column(Enum('concept', 'score', 'remedial', 'advance'))
    last_activity = Column(String(255)) # UI: 최근 학습 내역

class LearningPath(Base):
    __tablename__ = "learning_paths"
    class_id = Column(String(20), primary_key=True) # LP-01 ~ LP-08
    title = Column(String(255), nullable=False)
    level_band = Column(String(20))
    target_goal = Column(String(100))

class UserPathAssignment(Base):
    __tablename__ = "user_path_assignment"
    assignment_id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    class_id = Column(String(20), ForeignKey("learning_paths.class_id"), nullable=False)
    progress_rate = Column(Float)
    assigned_at = Column(TIMESTAMP, server_default=func.now())