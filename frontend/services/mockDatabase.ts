
import { ExistingUser, UserProfile, UserVector } from "../types";

const randomVector = (): UserVector => ({
  prefer_video: Math.random(),
  prefer_practice: Math.random(),
  challenge_seeking: Math.random(),
  session_length: Math.random(),
  persistence: Math.random(),
  feedback_style: Math.random(),
  confidence_level: Math.random()
});

const KOREAN_NAMES = [
  "김민준", "이서연", "박지훈", "최수민", "정현우", 
  "강도윤", "윤아린", "임서준", "한지우", "오하은",
  "신예준", "서민지", "권우진", "황지아", "송현준",
  "류서현", "백도현", "고은지", "문승우", "허채원",
  "김지우", "이준호", "박서현", "최민재", "정수진"
];

const SUBJECT_TOPICS = {
  korean: ['문학', '독서(비문학)', '화법과 작문', '언어와 매체'],
  english: ['독해(Reading)', '어법/어휘(Grammar)', '듣기(Listening)'],
  math: ['수학(상/하)', '수학 I', '수학 II', '미적분', '확률과 통계', '기하']
};

const LP_MAP = {
  'LP-01': '개념 보완형',
  'LP-02': '개념 보완혼합형',
  'LP-03': '표준 이해형',
  'LP-04': '내신 대비형',
  'LP-05': '마이크로 세션형',
  'LP-06': '상위권 정교화형',
  'LP-07': '도전심화형',
  'LP-08': '선행심화형'
};

const ACTIVITY_SAMPLES = [
  "핵심 개념 인강 시청 완료",
  "단원 평가 오답 정리 완료",
  "고난도 기출 문제 20제 풀이",
  "독해 지문 키워드 분석 학습",
  "실전 모의고사 1회분 응시",
  "유형별 취약점 보완 문제집 풀이"
];

export const MOCK_USERS: ExistingUser[] = Array.from({ length: 600 }, (_, i) => {
  const goals = ['concept', 'score', 'remedial', 'advance'];
  const grades = ['중1', '중2', '중3', '고1', '고2', '고3'];
  const subjects = ['korean', 'english', 'math'];
  const methods = ['lecture', 'textbook', 'practice'];
  
  const subject = subjects[Math.floor(Math.random() * subjects.length)] as 'korean' | 'english' | 'math';
  const availableTopics = SUBJECT_TOPICS[subject];
  const topic = availableTopics[Math.floor(Math.random() * availableTopics.length)];
  const score = 40 + Math.floor(Math.random() * 60);

  let lpCode = 'LP-03';
  if (score >= 90) lpCode = Math.random() > 0.5 ? 'LP-07' : 'LP-08';
  else if (score >= 80) lpCode = Math.random() > 0.5 ? 'LP-05' : 'LP-06';
  else if (score >= 60) lpCode = Math.random() > 0.5 ? 'LP-03' : 'LP-04';
  else lpCode = Math.random() > 0.5 ? 'LP-01' : 'LP-02';

  return {
    id: `u${i + 1}`,
    name: KOREAN_NAMES[i % KOREAN_NAMES.length],
    gender: Math.random() > 0.5 ? 'M' : 'F', // 성별 목 데이터 추가
    grade: grades[Math.floor(Math.random() * grades.length)],
    subject: subject,
    topic: topic,
    mockScore: score,
    availableTime: [30, 60, 90, 120, 150, 180][Math.floor(Math.random() * 6)],
    preferredMethod: methods[Math.floor(Math.random() * methods.length)] as any,
    learningGoal: goals[Math.floor(Math.random() * goals.length)] as any,
    vector: randomVector(),
    lpClass: lpCode,
    lpName: LP_MAP[lpCode as keyof typeof LP_MAP],
    lastActivity: ACTIVITY_SAMPLES[Math.floor(Math.random() * ACTIVITY_SAMPLES.length)]
  };
});

const calculateEuclideanDistance = (v1: UserVector, v2: UserVector): number => {
  const keys = ['prefer_practice', 'challenge_seeking', 'session_length', 'feedback_style', 'persistence', 'confidence_level'] as (keyof UserVector)[];
  let sum = 0;
  keys.forEach(key => {
    if (v1[key] !== undefined && v2[key] !== undefined) {
      sum += Math.pow((v1[key] as number) - (v2[key] as number), 2);
    }
  });
  return Math.sqrt(sum);
};

export const findTop5SimilarUsers = (userProfile: UserProfile): ExistingUser[] => {
  const targetVector = userProfile.vector;
  const sameSubjectAndGrade = MOCK_USERS.filter(u => 
    u.subject === userProfile.subject && 
    u.grade === userProfile.grade
  );
  let candidatePool = sameSubjectAndGrade;
  const scorePeers = sameSubjectAndGrade.filter(u => Math.abs(u.mockScore - userProfile.mockScore) <= 20);
  if (scorePeers.length >= 10) candidatePool = scorePeers;

  const scoredUsers = candidatePool.map(user => {
    const distance = calculateEuclideanDistance(targetVector, user.vector);
    const matchScore = Math.round(Math.max(0, 100 - (distance / 2.45 * 100))); // sqrt(6) max distance approx 2.45
    return { ...user, matchScore };
  });

  scoredUsers.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  return scoredUsers.slice(0, 5);
};
