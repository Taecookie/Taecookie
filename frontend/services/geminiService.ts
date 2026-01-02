
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, LearningPathResponse } from "../types";
import { findTop5SimilarUsers } from "./mockDatabase";

// Initialize AI client using the provided environment variable directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLearningPath = async (
  user: UserProfile
): Promise<LearningPathResponse> => {
  // 1. NCF Similarity (Collaborative Filtering)
  const similarUsers = findTop5SimilarUsers(user);
  
  // 2. Score Level Mapping
  let recommendedLPRange = "LP-01, LP-02";
  
  if (user.mockScore >= 90) {
    recommendedLPRange = "LP-07, LP-08";
  } else if (user.mockScore >= 80) {
    recommendedLPRange = "LP-05, LP-06";
  } else if (user.mockScore >= 60) {
    recommendedLPRange = "LP-03, LP-04";
  } else {
    recommendedLPRange = "LP-01, LP-02";
  }

  // Use recommended model for complex reasoning tasks
  const modelName = 'gemini-3-flash-preview';

  // 3. Construct Prompt with specific LP Mapping Table
  const prompt = `
    You are 'NeuroPath AI', an NCF-based education recommendation engine.
    
    **LP Class Mapping Table (CRITICAL - Use these exact names for "lpName"):**
    - LP-01: 개념 보완형
    - LP-02: 개념 보완혼합형
    - LP-03: 표준 이해형
    - LP-04: 내신 대비형
    - LP-05: 마이크로 세션형
    - LP-06: 상위권 정교화형
    - LP-07: 도전심화형
    - LP-08: 선행심화형

    **Task: '단계별 추천학습' Curriculum Generation**
    1. Select an LP Class from ${recommendedLPRange} based on the user's score (${user.mockScore}) and vector profile.
    2. Ensure "lpName" exactly matches the Mapping Table above.
    3. Generate a 4-step logical progression for the topic: "${user.topic}".
    4. The steps MUST follow this "단계별" structure:
       - STEP 1 (기초/진단): Warm-up or foundational concept check.
       - STEP 2 (핵심/이해): Core principles and main theory.
       - STEP 3 (심화/응용): Deep dive or practical application problems.
       - STEP 4 (실전/마무리): Final exam-style practice or summary.
    5. Content Strategy must explain the choice based on vector scores like '목표 이행력' and '학습 주도성'.

    **User Profile:**
    - Grade: ${user.grade}, Score: ${user.mockScore}, Topic: ${user.topic}
    - Vector: ${JSON.stringify(user.vector)}

    **Output Language: KOREAN.**
    **Format: Strictly JSON.**
  `;

  // Define structured schema for JSON output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      lpClass: { type: Type.STRING, enum: ['LP-01', 'LP-02', 'LP-03', 'LP-04', 'LP-05', 'LP-06', 'LP-07', 'LP-08'] },
      lpName: { type: Type.STRING },
      description: { type: Type.STRING },
      predictedSuccessRate: { type: Type.NUMBER },
      contentStrategy: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          reason: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "reason", "tags"]
      },
      steps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['video', 'reading', 'quiz', 'project'] },
            role: { type: Type.STRING },
            estimatedMinutes: { type: Type.NUMBER },
            difficultyScore: { type: Type.NUMBER },
          },
          required: ["id", "title", "description", "type", "role", "estimatedMinutes", "difficultyScore"]
        }
      }
    },
    required: ["lpClass", "lpName", "description", "predictedSuccessRate", "contentStrategy", "steps"]
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    // Directly access text property from response
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const result = JSON.parse(text);
    return { ...result, similarUsers };

  } catch (error) {
    console.error("AI Recommendation Error:", error);
    
    // Fallback selection logic
    const getFallback = () => {
      if (user.mockScore >= 90) return { id: 'LP-07', name: '도전심화형' };
      if (user.mockScore >= 80) return { id: 'LP-05', name: '마이크로 세션형' };
      if (user.mockScore >= 60) return { id: 'LP-03', name: '표준 이해형' };
      return { id: 'LP-01', name: '개념 보완형' };
    };

    const fb = getFallback();
    
    // Return typed fallback that includes required 'id' for steps
    return {
      lpClass: fb.id,
      lpName: fb.name,
      description: 'AI 서버 지연으로 인해 성적 기반 표준 단계별 학습 경로를 제공합니다.',
      predictedSuccessRate: 80,
      contentStrategy: {
        title: "성적 기반 맞춤 전략",
        reason: "현재 모의고사 성적을 최우선 지표로 하여 안정적인 4단계 학습을 구성했습니다.",
        tags: ["#표준", "#단계별", "#성적매칭"]
      },
      steps: [
        { id: 'f1', title: 'STEP 1: 기초 핵심 진단', description: `${user.topic}의 기초 원리를 점검합니다.`, type: 'reading', role: '기초', estimatedMinutes: 15, difficultyScore: 3 },
        { id: 'f2', title: 'STEP 2: 핵심 이론 강화', description: '주요 출제 원리를 심층 학습합니다.', type: 'video', role: '핵심', estimatedMinutes: 25, difficultyScore: 5 },
        { id: 'f3', title: 'STEP 3: 응용 문제 풀이', description: '고득점을 위한 변형 유형을 공략합니다.', type: 'quiz', role: '심화', estimatedMinutes: 30, difficultyScore: 7 },
        { id: 'f4', title: 'STEP 4: 실전 최종 점검', description: '단원 마무리 실전 테스트를 진행합니다.', type: 'quiz', role: '완성', estimatedMinutes: 20, difficultyScore: 8 }
      ],
      similarUsers: similarUsers
    };
  }
};
