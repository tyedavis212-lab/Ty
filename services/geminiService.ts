export const MAX_PROMPT_LENGTH = 4000;

export const generateText = async (prompt: string): Promise<string> => {
    const trimmed = prompt.trim();
    if (!trimmed) {
        return 'Error: Please enter a prompt.';
    }
    if (trimmed.length > MAX_PROMPT_LENGTH) {
        return `Error: Prompts are limited to ${MAX_PROMPT_LENGTH} characters.`;
    }

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: trimmed })
        });

        const data: unknown = await response.json().catch(() => null);
        const payload = (typeof data === 'object' && data !== null ? data : {}) as {
            text?: unknown;
            error?: unknown;
        };

        if (!response.ok) {
            return `Error: ${typeof payload.error === 'string' ? payload.error : 'The AI service returned an error.'}`;
        }
        return typeof payload.text === 'string' ? payload.text : '';
    } catch {
        return 'Error: Could not reach the AI service. Please check your connection and try again.';
    }
};
