import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { LESSONS } from '../constants';

const { generateText } = vi.hoisted(() => ({ generateText: vi.fn() }));

vi.mock('../services/geminiService', () => ({ generateText }));

const readStat = (label: string) => {
  const value = screen.getByText(label).nextElementSibling;
  if (!value) throw new Error(`No value rendered for stat "${label}"`);
  return value.textContent;
};

const openDay = async (user: ReturnType<typeof userEvent.setup>, day: number) => {
  await user.click(screen.getByRole('button', { name: new RegExp(`Day ${day}`) }));
};

const completeDay = async (user: ReturnType<typeof userEvent.setup>, day: number) => {
  await openDay(user, day);
  await user.type(screen.getByPlaceholderText(/I noticed that changing one word/), 'A reflection');
  await user.click(screen.getByRole('button', { name: /Complete Day & Claim 25 XP/ }));
};

describe('App', () => {
  beforeEach(() => {
    generateText.mockReset();
    generateText.mockResolvedValue('AI answer');
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('home screen', () => {
    it('starts with zero XP and streak', () => {
      render(<App />);

      expect(readStat('XP')).toBe('0');
      expect(readStat('Streak')).toBe('0');
    });

    it('lists every lesson', () => {
      render(<App />);

      for (const lesson of LESSONS) {
        expect(screen.getByRole('heading', { name: lesson.title })).toBeInTheDocument();
      }
    });

    it('unlocks only day 1 and locks later days', () => {
      render(<App />);

      expect(screen.getByRole('button', { name: /Day 1/ })).toBeEnabled();
      for (const lesson of LESSONS.slice(1)) {
        expect(screen.getByRole('button', { name: new RegExp(`Day ${lesson.id}`) })).toBeDisabled();
      }
    });
  });

  describe('navigation', () => {
    it('opens a lesson and returns home', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      expect(screen.getByRole('heading', { name: 'Challenge' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /Back to Lessons/ }));
      expect(screen.getByRole('heading', { name: /7-Day Challenge/ })).toBeInTheDocument();
    });

    it('clears sandbox and reflection drafts when a lesson is reopened', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.type(screen.getByPlaceholderText(/Type a prompt to test/), 'draft prompt');
      await user.click(screen.getByRole('button', { name: /Back to Lessons/ }));
      await openDay(user, 1);

      expect(screen.getByPlaceholderText(/Type a prompt to test/)).toHaveValue('');
    });
  });

  describe('quiz', () => {
    it('awards 15 XP and marks the answer correct for a right choice', async () => {
      const user = userEvent.setup();
      render(<App />);
      const [question] = LESSONS[0].quiz;

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: question.opts[question.a] }));

      expect(readStat('XP')).toBe('15');
      expect(screen.getByRole('button', { name: question.opts[question.a] })).toHaveClass(
        'bg-emerald-100',
      );
    });

    it('awards 5 XP for a wrong choice', async () => {
      const user = userEvent.setup();
      render(<App />);
      const [question] = LESSONS[0].quiz;
      const wrongIndex = question.opts.findIndex((_, i) => i !== question.a);

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: question.opts[wrongIndex] }));

      expect(readStat('XP')).toBe('5');
      expect(screen.getByRole('button', { name: question.opts[wrongIndex] })).toHaveClass(
        'bg-rose-100',
      );
    });

    it('disables the options of a question once it has been answered', async () => {
      const user = userEvent.setup();
      render(<App />);
      const [question] = LESSONS[0].quiz;

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: question.opts[0] }));

      for (const opt of question.opts) {
        expect(screen.getByRole('button', { name: opt })).toBeDisabled();
      }
      expect(readStat('XP')).toBe(question.a === 0 ? '15' : '5');
    });

    it('scores each question of a lesson independently', async () => {
      const user = userEvent.setup();
      render(<App />);
      const lesson = LESSONS[0];

      await openDay(user, 1);
      for (const question of lesson.quiz) {
        await user.click(screen.getByRole('button', { name: question.opts[question.a] }));
      }

      expect(readStat('XP')).toBe(String(15 * lesson.quiz.length));
    });
  });

  describe('reflection', () => {
    it('rejects an empty reflection without awarding XP', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: /Complete Day & Claim 25 XP/ }));

      expect(window.alert).toHaveBeenCalledWith('Please write a reflection first!');
      expect(screen.getByRole('heading', { name: 'Challenge' })).toBeInTheDocument();
      expect(readStat('XP')).toBe('0');
    });

    it('rejects a whitespace-only reflection', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.type(screen.getByPlaceholderText(/I noticed that changing one word/), '   ');
      await user.click(screen.getByRole('button', { name: /Complete Day & Claim 25 XP/ }));

      expect(window.alert).toHaveBeenCalledWith('Please write a reflection first!');
      expect(readStat('XP')).toBe('0');
    });

    it('awards 25 XP, increments the streak and returns home', async () => {
      const user = userEvent.setup();
      render(<App />);

      await completeDay(user, 1);

      expect(readStat('XP')).toBe('25');
      expect(readStat('Streak')).toBe('1');
      expect(screen.getByRole('heading', { name: /7-Day Challenge/ })).toBeInTheDocument();
    });

    it('unlocks the next day after completing a lesson', async () => {
      const user = userEvent.setup();
      render(<App />);

      await completeDay(user, 1);

      expect(screen.getByRole('button', { name: /Day 2/ })).toBeEnabled();
      expect(screen.getByRole('button', { name: /Day 3/ })).toBeDisabled();
    });

    it('accumulates XP and streak across two days', async () => {
      const user = userEvent.setup();
      render(<App />);

      await completeDay(user, 1);
      await completeDay(user, 2);

      expect(readStat('XP')).toBe('50');
      expect(readStat('Streak')).toBe('2');
    });
  });

  describe('reset progress', () => {
    it('clears XP, streak and unlocked days when confirmed', async () => {
      const user = userEvent.setup();
      render(<App />);

      await completeDay(user, 1);
      await user.click(screen.getByRole('button', { name: 'Reset Progress' }));

      expect(readStat('XP')).toBe('0');
      expect(readStat('Streak')).toBe('0');
      expect(screen.getByRole('button', { name: /Day 2/ })).toBeDisabled();
    });

    it('keeps progress when the confirmation is dismissed', async () => {
      const user = userEvent.setup();
      vi.mocked(window.confirm).mockReturnValue(false);
      render(<App />);

      await completeDay(user, 1);
      await user.click(screen.getByRole('button', { name: 'Reset Progress' }));

      expect(readStat('XP')).toBe('25');
      expect(screen.getByRole('button', { name: /Day 2/ })).toBeEnabled();
    });

    it('clears recorded quiz answers so questions can be answered again', async () => {
      const user = userEvent.setup();
      render(<App />);
      const [question] = LESSONS[0].quiz;

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: question.opts[question.a] }));
      await user.click(screen.getByRole('button', { name: /Back to Lessons/ }));
      await user.click(screen.getByRole('button', { name: 'Reset Progress' }));
      await openDay(user, 1);

      expect(screen.getByRole('button', { name: question.opts[question.a] })).toBeEnabled();
    });
  });

  describe('sandbox', () => {
    it('renders the AI response for a prompt', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.type(screen.getByPlaceholderText(/Type a prompt to test/), 'hi');
      await user.click(screen.getByRole('button', { name: 'Run' }));

      expect(generateText).toHaveBeenCalledWith('hi');
      expect(await screen.findByText('AI answer')).toBeInTheDocument();
    });

    it('does not call the API for an empty prompt', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.click(screen.getByRole('button', { name: 'Run' }));

      expect(generateText).not.toHaveBeenCalled();
      expect(screen.getByText('AI response will appear here.')).toBeInTheDocument();
    });

    it('shows a loading state while the request is in flight', async () => {
      const user = userEvent.setup();
      let resolve: (value: string) => void = () => {};
      generateText.mockReturnValue(new Promise<string>((r) => { resolve = r; }));
      const { container } = render(<App />);

      await openDay(user, 1);
      await user.type(screen.getByPlaceholderText(/Type a prompt to test/), 'hi');
      await user.click(screen.getByRole('button', { name: 'Run' }));

      expect(await screen.findByText('Generating...')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Run' })).not.toBeInTheDocument();
      expect(container.querySelector('.animate-spin')).not.toBeNull();

      resolve('done');
      expect(await screen.findByText('done')).toBeInTheDocument();
      await waitFor(() => expect(screen.queryByText('Generating...')).not.toBeInTheDocument());
    });

    it('loads the challenge draft into the sandbox prompt', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.type(
        screen.getByPlaceholderText(/Write your improved prompt here/),
        'my improved prompt',
      );
      await user.click(screen.getByRole('button', { name: 'Load in Sandbox' }));

      expect(screen.getByPlaceholderText(/Type a prompt to test/)).toHaveValue('my improved prompt');
    });

    it('clears the prompt and the response', async () => {
      const user = userEvent.setup();
      render(<App />);

      await openDay(user, 1);
      await user.type(screen.getByPlaceholderText(/Type a prompt to test/), 'hi');
      await user.click(screen.getByRole('button', { name: 'Run' }));
      await screen.findByText('AI answer');

      await user.click(screen.getByRole('button', { name: 'Clear' }));

      expect(screen.getByPlaceholderText(/Type a prompt to test/)).toHaveValue('');
      expect(screen.getByText('AI response will appear here.')).toBeInTheDocument();
    });
  });

  describe('lesson content', () => {
    it('renders the intro, challenge and quiz of the open lesson', async () => {
      const user = userEvent.setup();
      render(<App />);
      const lesson = LESSONS[0];

      await openDay(user, 1);

      expect(screen.getByText(lesson.intro)).toBeInTheDocument();
      expect(screen.getByText(lesson.challenge)).toBeInTheDocument();
      const quiz = screen.getByRole('heading', { name: 'Quiz' }).parentElement!;
      for (const question of lesson.quiz) {
        expect(quiz.textContent).toContain(question.q);
        for (const opt of question.opts) {
          expect(within(quiz).getByRole('button', { name: opt })).toBeInTheDocument();
        }
      }
    });
  });
});
