
import type { Lesson } from './types';

export const LESSONS: Lesson[] = [
  {
    id: 1,
    title: 'Day 1 — The Art of Clarity',
    intro: 'Learn to write clear and specific prompts. Vague prompts lead to vague answers, while specific prompts unlock powerful, targeted results.',
    challenge: 'Rewrite the vague prompt: "Tell me about cars." Add a target audience (e.g., a 10-year-old), a purpose (e.g., a school project), and a format (e.g., a short paragraph).',
    badge: { emoji: '🎯', name: 'Clarity Commander' },
    quiz: [
      { q: 'What is the most important element of a good prompt?', opts: ['Being polite', 'Length', 'Clarity and specificity', 'Using complex words'], a: 2 },
      { q: 'True or False: Adding a target audience to your prompt helps the AI tailor its response.', opts: ['True', 'False'], a: 0 }
    ]
  },
  {
    id: 2,
    title: 'Day 2 — Persona & Tone',
    intro: 'Discover how to assign a persona to the AI. By telling it *who* to be, you can drastically change the tone, style, and content of its response.',
    challenge: 'Ask the AI to explain photosynthesis. First, with no persona. Then, ask it again but tell it to "Act as a sarcastic pirate captain explaining it to your new cabin boy."',
    badge: { emoji: '🎭', name: 'Persona Pro' },
    quiz: [
      { q: 'What does assigning a "persona" to an AI mean?', opts: ['Giving it a name', 'Telling it who to act like', 'Asking it personal questions', 'Logging into an account'], a: 1 }
    ]
  },
  {
    id: 3,
    title: 'Day 3 — Constraints & Formatting',
    intro: 'Learn to control the AI\'s output format. You can request lists, tables, JSON, or even limit the response to a specific word count.',
    challenge: 'Ask the AI for three startup ideas related to sustainable energy. Instruct it to format the response as a numbered list, with each item containing a one-sentence pitch.',
    badge: { emoji: '📏', name: 'Format Master' },
    quiz: [
      { q: 'Which is an example of a constraint in a prompt?', opts: ['"Explain gravity"', '"Summarize this in 50 words"', '"What is your name?"', '"Tell me a joke"'], a: 1 }
    ]
  },
  {
    id: 4,
    title: 'Day 4 — The Power of Examples',
    intro: 'Guide the AI by providing examples of what you want. This technique, called "few-shot prompting," is one of the most effective ways to get desired results.',
    challenge: 'Ask the AI to classify customer feedback as "Positive" or "Negative". Provide 2-3 examples first, like: \nFeedback: "I love this product!" -> Classification: Positive\nFeedback: "It broke after one day." -> Classification: Negative\nNow, give it a new one to classify: "The user interface is a bit confusing."',
    badge: { emoji: '💡', name: 'Example Expert' },
    quiz: [
        { q: '"Few-shot prompting" refers to:', opts: ['Using very few words', 'Providing examples in the prompt', 'Only asking one question', 'Getting a short answer'], a: 1 }
    ]
  },
  {
    id: 5,
    title: 'Day 5 — Chain-of-Thought',
    intro: 'Encourage the AI to "think step-by-step" to solve complex problems. This helps it break down a problem and show its reasoning, leading to more accurate answers.',
    challenge: 'Present a simple logic puzzle to the AI. For example: "If a shirt costs $20 after a 25% discount, what was the original price? Show your work step-by-step."',
    badge: { emoji: '🧠', name: 'Logic Luminary' },
    quiz: [
      { q: 'Why is asking an AI to "think step-by-step" useful?', opts: ['It makes the AI work slower', 'It only works for math problems', 'It improves accuracy on complex tasks', 'It increases creativity'], a: 2 }
    ]
  },
  {
    id: 6,
    title: 'Day 6 — Creative Ideation',
    intro: 'Use the AI as a creative partner. It can brainstorm ideas, write poetry, create story plots, and much more when given the right creative prompts.',
    challenge: 'Use the AI to brainstorm 5 unique names for a new brand of coffee that is sourced from volcanic soil. Ask it to make them sound adventurous.',
    badge: { emoji: '🎨', name: 'Creative Catalyst' },
    quiz: [
      { q: 'Which prompt is best for creative brainstorming?', opts: ['"What is the capital of France?"', '"Generate 10 taglines for an eco-friendly backpack"', '"Fix the grammar in this sentence"', '"Calculate 5+5"'], a: 1 }
    ]
  },
  {
    id: 7,
    title: 'Day 7 — The Synthesis Challenge',
    intro: 'Combine all the techniques you\'ve learned: clarity, persona, constraints, examples, and step-by-step thinking into a single, powerful "mega-prompt".',
    challenge: 'Create a prompt that asks the AI to act as a travel agent (persona) creating a 3-day itinerary for a trip to Tokyo for a family with two young children (audience). The output should be a markdown table (format) and each day should include one educational activity and one fun activity (constraints).',
    badge: { emoji: '🏆', name: 'Prompt Grandmaster' },
    quiz: [
      { q: 'A "mega-prompt" is effective because it:', opts: ['Is very long', 'Confuses the AI', 'Provides multiple layers of guidance', 'Only uses one technique'], a: 2 }
    ]
  },
];
