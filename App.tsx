
import React, { useState, useCallback, useMemo } from 'react';
import { LESSONS } from './constants';
import type { Lesson, Progress, QuizAnswers } from './types';
import { generateText } from './services/geminiService';
import { Icon } from './components/Icons';

// --- Helper Components defined outside App to prevent re-renders ---

interface ProgressHeaderProps {
  progress: Progress;
}

const ProgressHeader: React.FC<ProgressHeaderProps> = ({ progress }) => (
  <header className="mb-8 flex items-center justify-between bg-white/50 backdrop-blur-sm p-4 rounded-xl shadow-md border border-slate-200/80 sticky top-4 z-10">
    <div className="flex items-center gap-2">
      <div className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">P</div>
      <h1 className="text-xl md:text-2xl font-bold text-slate-800">Prompt Mastery</h1>
    </div>
    <div className="flex items-center gap-4 md:gap-6 text-slate-600">
      <div className="flex items-center gap-2">
        <Icon name="xp" className="w-6 h-6 text-amber-500" />
        <div>
          <div className="text-xs font-medium text-slate-500">XP</div>
          <div className="font-bold text-slate-800">{progress.xp}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Icon name="streak" className="w-6 h-6 text-rose-500" />
        <div>
          <div className="text-xs font-medium text-slate-500">Streak</div>
          <div className="font-bold text-slate-800">{progress.streak}</div>
        </div>
      </div>
    </div>
  </header>
);

interface LessonCardProps {
    lesson: Lesson;
    isCompleted: boolean;
    isLocked: boolean;
    onClick: () => void;
}

const LessonCard: React.FC<LessonCardProps> = ({ lesson, isCompleted, isLocked, onClick }) => (
    <button
        onClick={onClick}
        disabled={isLocked}
        className={`w-full text-left p-5 rounded-xl transition-all duration-300 shadow-lg border ${
        isLocked 
        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
        : isCompleted 
        ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 hover:shadow-emerald-200/50' 
        : 'bg-white border-slate-200 hover:bg-slate-50 hover:shadow-indigo-100/50'
        }`}
    >
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
                    isLocked ? 'bg-slate-200' : isCompleted ? 'bg-emerald-100' : 'bg-indigo-100'
                }`}>
                    {lesson.badge.emoji}
                </div>
                <div>
                    <p className={`font-semibold ${isLocked ? 'text-slate-500' : 'text-slate-800'}`}>
                        Day {lesson.id}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{lesson.title}</h3>
                </div>
            </div>
            <div className="text-3xl">
                {isLocked ? <Icon name="lock" className="w-6 h-6 text-slate-400"/> : isCompleted ? <Icon name="check" className="w-8 h-8 text-emerald-500"/> : '→'}
            </div>
        </div>
    </button>
);


// --- Main App Component ---

export default function App() {
  const [currentDay, setCurrentDay] = useState<number>(0); // 0 = home
  const [sandboxPrompt, setSandboxPrompt] = useState('');
  const [sandboxResponse, setSandboxResponse] = useState('');
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [challengeText, setChallengeText] = useState('');

  const [progress, setProgress] = useState<Progress>({ 
    xp: 0, 
    streak: 0, 
    completedLessons: new Set()
  });

  const [answers, setAnswers] = useState<QuizAnswers>({});

  const startLesson = useCallback((day: number) => {
    setSandboxPrompt('');
    setSandboxResponse('');
    setSandboxError(null);
    setReflectionText('');
    setChallengeText('');
    setCurrentDay(day);
  }, []);

  const goHome = useCallback(() => setCurrentDay(0), []);

  const runSandbox = async (promptToRun: string) => {
    if (!promptToRun.trim()) {
      setSandboxError('Write a prompt before running the sandbox.');
      return;
    }
    setIsLoading(true);
    setSandboxResponse('');
    setSandboxError(null);
    try {
      setSandboxResponse(await generateText(promptToRun));
    } catch (error) {
      console.error('Sandbox run failed:', error);
      setSandboxError(error instanceof Error ? error.message : 'An unknown error occurred while contacting the AI.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const submitReflection = useCallback((lessonId: number) => {
    if (!reflectionText.trim()) {
        alert("Please write a reflection first!");
        return;
    }
    setProgress(p => ({
        ...p,
        xp: p.xp + 25,
        streak: p.streak + 1,
        completedLessons: new Set(p.completedLessons).add(lessonId)
    }));
    alert('Reflection saved! +25 XP. You\'ve completed the day!');
    goHome();
  }, [reflectionText, goHome]);


  const submitQuiz = useCallback((lessonId: number, questionIndex: number, choiceIndex: number) => {
    const lesson = LESSONS.find(l => l.id === lessonId);
    if (!lesson) {
      console.error(`Cannot grade quiz answer: no lesson with id ${lessonId}.`);
      return;
    }

    const question = lesson.quiz[questionIndex];
    if (!question) {
      console.error(`Cannot grade quiz answer: lesson ${lessonId} has no question at index ${questionIndex}.`);
      return;
    }

    const isCorrect = question.a === choiceIndex;

    setAnswers(a => ({
        ...a,
        [lessonId]: {
            ...a[lessonId],
            [questionIndex]: { choiceIndex, correct: isCorrect }
        }
    }));

    if (!answers[lessonId] || !answers[lessonId][questionIndex]) {
        setProgress(p => ({ ...p, xp: p.xp + (isCorrect ? 15 : 5) }));
    }
  }, [answers]);

  const resetProgress = useCallback(() => {
    if(window.confirm("Are you sure you want to reset all your progress?")) {
        setProgress({ xp: 0, streak: 0, completedLessons: new Set() });
        setAnswers({});
        alert('Progress has been reset.');
    }
  }, []);

  const currentLesson = useMemo(() => LESSONS.find(l => l.id === currentDay), [currentDay]);

  const renderHome = () => (
    <main className="space-y-6">
      <section className="bg-white rounded-xl p-6 shadow-md border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to Your 7-Day Challenge!</h2>
        <p className="text-slate-600 mb-4">Complete one lesson each day to build a powerful new skill in AI communication. Each lesson takes about 10-15 minutes.</p>
        <button onClick={resetProgress} className="px-4 py-2 rounded-lg border border-rose-300 text-rose-600 bg-rose-50 hover:bg-rose-100 text-sm font-medium transition-colors">Reset Progress</button>
      </section>
      
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-slate-800 px-2">Your Journey</h3>
        {LESSONS.map((lesson, index) => {
            const isCompleted = progress.completedLessons.has(lesson.id);
            // Day 1 is always unlocked. Subsequent days unlock after the previous is complete.
            const isLocked = index > 0 && !progress.completedLessons.has(LESSONS[index - 1].id);
            return (
                 <LessonCard 
                    key={lesson.id}
                    lesson={lesson}
                    isCompleted={isCompleted}
                    isLocked={isLocked}
                    onClick={() => startLesson(lesson.id)}
                />
            )
        })}
      </section>
    </main>
  );

  const renderLesson = (lesson: Lesson) => (
    <article className="space-y-8">
        <button onClick={goHome} className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">
            <Icon name="back" className="w-5 h-5" />
            Back to Lessons
        </button>

        <section className="bg-white rounded-xl p-6 shadow-md border border-slate-200">
            <div className="flex items-center gap-4 mb-2">
                <div className="text-4xl">{lesson.badge.emoji}</div>
                <div>
                    <p className="text-indigo-600 font-semibold">Day {lesson.id}</p>
                    <h2 className="text-2xl font-bold text-slate-900">{lesson.title}</h2>
                </div>
            </div>
            <p className="text-slate-600 mt-2">{lesson.intro}</p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
            {/* Challenge & Sandbox Column */}
            <div className="space-y-6">
                <div className="border rounded-xl p-5 bg-white shadow-sm">
                    <h3 className="font-bold text-lg text-slate-800">Challenge</h3>
                    <p className="text-sm text-slate-600 mt-1 mb-3">{lesson.challenge}</p>
                    <textarea value={challengeText} onChange={e => setChallengeText(e.target.value)} className="w-full h-32 p-3 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition" placeholder="Write your improved prompt here..."></textarea>
                    <div className="mt-3 flex gap-2">
                        <button onClick={() => setSandboxPrompt(challengeText)} className="px-4 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-sm font-medium transition-colors">Load in Sandbox</button>
                    </div>
                </div>

                <div className="border rounded-xl p-5 bg-white shadow-sm">
                    <h3 className="font-bold text-lg text-slate-800">AI Sandbox</h3>
                    <p className="text-sm text-gray-500 mb-3">Test your prompts and see the AI's response live.</p>
                    <textarea value={sandboxPrompt} onChange={(e) => setSandboxPrompt(e.target.value)} className="w-full p-3 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition mb-2" placeholder="Type a prompt to test..." />
                    <div className="flex gap-2">
                        <button onClick={() => runSandbox(sandboxPrompt)} disabled={isLoading} className="px-4 py-2 w-24 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors flex items-center justify-center">
                            {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Run'}
                        </button>
                        <button onClick={() => { setSandboxResponse(''); setSandboxPrompt(''); setSandboxError(null); }} className="px-4 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-sm font-medium transition-colors">Clear</button>
                    </div>

                    {sandboxError && (
                        <div role="alert" className="mt-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3 rounded-lg">
                            {sandboxError}
                        </div>
                    )}

                    <div className="mt-4 bg-slate-50 p-3 border rounded-lg h-48 overflow-auto">
                        <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans">{sandboxResponse || 'AI response will appear here.'}</pre>
                        {isLoading && <div className="text-sm text-slate-500">Generating...</div>}
                    </div>
                </div>
            </div>

            {/* Reflection & Quiz Column */}
            <div className="space-y-6">
                <div className="border rounded-xl p-5 bg-white shadow-sm">
                    <h3 className="font-bold text-lg text-slate-800">Quiz</h3>
                     {lesson.quiz.map((q, i) => (
                        <div key={i} className="mb-4">
                            <p className="font-medium text-slate-700 mb-2">{i+1}. {q.q}</p>
                            <div className="flex flex-col gap-2">
                                {q.opts.map((opt, oi) => {
                                    const answer = answers[lesson.id]?.[i];
                                    const isSelected = answer?.choiceIndex === oi;
                                    let buttonClass = 'text-left px-4 py-3 rounded-lg border transition-colors ';
                                    if(isSelected) {
                                        buttonClass += answer.correct ? 'bg-emerald-100 border-emerald-300 text-emerald-800 font-semibold' : 'bg-rose-100 border-rose-300 text-rose-800 font-semibold';
                                    } else {
                                        buttonClass += 'bg-white hover:bg-slate-100 border-slate-300';
                                    }

                                    return (
                                        <button key={oi} onClick={() => submitQuiz(lesson.id, i, oi)} disabled={!!answer} className={buttonClass}>
                                            <div className="flex justify-between items-center">
                                                <span>{opt}</span>
                                                {isSelected && (answer.correct ? <Icon name="check" className="w-5 h-5 text-emerald-600"/> : <Icon name="x" className="w-5 h-5 text-rose-600"/>)}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border rounded-xl p-5 bg-white shadow-sm">
                    <h3 className="font-bold text-lg text-slate-800">Reflection & Completion</h3>
                    <p className="text-sm text-slate-600 mt-1 mb-3">What did you learn or find surprising? Reflecting helps solidify your knowledge.</p>
                    <textarea value={reflectionText} onChange={e => setReflectionText(e.target.value)} className="w-full h-28 p-3 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition" placeholder="I noticed that changing one word can..."></textarea>
                    <div className="mt-3">
                        <button onClick={() => submitReflection(lesson.id)} className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors">Complete Day & Claim 25 XP</button>
                    </div>
                </div>
            </div>
        </div>
        
    </article>
  );


  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <ProgressHeader progress={progress} />
        {currentDay === 0 || !currentLesson ? renderHome() : renderLesson(currentLesson)}
        <footer className="mt-12 text-center text-sm text-slate-500">
          Powered by Gemini API. Designed for learning and iteration.
        </footer>
      </div>
    </div>
  );
}
