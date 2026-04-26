import type { TranscriptEntry, TodoItem } from "@/context/OnboardingContext";

export function useProcessing() {
    const fetchResults = async (): Promise<{
        transcript: TranscriptEntry[];
        todoItems: TodoItem[];
    }> => {
        // [PLACEHOLDER] Wire to processing API
        console.log('[PLACEHOLDER] Fetching call results...');
        await new Promise(resolve => setTimeout(resolve, 8000));

        return {
            transcript: [
                {
                    question: "What are you grateful for today?",
                    answer: "I'm grateful for the quiet morning I had before anyone else woke up. Just me and my coffee. It's rare and I notice I'm calmer the rest of the day when I get that.",
                },
                {
                    question: "What did you do today?",
                    answer: "Worked on the pitch deck most of the morning. Had a really good call with a potential partner. Took a walk around 3pm when I felt my energy dipping — that helped.",
                },
                {
                    question: "What are you proud of today?",
                    answer: "I said no to a meeting that didn't need me. Small thing but I've been working on protecting my time.",
                },
                {
                    question: "What do you want to do tomorrow?",
                    answer: "Finish the financial model, send it to James. Go for a run before 8am. Call mom — I keep pushing it and I shouldn't.",
                },
                {
                    question: "How would you rate your day? (-2 to +2)",
                    answer: "+1 — Good day. Not perfect, but I moved things forward and stayed present.",
                },
            ],
            todoItems: [
                { id: "1", text: "Finish the financial model", completed: false },
                { id: "2", text: "Send model to James", completed: false },
                { id: "3", text: "Run before 8am", completed: false },
                { id: "4", text: "Call mom", completed: false },
            ],
        };
    };

    return { fetchResults };
}
