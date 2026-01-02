import { UserProfile, LearningPathResponse } from "../types";

/**
 * nginx를 통해 backend로 프록시되므로
 * 절대 localhost:8000 / IP 직접 쓰지 않는다.
 */
const API_BASE_URL = "/api";

/**
 * 온보딩 + 추천 요청
 * POST /api/recommend
 */
export const submitAndFetchLearningPath = async (
  user: UserProfile
): Promise<LearningPathResponse> => {
  const payload = {
    name: user.name,
    gender: user.gender,
    grade: user.grade,
    mockScore: user.mockScore,
    availableTime: user.availableTime,
    preferredMethod: user.preferredMethod,

    profile: {
      subject: user.subject,
      topic: user.topic,
      learning_goal: user.learningGoal,
    },

    vector: {
      prefer_practice: user.vector.prefer_practice,
      challenge_seeking: user.vector.challenge_seeking,
      session_length: user.vector.session_length,
      feedback_style: user.vector.feedback_style,
      persistence: user.vector.persistence,
      confidence_level: user.vector.confidence_level,
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}/recommend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data: LearningPathResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch data from FastAPI:", error);
    throw error;
  }
};

/**
 * (선택) 헬스 체크
 * GET /api/health
 */
export const healthCheck = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
};
