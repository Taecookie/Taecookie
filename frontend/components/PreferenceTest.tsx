import React, { useState } from 'react';
import { UserVector } from '../types';
import { PlayCircle, Brain, Zap, Target, Battery, Clock, CheckCircle2 } from 'lucide-react';

interface Props {
  onComplete: (vector: UserVector, goal: string) => void;
}

// 6 Axes, 3 Questions each, 4 Options (1-4 score)
const TEST_DATA = [
  {
    id: 'axis1',
    title: '① 개념 vs 문제풀이 성향',
    icon: <PlayCircle className="text-indigo-600" />,
    description: '새로운 지식을 받아들이는 나만의 방식을 알아봅니다.',
    questions: [
      {
        q: 'Q1-1. 새로운 개념을 배울 때 가장 편한 방식은?',
        options: [
          { score: 1, text: '설명을 들으며 이해해야 시작할 수 있다' },
          { score: 2, text: '설명을 듣고 간단한 예제를 보면 이해된다' },
          { score: 3, text: '예제를 직접 풀면서 이해하는 편이다' },
          { score: 4, text: '문제부터 풀고 막히면 개념을 찾아본다' }
        ]
      },
      {
        q: 'Q1-2. 공부 시작 시 가장 먼저 하는 행동은?',
        options: [
          { score: 1, text: '개념 영상/글부터 본다' },
          { score: 2, text: '개념 요약을 훑어본다' },
          { score: 3, text: '예제 문제를 먼저 본다' },
          { score: 4, text: '바로 문제를 풀어본다' }
        ]
      },
      {
        q: 'Q1-3. 문제를 틀렸을 때 더 도움이 되는 것은?',
        options: [
          { score: 1, text: '개념 설명을 다시 듣는 것' },
          { score: 2, text: '풀이 과정을 차근히 읽는 것' },
          { score: 3, text: '유사 문제를 한두 개 더 푸는 것' },
          { score: 4, text: '다른 유형 문제를 여러 개 푸는 것' }
        ]
      }
    ]
  },
  {
    id: 'axis2',
    title: '② 난이도 선호 (도전 성향)',
    icon: <Zap className="text-amber-500" />,
    description: '내가 학습에서 느끼는 적절한 챌린지 레벨을 찾습니다.',
    questions: [
      {
        q: 'Q2-1. 문제를 고를 때 선호하는 것은?',
        options: [
          { score: 1, text: '쉬운 문제부터 차근차근' },
          { score: 2, text: '쉬운 문제 위주 + 가끔 도전' },
          { score: 3, text: '중간 난이도부터 시작' },
          { score: 4, text: '어려워 보여도 바로 도전' }
        ]
      },
      {
        q: 'Q2-2. 학습 중 막히는 문제가 나오면?',
        options: [
          { score: 1, text: '바로 쉬운 문제로 바꾼다' },
          { score: 2, text: '힌트를 보고 다시 시도한다' },
          { score: 3, text: '조금 더 고민해본다' },
          { score: 4, text: '끝까지 붙잡고 해결하려 한다' }
        ]
      },
      {
        q: 'Q2-3. 성취감을 느끼는 순간은?',
        options: [
          { score: 1, text: '쉬운 문제를 많이 맞혔을 때' },
          { score: 2, text: '어제보다 조금 나아졌을 때' },
          { score: 3, text: '어려운 문제를 이해했을 때' },
          { score: 4, text: '매우 어려운 문제를 해결했을 때' }
        ]
      }
    ]
  },
  {
    id: 'axis3',
    title: '③ 학습 호흡 (세션 길이)',
    icon: <Clock className="text-emerald-500" />,
    description: '나에게 가장 효율적인 집중 시간 패턴을 분석합니다.',
    questions: [
      {
        q: 'Q3-1. 가장 집중이 잘 되는 공부 시간은?',
        options: [
          { score: 1, text: '15분 이내 (짧게)' },
          { score: 2, text: '20~30분' },
          { score: 3, text: '40~60분' },
          { score: 4, text: '1시간 이상 (길게)' }
        ]
      },
      {
        q: 'Q3-2. 공부 중 쉬는 타이밍은?',
        options: [
          { score: 1, text: '자주 짧게 쉬어야 한다' },
          { score: 2, text: '조금만 피곤해지면 쉰다' },
          { score: 3, text: '정해진 구간까지는 버틴다' },
          { score: 4, text: '목표 달성 전엔 거의 쉬지 않는다' }
        ]
      },
      {
        q: 'Q3-3. 하루 공부 루틴으로 더 맞는 것은?',
        options: [
          { score: 1, text: '짧게 여러 번 (스낵 러닝)' },
          { score: 2, text: '짧게 + 중간 휴식' },
          { score: 3, text: '한두 번 길게' },
          { score: 4, text: '한 번에 몰아서 (딥 워크)' }
        ]
      }
    ]
  },
  {
    id: 'axis4',
    title: '④ 피드백 선호 스타일',
    icon: <CheckCircle2 className="text-blue-500" />,
    description: '오답과 실수를 다루는 나만의 스타일을 확인합니다.',
    questions: [
      {
        q: 'Q4-1. 틀린 문제를 확인할 때 선호하는 방식은?',
        options: [
          { score: 1, text: '상세한 설명을 처음부터 다시 본다' },
          { score: 2, text: '핵심만 요약된 설명을 본다' },
          { score: 3, text: '풀이 과정만 빠르게 확인한다' },
          { score: 4, text: '정답만 보고 다시 풀어본다' }
        ]
      },
      {
        q: 'Q4-2. 학습 중 피드백 빈도는?',
        options: [
          { score: 1, text: '거의 매 문제마다 필요하다' },
          { score: 2, text: '한 단원 끝나면 필요하다' },
          { score: 3, text: '여러 문제 후에 한 번이면 된다' },
          { score: 4, text: '필요할 때만 요청하고 싶다' }
        ]
      },
      {
        q: 'Q4-3. AI가 개입한다면 가장 좋은 방식은?',
        options: [
          { score: 1, text: '계속 방향을 잡아줬으면 좋겠다' },
          { score: 2, text: '가끔 체크해주면 좋겠다' },
          { score: 3, text: '요청할 때만 도와주면 된다' },
          { score: 4, text: '결과만 보여주면 충분하다' }
        ]
      }
    ]
  },
  {
    id: 'axis5',
    title: '⑤ 지속성 (Grit)',
    icon: <Battery className="text-red-500" />,
    description: '학습을 유지하고 목표를 향해 나아가는 끈기를 측정합니다.',
    questions: [
      {
        q: 'Q5-1. 혼자 공부할 때 가장 가까운 모습은?',
        options: [
          { score: 1, text: '시작은 하지만 자주 흐트러진다' },
          { score: 2, text: '하다 멈추는 날이 많다' },
          { score: 3, text: '정해진 건 대부분 지킨다' },
          { score: 4, text: '한번 시작하면 끝까지 한다' }
        ]
      },
      {
        q: 'Q5-2. 계획이 밀렸을 때 나는?',
        options: [
          { score: 1, text: '다시 시작하기 어렵다' },
          { score: 2, text: '며칠 쉬고 재개한다' },
          { score: 3, text: '일정 조정 후 다시 한다' },
          { score: 4, text: '무조건 따라잡는다' }
        ]
      },
      {
        q: 'Q5-3. 장기 목표를 대하는 태도는?',
        options: [
          { score: 1, text: '부담돼서 미루는 편이다' },
          { score: 2, text: '생각은 하지만 실행이 느리다' },
          { score: 3, text: '꾸준히 관리하려 한다' },
          { score: 4, text: '목표 중심으로 움직인다' }
        ]
      }
    ]
  },
  {
    id: 'axis6',
    title: '⑥ 학습 성숙도 및 장애요인',
    icon: <Target className="text-purple-500" />,
    description: '현재 학습을 방해하는 요인을 통해 성숙도를 진단합니다.',
    questions: [
      {
        q: 'Q6-1. 공부가 안 될 때 가장 큰 이유는?',
        options: [
          { score: 1, text: '집중 자체가 안 된다 (습관)' },
          { score: 2, text: '개념이 이해되지 않는다 (지식)' },
          { score: 3, text: '문제 적용이 어렵다 (응용)' },
          { score: 4, text: '시간은 부족한데 할 건 많다 (효율)' }
        ]
      },
      {
        q: 'Q6-2. 성적이 안 오를 때 주된 원인은?',
        options: [
          { score: 1, text: '공부 습관 부족' },
          { score: 2, text: '기초 개념 부족' },
          { score: 3, text: '문제 유형 적응 부족' },
          { score: 4, text: '실전 연습 부족' }
        ]
      },
      {
        q: 'Q6-3. 도움이 가장 필요하다고 느끼는 순간은?',
        options: [
          { score: 1, text: '공부 시작 전 (동기부여)' },
          { score: 2, text: '개념 이해 단계' },
          { score: 3, text: '문제 적용 단계' },
          { score: 4, text: '시험 직전 정리 단계' }
        ]
      }
    ]
  }
];

export const PreferenceTest: React.FC<Props> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0); // 0 to 5 (6 axes)
  // Store answers as { "axisId-qIdx": score }
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [learningGoal, setLearningGoal] = useState<string>('score');

  const currentSection = TEST_DATA[currentStep];

  const handleOptionSelect = (qIdx: number, score: number) => {
    setAnswers(prev => ({
      ...prev,
      [`${currentStep}-${qIdx}`]: score
    }));
  };

  const isStepComplete = () => {
    // Check if all 3 questions in current section have answers
    return [0, 1, 2].every(qIdx => answers[`${currentStep}-${qIdx}`] !== undefined);
  };

  const handleNext = () => {
    if (currentStep < TEST_DATA.length - 1) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    } else {
      finishTest();
    }
  };

  const calculateNormalizedScore = (stepIndex: number) => {
    // Sum scores (1-4) for the 3 questions in this step
    const s1 = answers[`${stepIndex}-0`] || 0;
    const s2 = answers[`${stepIndex}-1`] || 0;
    const s3 = answers[`${stepIndex}-2`] || 0;
    
    // Min sum = 3, Max sum = 12. 
    // Normalize to 0.0 ~ 1.0
    // (Sum - 3) / 9
    return (s1 + s2 + s3 - 3) / 9;
  };

  const finishTest = () => {
    // Calculate final vector
    // Axis 1: Concept(Low) vs Practice(High)
    const axis1Score = calculateNormalizedScore(0);
    const prefer_practice = axis1Score;
    const prefer_video = 1 - axis1Score; // Inverse

    const vector: UserVector = {
      prefer_video: parseFloat(prefer_video.toFixed(2)),
      prefer_practice: parseFloat(prefer_practice.toFixed(2)),
      challenge_seeking: parseFloat(calculateNormalizedScore(1).toFixed(2)),
      session_length: parseFloat(calculateNormalizedScore(2).toFixed(2)),
      feedback_style: parseFloat(calculateNormalizedScore(3).toFixed(2)),
      persistence: parseFloat(calculateNormalizedScore(4).toFixed(2)),
      confidence_level: parseFloat(calculateNormalizedScore(5).toFixed(2)), // Mapped from difficulty source
    };

    onComplete(vector, learningGoal);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2 text-sm font-medium text-slate-500">
          <span>{currentSection.title}</span>
          <span>{currentStep + 1} / {TEST_DATA.length}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div
            className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / TEST_DATA.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-slate-100 min-h-[500px] flex flex-col">
        
        {/* Header */}
        <div className="mb-6 border-b border-slate-100 pb-4">
           <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-2">
             {currentSection.icon}
             {currentSection.title}
           </h3>
           <p className="text-slate-500 text-sm">
             {currentSection.description}
           </p>
        </div>

        {/* Questions */}
        <div className="space-y-8 flex-1">
          {currentSection.questions.map((q, qIdx) => (
            <div key={qIdx} className="animate-fade-in">
              <p className="font-bold text-slate-800 mb-3 text-sm md:text-base">{q.q}</p>
              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt) => {
                  const isSelected = answers[`${currentStep}-${qIdx}`] === opt.score;
                  return (
                    <button
                      key={opt.score}
                      onClick={() => handleOptionSelect(qIdx, opt.score)}
                      className={`text-left p-3 rounded-lg border text-sm transition-all duration-200 flex items-center gap-3
                        ${isSelected 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-[1.01]' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0
                        ${isSelected ? 'border-white' : 'border-slate-300'}`}>
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                      </div>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer / Navigation */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleNext}
            disabled={!isStepComplete()}
            className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md
              ${isStepComplete() 
                ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5' 
                : 'bg-slate-300 cursor-not-allowed'}`}
          >
            {currentStep === TEST_DATA.length - 1 ? '분석 결과 확인하기' : '다음 단계로'}
          </button>
        </div>

      </div>
      
      {/* Goal Selector - Only shown on last step or separate? 
          The previous design had it in step 4. Let's make it a small footer on the final step 
          before submitting, or integrate into the flow. 
          Given the user prompt focused on the 6 axes, let's add the Goal selector 
          cleanly at the bottom of the LAST step (Axis 6). 
      */}
      {currentStep === TEST_DATA.length - 1 && (
        <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 animate-fade-in">
           <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
             <Target className="w-4 h-4 text-indigo-600" />
             최종 학습 목표 선택
           </label>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
             {[
               { val: 'concept', label: '개념 완성' },
               { val: 'score', label: '점수 향상' },
               { val: 'remedial', label: '기초 보완' },
               { val: 'advance', label: '심화/선행' }
             ].map(opt => (
               <button
                 key={opt.val}
                 onClick={() => setLearningGoal(opt.val)}
                 className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors
                   ${learningGoal === opt.val 
                     ? 'bg-slate-800 text-white border-slate-800' 
                     : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
               >
                 {opt.label}
               </button>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};