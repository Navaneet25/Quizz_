// src/utils/constants.js
export const CONSTANTS = {
    // Quiz Configuration
    QUIZ: {
        MIN_QUESTIONS: 5,
        MAX_QUESTIONS: 20,
        DEFAULT_QUESTIONS: 10,
        TIME_PER_QUESTION: 30, // seconds
        PASSING_PERCENTAGE: 50,
        HIGH_SCORE_THRESHOLD: 70,
    },
    
    // Difficulty Levels
    DIFFICULTIES: {
        EASY: 'Easy',
        MEDIUM: 'Medium',
        HARD: 'Hard',
        MIXED: 'Mixed',
    },
    
    // Rate Limiting
    RATE_LIMIT: {
        MAX_REQUESTS: 5,
        TIME_WINDOW: 60000, // 1 minute
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        BEST_SCORE: 'quizBestScore',
        QUIZ_HISTORY: 'quizHistory',
        THEME: 'theme',
        STATS: 'quizStats',
    },
    
    // Performance Messages
    MESSAGES: {
        EXCELLENT: '🌟 Outstanding! You\'re a genius!',
        GREAT: '🎉 Excellent Work! Keep it up!',
        GOOD: '👏 Great Job! Practice makes perfect!',
        FAIR: '💪 Good Effort! Keep learning!',
        POOR: '📚 Keep practicing! You\'ll get there!',
        FAIL: '🔄 Don\'t give up! Try again!',
    },
    
    // API Configuration
    API: {
        MODEL: 'gpt-3.5-turbo',
        MAX_TOKENS: 2000,
        TEMPERATURE: 0.7,
    },
    
    // UI Configuration
    UI: {
        ANIMATION_DURATION: 300,
        TOAST_DURATION: 3000,
        CONFETTI_DURATION: 4000,
    }
};

// Helper to get difficulty options
export const getDifficultyOptions = () => [
    { value: 'Easy', label: 'Easy' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Hard', label: 'Hard' },
    { value: 'Mixed', label: 'Mixed' },
];

// Helper to get question count options
export const getQuestionCountOptions = () => [
    { value: 5, label: '5 Questions' },
    { value: 7, label: '7 Questions' },
    { value: 10, label: '10 Questions' },
    { value: 15, label: '15 Questions' },
    { value: 20, label: '20 Questions' },
];

export default CONSTANTS;