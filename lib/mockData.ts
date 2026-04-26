// Mock data for the home dashboard — will be replaced by backend API

export interface DayEntry {
    date: string;         // "2026-03-01"
    rating: -2 | -1 | 0 | 1 | 2;
    hasEntry: boolean;
    transcriptId?: string;
}

// Generate mock entries for current month with some gaps
export function getMockEntries(year: number, month: number): DayEntry[] {
    const entries: DayEntry[] = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayDate = today.getDate();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

    const ratings: (DayEntry['rating'])[] = [-2, -1, 0, 1, 2];

    for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        // Don't generate entries for future days
        if (isCurrentMonth && day > todayDate) {
            entries.push({ date, rating: 0, hasEntry: false });
            continue;
        }

        // Simulate ~70% of days having entries
        const hasEntry = seededRandom(year * 10000 + month * 100 + day) > 0.3;
        const rating = hasEntry
            ? ratings[Math.floor(seededRandom(year * 10000 + month * 100 + day + 1) * 5)]
            : 0;

        entries.push({
            date,
            rating: rating,
            hasEntry,
            transcriptId: hasEntry ? `transcript-${date}` : undefined,
        });
    }

    return entries;
}

// Simple seeded random for consistent mock data
function seededRandom(seed: number): number {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
}
