
import React, { useState } from 'react';
import { Onboarding } from './components/Onboarding';
import { PreferenceTest } from './components/PreferenceTest';
import { Dashboard } from './components/Dashboard';
import { UserProfile, UserBasicInfo, UserVector, AppState, LearningPathResponse } from './types';
import { submitAndFetchLearningPath } from './services/apiService'; // 백엔드 서비스로 교체
import { BrainCircuit, Loader2 } from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.ONBOARDING);
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [learningPath, setLearningPath] = useState<LearningPathResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBasicInfoComplete = (info: UserBasicInfo) => {
    setUserProfile({ ...info, vector: {} as any }); 
    setAppState(AppState.PREFERENCE_TEST);
  };

  const handleVectorComplete = async (vector: UserVector, goal: string) => {
    if (!userProfile) return;

    const finalProfile: UserProfile = { 
      ...userProfile, 
      vector: vector,
      learningGoal: goal as any 
    };
    
    setUserProfile(finalProfile);
    setAppState(AppState.LOADING_AI);

    try {
      // 로컬 AI 대신 실제 FastAPI 백엔드 호출
      const path = await submitAndFetchLearningPath(finalProfile);
      setLearningPath(path);
      setAppState(AppState.DASHBOARD);
    } catch (e) {
      console.error(e);
      setErrorMsg("서버와 통신하는 중 오류가 발생했습니다. 백엔드 서버 상태를 확인해주세요.");
      // 오류 발생 시 잠시 후 온보딩으로 복귀하거나 재시도 버튼 제공 가능
      setTimeout(() => {
        setAppState(AppState.ONBOARDING);
        setErrorMsg(null);
      }, 3000);
    }
  };

  const handleReset = () => {
    setAppState(AppState.ONBOARDING);
    setUserProfile(null);
    setLearningPath(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <BrainCircuit size={20} />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">NeuroPath AI</span>
          </div>
          {userProfile && userProfile.name && (
             <div className="text-sm text-slate-500">
               {userProfile.name} ({userProfile.grade})
             </div>
          )}
        </div>
      </nav>

      <main className="flex-1 flex flex-col justify-center py-8">
        {errorMsg && (
          <div className="max-w-md mx-auto mb-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-center animate-bounce">
            {errorMsg}
          </div>
        )}

        {appState === AppState.ONBOARDING && (
          <div className="animate-fade-in">
            <Onboarding onComplete={handleBasicInfoComplete} />
          </div>
        )}

        {appState === AppState.PREFERENCE_TEST && (
          <div className="animate-fade-in px-4">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">학습 성향 정밀 진단</h2>
              <p className="text-slate-500">6가지 질문을 통해 학습 Vector를 추출합니다.</p>
            </div>
            <PreferenceTest onComplete={handleVectorComplete} />
          </div>
        )}

        {appState === AppState.LOADING_AI && (
          <div className="flex flex-col items-center justify-center animate-fade-in text-center">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <h3 className="text-xl font-bold text-slate-800">백엔드 분석 서버 연결 중...</h3>
            <p className="text-slate-500 mt-2">
              유저 성향 벡터를 기반으로 최적의<br/>학습 경로(LP)를 할당하고 있습니다.
            </p>
          </div>
        )}

        {appState === AppState.DASHBOARD && userProfile && learningPath && (
          <div className="animate-fade-in">
             <Dashboard 
               user={userProfile} 
               path={learningPath} 
               onReset={handleReset} 
             />
          </div>
        )}
      </main>
    </div>
  );
}
