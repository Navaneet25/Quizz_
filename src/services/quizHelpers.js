// Utility functions for quiz management

export const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

export const calculateScore = (questions, answers) => {
    let correct = 0;
    let wrong = 0;
    
    questions.forEach((q, index) => {
        if (answers[index] === q.answer) {
            correct++;
        } else {
            wrong++;
        }
    });
    
    const total = questions.length;
    const percentage = (correct / total) * 100;
    
    return { correct, wrong, total, percentage };
};

export const getMotivationalMessage = (percentage) => {
    if (percentage >= 90) {
        return { message: '🌟 Outstanding! You\'re a genius!', emoji: '🌟' };
    } else if (percentage >= 70) {
        return { message: '👏 Great Job! Keep learning!', emoji: '👏' };
    } else if (percentage >= 50) {
        return { message: '💪 Good Effort! Practice makes perfect!', emoji: '💪' };
    } else {
        return { message: '📚 Keep studying! You\'ll get better!', emoji: '📚' };
    }
};

export const validateQuestions = (questions) => {
    if (!questions || !Array.isArray(questions)) {
        return { valid: false, error: 'Invalid questions format' };
    }
    
    if (questions.length === 0) {
        return { valid: false, error: 'No questions generated' };
    }
    
    for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.question || !q.options || !q.answer) {
            return { valid: false, error: `Question ${i + 1} is missing required fields` };
        }
        if (!Array.isArray(q.options) || q.options.length !== 4) {
            return { valid: false, error: `Question ${i + 1} must have exactly 4 options` };
        }
        if (!q.options.includes(q.answer)) {
            return { valid: false, error: `Question ${i + 1} answer is not in options` };
        }
    }
    
    return { valid: true };
};