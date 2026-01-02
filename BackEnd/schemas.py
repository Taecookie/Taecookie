from pydantic import BaseModel, Field
from typing import List, Optional

class UserVectorSchema(BaseModel):
    prefer_practice: float
    challenge_seeking: float
    session_length: float
    feedback_style: float
    persistence: float
    confidence_level: float

class ContentStrategy(BaseModel):
    title: str
    reason: str
    tags: List[str]

class LearningStep(BaseModel):
    id: str
    title: str
    description: str
    type: str  # 'video', 'reading', 'quiz', 'project'
    role: str
    estimatedMinutes: int
    difficultyScore: int

class ExistingUserSchema(BaseModel):
    id: str = Field(..., alias="user_id")
    name: str
    gender: str
    grade: str
    subject: str
    topic: str
    mockScore: int
    availableTime: int
    preferredMethod: str
    learningGoal: str
    vector: UserVectorSchema
    matchScore: Optional[int] = None
    lpClass: str
    lpName: str
    lastActivity: str

    class Config:
        populate_by_name = True
        from_attributes = True

class LearningPathResponse(BaseModel):
    lpClass: str
    lpName: str
    description: str
    contentStrategy: ContentStrategy
    steps: List[LearningStep]
    predictedSuccessRate: float
    similarUsers: List[ExistingUserSchema]

class ProfileInput(BaseModel):
    subject: str
    topic: str
    learning_goal: str

class OnboardingInput(BaseModel):
    name: str
    gender: str
    grade: str
    mockScore: int = Field(alias="recent_score")
    availableTime: int = Field(alias="available_time")
    preferredMethod: str = Field(alias="preferred_method")
    profile: ProfileInput
    vector: UserVectorSchema # 위 정의된 스키마 재사용