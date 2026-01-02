import React from 'react';
import { UserProfile, LearningPathResponse, UserVector } from '../types';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip
} from 'recharts';
import { PlayCircle, FileText, HelpCircle, Layout, Trophy, Users, Target, User, Timer, Sparkles, ChevronRight, CheckCircle } from 'lucide-react';

interface Props {
  user: UserProfile;
  path: LearningPathResponse;
  onReset: () => void;
}

const formatVectorData = (vector: UserVector) => [
  { subject: '실전력', A: (vector.prefer_practice || 0) * 100, fullMark: 100 },
  { subject: '도전 선호도', A: (vector.challenge_seeking || 0) * 100, fullMark: 100 },
  { subject: '집중 지속 시간', A: (vector.session_length || 0) * 100, fullMark: 100 },
  { subject: '피드백 의존도', A: (vector.feedback_style || 0) * 100, fullMark: 100 },
  { subject: '목표 이행력', A: (vector.persistence || 0) * 100, fullMark: 100 },
  { subject: '학습 주도성', A: (vector.confidence_level || 0) * 100, fullMark: 100 },
];

export const Dashboard: React.FC<Props> = ({ user, path, onReset }) => {
  const userVectorData = formatVectorData(user.vector);

  const getIcon = (type: string) => {
    switch(type) {
      case 'video': return <PlayCircle className="text-blue-500" />;
      case 'reading': return <FileText className="text-emerald-500" />;
      case 'quiz': return <HelpCircle className="text-amber-500" />;
      default: return <Layout className="text-purple-500" />;
    }
  };

  const getSubjectLabel = (subj: string) => {
    if (subj === 'korean') return '국어';
    if (subj === 'english') return '영어';
    if (subj === 'math') return '수학';
    return subj;
  };

  const totalMinutes = path.steps.reduce((acc, step) => acc + step.estimatedMinutes, 0);
  const formatTotalTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0) return `${h}시간 ${m}분`;
    return `${m}분`;
  };

  const successRate = path.predictedSuccessRate <= 1 
    ? Math.round(path.predictedSuccessRate * 100) 
    : Math.round(path.predictedSuccessRate);

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200">
               {path.lpClass} 판정
             </span>
             <span className="text-slate-400 text-sm">| 단계별 개인 맞춤 학습 최적화</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{path.lpName}</h1>
          <p className="text-slate-500 mt-1">
            {user.name}님의 성향을 고려한 <strong>단계별 추천학습</strong> 경로입니다.
          </p>
        </div>
        <button 
            onClick={onReset}
            className="px-4 py-2 text-sm text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            초기화 후 다시 진단
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gradient-to-br from-indigo-50 to-white rounded-2xl p-6 shadow-sm border border-indigo-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={100} className="text-indigo-600" /></div>
             <div className="relative z-10">
               <h2 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2">
                 <Sparkles className="text-indigo-600" size={20} /> 콘텐츠 배정 전략
               </h2>
               <h3 className="text-xl font-bold text-slate-800 mb-3">"{path.contentStrategy.title}"</h3>
               <p className="text-slate-600 mb-4 leading-relaxed bg-white/60 p-3 rounded-lg border border-indigo-50/50">{path.contentStrategy.reason}</p>
               <div className="flex flex-wrap gap-2">
                 {path.contentStrategy.tags.map((tag, i) => (
                   <span key={i} className="px-3 py-1 bg-white border border-indigo-200 text-indigo-600 rounded-full text-xs font-bold shadow-sm">{tag}</span>
                 ))}
               </div>
             </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-3 border-b border-slate-50 pb-4">
                <div>
                  <h2 className="font-bold text-xl text-slate-800">단계별 추천학습</h2>
                  <p className="text-sm text-slate-400 mt-1">{getSubjectLabel(user.subject)} - {user.topic}</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                     <Timer size={16} /> <span className="font-bold text-sm">총 {formatTotalTime(totalMinutes)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-green-700 bg-green-50 px-3 py-1 rounded-lg border border-green-100">
                     <Trophy size={16} /> <span className="font-bold text-sm">기대 도달도 {successRate}%</span>
                  </div>
                </div>
             </div>
             
             <div className="relative space-y-6">
                <div className="absolute left-8 top-4 bottom-4 w-0.5 bg-indigo-50"></div>
                {path.steps.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 group">
                    <div className="w-16 h-16 flex items-center justify-center shrink-0 z-10">
                        <div className="w-12 h-12 rounded-full bg-white border-2 border-indigo-500 shadow-sm flex flex-col items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                           <span className="text-[10px] font-bold leading-none">STEP</span>
                           <span className="text-lg font-black leading-none">{idx + 1}</span>
                        </div>
                    </div>
                    <div className="flex-1 bg-white border border-slate-200 p-5 rounded-2xl group-hover:border-indigo-300 group-hover:shadow-md transition-all">
                        <div className="flex justify-between items-center mb-2">
                           <div className="flex items-center gap-2">
                              <div className="p-1.5 bg-slate-50 rounded-lg">{getIcon(step.type)}</div>
                              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{step.role}</span>
                           </div>
                           <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded text-[10px] font-bold text-slate-400 border border-slate-100">
                              <ChevronRight size={12} /> {step.estimatedMinutes}분
                           </div>
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg mb-2">{step.title}</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
             <div className="mb-5">
               <h3 className="font-bold text-slate-800 flex items-center gap-2"><Users size={18} /> 유사 성향 학습자 추천 사례</h3>
               <p className="text-xs text-slate-500 mt-1">{user.grade} 학생들 중 학습 성향 벡터가 유사한 유저들의 학습 이력입니다.</p>
             </div>
             <div className="space-y-4">
                {path.similarUsers?.map(u => (
                  <div key={u.id} className="flex flex-col sm:flex-row rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
                     <div className="flex-1 p-4 bg-white flex flex-col justify-center">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">{u.name[0]}</div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-800">{u.name} ({u.gender === 'M' ? '남' : '여'})</span>
                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">{u.matchScore}% 일치</span>
                              </div>
                              <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded border border-emerald-100">{u.lpClass}: {u.lpName}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">{u.grade} · {getSubjectLabel(u.subject)} ({u.topic}) · 모의 {u.mockScore}점</div>
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                            <CheckCircle size={12} className="text-emerald-500" /> 최근 학습 내역
                          </div>
                          <div className="text-sm font-medium text-slate-700">{u.lastActivity}</div>
                        </div>
                     </div>
                     <div className="w-full sm:w-40 bg-indigo-50/80 border-l border-indigo-100 p-2 flex flex-col items-center justify-center relative">
                        <span className="absolute top-2 left-2 text-[10px] font-bold text-indigo-400">성향 분석</span>
                        {/* 수정 포인트 1: 인라인 스타일로 고정 높이 112px(h-28) 부여 */}
                        <div style={{ width: '100%', height: '112px' }}>
                          <ResponsiveContainer width="100%" height="100%" minHeight={112}>
                            <RadarChart cx="50%" cy="50%" outerRadius="65%" data={formatVectorData(u.vector)}>
                              <PolarGrid gridType="polygon" stroke="#cbd5e1" strokeWidth={1} />
                              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 8, fill: '#475569', fontWeight: 600 }} />
                              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar name="User" dataKey="A" stroke="#6366f1" strokeWidth={2} fill="#6366f1" fillOpacity={0.4} />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col items-center">
              <h3 className="font-bold text-slate-800 mb-2 w-full text-left flex items-center gap-2"><Target size={18} /> 나의 성향 벡터</h3>
              {/* 수정 포인트 2: 인라인 스타일로 고정 높이 256px(h-64) 부여 */}
              <div className="w-full" style={{ height: '256px' }}>
                <ResponsiveContainer width="100%" height="100%" minHeight={256}>
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={userVectorData}>
                    <PolarGrid /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                    <Radar name="User" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.5} /><Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-center text-slate-400 mt-2">18문항의 정밀 진단을 통해 추출된<br/>6가지 핵심 학습 지표입니다.</p>
           </div>
           
           <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><User size={18} /> 학생 프로필</h3>
              <div className="space-y-3 text-sm opacity-90">
                 <div className="flex justify-between border-b border-slate-700 pb-2">
                   <span>정보</span> <span className="font-mono">{user.grade} ({user.gender === 'M' ? '남성' : '여성'})</span>
                 </div>
                 <div className="flex justify-between border-b border-slate-700 pb-2">
                   <span>선택 과목</span> <span className="font-mono">{getSubjectLabel(user.subject)}</span>
                 </div>
                 <div className="flex justify-between border-b border-slate-700 pb-2">
                   <span>세부 단원</span> <span className="font-mono">{user.topic}</span>
                 </div>
                 <div className="flex justify-between border-b border-slate-700 pb-2">
                   <span>모의고사</span> <span className="font-mono">{user.mockScore}점</span>
                 </div>
                 <div className="flex justify-between border-b border-slate-700 pb-2">
                   <span>가용 시간</span> <span className="font-mono">{user.availableTime}분/일</span>
                 </div>
                 <div className="flex justify-between">
                   <span>선호 방식</span> <span className="font-mono">{user.preferredMethod === 'lecture' ? '인터넷 강의' : user.preferredMethod === 'textbook' ? '교재 독학' : '문제 풀이'}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};