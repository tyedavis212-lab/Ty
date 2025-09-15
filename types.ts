
export interface QuizQuestion {
  q: string;
  opts: string[];
  a: number;
}

export interface Lesson {
  id: number;
  title: string;
  intro: string;
  challenge: string;
  badge: {
    emoji: string;
    name: string;
  };
  quiz: QuizQuestion[];
}

export interface Progress {
  xp: number;
  streak: number;
  completedLessons: Set<number>;
}

export interface QuizAnswers {
  [lessonId: number]: {
    [questionIndex: number]: {
      choiceIndex: number;
      correct: boolean;
    };
  };
}
