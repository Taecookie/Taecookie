
export interface UserBasicInfo {
  name: string;
  gender: 'M' | 'F'; // 성별 추가
  grade: string; // 중1 ~ 고3
  subject: 'korean' | 'english' | 'math'; 
  topic: string; 
  mockScore: number; 
  availableTime: number; 
  preferredMethod: 'lecture' | 'textbook' | 'practice'; 
  learningGoal: 'concept' | 'score' | 'review' | 'advance'; 
}

export interface UserVector {
  prefer_practice: number;    
  challenge_seeking: number;  
  session_length: number;     
  feedback_style: number;     
  persistence: number;        
  confidence_level: number;   
  prefer_video?: number; 
}

export interface UserProfile extends UserBasicInfo {
  vector: UserVector;
}

export interface ExistingUser extends UserProfile {
  id: string;
  matchScore?: number; 
  lpClass: string;     
  lpName: string;      
  lastActivity: string; 
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'reading' | 'quiz' | 'project';
  role: string; 
  estimatedMinutes: number;
  difficultyScore: number;
}

export interface ContentStrategy {
  title: string; 
  reason: string; 
  tags: string[]; 
}

export interface LearningPathResponse {
  lpClass: string; 
  lpName: string;       
  description: string;
  contentStrategy: ContentStrategy; 
  steps: LearningStep[];
  predictedSuccessRate: number;
  similarUsers: ExistingUser[];
}

export enum AppState {
  ONBOARDING = 'ONBOARDING',
  PREFERENCE_TEST = 'PREFERENCE_TEST',
  LOADING_AI = 'LOADING_AI',
  DASHBOARD = 'DASHBOARD',
}
