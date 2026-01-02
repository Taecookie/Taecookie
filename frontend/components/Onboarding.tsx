
import React, { useState, useEffect } from 'react';
import { UserBasicInfo } from '../types';
import { User, GraduationCap, Clock, BookOpen, Trophy, School, BookType, Check, Users } from 'lucide-react';

interface Props {
  onComplete: (info: UserBasicInfo) => void;
}

interface FormState extends Omit<UserBasicInfo, 'mockScore'> {
  mockScore: number | string;
}

const SUBJECT_TOPICS = {
  korean: ['문학', '독서(비문학)', '화법과 작문', '언어와 매체'],
  english: ['독해(Reading)', '어법/어휘(Grammar)', '듣기(Listening)'],
  math: ['수학(상/하)', '수학 I', '수학 II', '미적분', '확률과 통계', '기하']
};

export const Onboarding: React.FC<Props> = ({ onComplete }) => {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    gender: 'M',
    grade: '중2',
    subject: 'math',
    topic: '수학(상/하)',
    mockScore: '',
    availableTime: 60,
    preferredMethod: 'lecture',
    learningGoal: 'score'
  });

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      topic: SUBJECT_TOPICS[prev.subject][0]
    }));
  }, [formData.subject]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'mockScore') {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? '' : Number(value)
      }));
    } else if (name === 'availableTime') {
      setFormData(prev => ({
        ...prev,
        [name]: Number(value)
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value 
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name) {
      const finalData: UserBasicInfo = {
        ...formData,
        mockScore: formData.mockScore === '' ? 0 : Number(formData.mockScore),
      } as UserBasicInfo;
      onComplete(finalData);
    }
  };

  const getScoreTier = (score: number | string) => {
    const numScore = Number(score);
    if (score === '' || isNaN(numScore)) return "-";
    if (numScore >= 90) return "1등급 (최상위)";
    if (numScore >= 80) return "2등급 (상위)";
    if (numScore >= 70) return "3등급 (중상위)";
    if (numScore >= 60) return "4등급 (중위)";
    return "5등급 이하 (기초)";
  };

  const getTimeLabel = (time: number) => {
    if (time === 15) return "30분 미만";
    if (time >= 240) return "4시간 이상";
    const hours = Math.floor(time / 60);
    const mins = time % 60;
    if (hours > 0 && mins > 0) return `${hours}시간 ${mins}분`;
    if (hours > 0) return `${hours}시간`;
    return `${mins}분`;
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
      <div className="mb-6 text-center">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">기본 학습 정보</h2>
        <p className="text-slate-500 mt-2 text-sm">
          1단계: 인구통계 및 환경 데이터 수집<br/>
          (과목 및 모의고사 성적 기반)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 이름 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">이름</label>
          <input
            name="name"
            type="text"
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="홍길동"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        {/* 성별 - 드롭다운으로 변경 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">성별</label>
          <div className="relative">
            <Users className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              name="gender"
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="M">남성</option>
              <option value="F">여성</option>
            </select>
          </div>
        </div>

        {/* 학년 선택 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">학년</label>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              name="grade"
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              value={formData.grade}
              onChange={handleChange}
            >
              <option value="중1">중학교 1학년</option>
              <option value="중2">중학교 2학년</option>
              <option value="중3">중학교 3학년</option>
              <option value="고1">고등학교 1학년</option>
              <option value="고2">고등학교 2학년</option>
              <option value="고3">고등학교 3학년</option>
            </select>
          </div>
        </div>

        {/* 학습 과목 및 단원 선택 */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
          <label className="block text-sm font-bold text-slate-800 mb-3">학습 과목 및 단원 선택</label>
          <div className="flex gap-2 mb-4">
            {[
              { val: 'korean', label: '국어' },
              { val: 'english', label: '영어' },
              { val: 'math', label: '수학' }
            ].map(subject => (
              <button
                key={subject.val}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, subject: subject.val as any }))}
                className={`flex-1 py-2 text-sm font-bold rounded-lg border transition-all ${
                  formData.subject === subject.val
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-white hover:text-slate-700'
                }`}
              >
                {subject.label}
              </button>
            ))}
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-3">
             <div className="text-xs text-slate-400 mb-2 font-medium">세부 학습 분야를 선택하세요:</div>
             <div className="grid grid-cols-2 gap-2">
                {SUBJECT_TOPICS[formData.subject].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, topic: topic }))}
                    className={`text-left px-3 py-2 rounded-md text-sm transition-all flex items-center justify-between group ${
                      formData.topic === topic
                        ? 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold'
                        : 'bg-white border border-slate-100 text-slate-600 hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <span>{topic}</span>
                    {formData.topic === topic && <Check size={14} className="text-indigo-600"/>}
                  </button>
                ))}
             </div>
          </div>
        </div>

        {/* 모의고사 점수 */}
        <div>
          <div className="flex justify-between items-end mb-1">
             <label className="block text-sm font-medium text-slate-700">모의고사 점수</label>
             <span className="text-xs font-bold text-indigo-600">{getScoreTier(formData.mockScore)}</span>
          </div>
          <div className="relative">
            <Trophy className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              name="mockScore"
              type="number"
              min={0}
              max={100}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="0 ~ 100"
              value={formData.mockScore}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* 학습 가능 시간 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">하루 학습 가능 시간</label>
          <div className="relative">
            <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              name="availableTime"
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              value={formData.availableTime}
              onChange={handleChange}
            >
              {[15, 30, 60, 90, 120, 150, 180, 210, 240].map((time) => (
                <option key={time} value={time}>
                  {getTimeLabel(time)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 선호 학습 방식 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">선호하는 학습 방식</label>
          <div className="flex gap-3">
             {[
               { val: 'lecture', label: '인터넷 강의', icon: <BookType size={14}/> }, 
               { val: 'textbook', label: '교재 독학', icon: <School size={14}/> }, 
               { val: 'practice', label: '문제 풀이', icon: <BookOpen size={14}/> }
             ].map((opt) => (
               <button
                key={opt.val}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, preferredMethod: opt.val as any }))}
                className={`flex-1 py-2 text-sm rounded-lg border transition-all flex items-center justify-center gap-1 ${
                  formData.preferredMethod === opt.val
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
               >
                 {opt.icon}
                 {opt.label}
               </button>
             ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg transition-all shadow-md mt-2"
        >
          다음: 학습 방식 진단 (2단계)
        </button>
      </form>
    </div>
  );
};
