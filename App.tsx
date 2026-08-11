
import React, { useState, useCallback, useMemo } from 'react';
import { LESSONS } from './constants';
import type { Lesson, Progress, QuizAnswers } from './types';
import { generateText } from './services/geminiService';
import { Icon } from './components/Icons';
import { Button, Card, CardDescription, CardTitle, Spinner, Stat, Textarea } from './components/ui';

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
      <Stat icon="xp" iconClassName="text-amber-500" label="XP" value={progress.xp} />
      <Stat icon="streak" iconClassName="text-rose-500" label="Streak" value={progress.streak} />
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
    setReflectionText('');
    setChallengeText('');
    setCurrentDay(day);
  }, []);

  const goHome = useCallback(() => setCurrentDay(0), []);

  const runSandbox = async (promptToRun: string) => {
    if (!promptToRun) return;
    setIsLoading(true);
    setSandboxResponse('');
    const result = await generateText(promptToRun);
    setSandboxResponse(result);
    setIsLoading(false);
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
    if (!lesson) return;
    
    const isCorrect = lesson.quiz[questionIndex].a === choiceIndex;
    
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
      <Card variant="section" as="section">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to Your 7-Day Challenge!</h2>
        <p className="text-slate-600 mb-4">Complete one lesson each day to build a powerful new skill in AI communication. Each lesson takes about 10-15 minutes.</p>
        <Button variant="danger" onClick={resetProgress}>Reset Progress</Button>
      </Card>
      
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

        <Card variant="section" as="section">
            <div className="flex items-center gap-4 mb-2">
                <div className="text-4xl">{lesson.badge.emoji}</div>
                <div>
                    <p className="text-indigo-600 font-semibold">Day {lesson.id}</p>
                    <h2 className="text-2xl font-bold text-slate-900">{lesson.title}</h2>
                </div>
            </div>
            <p className="text-slate-600 mt-2">{lesson.intro}</p>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
            {/* Challenge & Sandbox Column */}
            <div className="space-y-6">
                <Card>
                    <CardTitle>Challenge</CardTitle>
                    <CardDescription>{lesson.challenge}</CardDescription>
                    <Textarea value={challengeText} onChange={e => setChallengeText(e.target.value)} className="h-32" placeholder="Write your improved prompt here..." />
                    <div className="mt-3 flex gap-2">
                        <Button onClick={() => setSandboxPrompt(challengeText)}>Load in Sandbox</Button>
                    </div>
                </Card>

                <Card>
                    <CardTitle>AI Sandbox</CardTitle>
                    <p className="text-sm text-gray-500 mb-3">Test your prompts and see the AI's response live.</p>
                    <Textarea value={sandboxPrompt} onChange={(e) => setSandboxPrompt(e.target.value)} className="mb-2" placeholder="Type a prompt to test..." />
                    <div className="flex gap-2">
                        <Button variant="primary" onClick={() => runSandbox(sandboxPrompt)} disabled={isLoading} className="w-24">
                            {isLoading ? <Spinner /> : 'Run'}
                        </Button>
                        <Button onClick={() => { setSandboxResponse(''); setSandboxPrompt(''); }}>Clear</Button>
                    </div>

                    <div className="mt-4 bg-slate-50 p-3 border rounded-lg h-48 overflow-auto">
                        <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans">{sandboxResponse || 'AI response will appear here.'}</pre>
                        {isLoading && <div className="text-sm text-slate-500">Generating...</div>}
                    </div>
                </Card>
            </div>

            {/* Reflection & Quiz Column */}
            <div className="space-y-6">
                <Card>
                    <CardTitle>Quiz</CardTitle>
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
                </Card>

                <Card>
                    <CardTitle>Reflection &amp; Completion</CardTitle>
                    <CardDescription>What did you learn or find surprising? Reflecting helps solidify your knowledge.</CardDescription>
                    <Textarea value={reflectionText} onChange={e => setReflectionText(e.target.value)} className="h-28" placeholder="I noticed that changing one word can..." />
                    <div className="mt-3">
                        <Button variant="success" onClick={() => submitReflection(lesson.id)}>Complete Day &amp; Claim 25 XP</Button>
                    </div>
                </Card>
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
