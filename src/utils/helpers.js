// src/utils/helpers.js
import { CONSTANTS } from './constants';

/**
 * Shuffle an array using Fisher-Yates algorithm
 */
export const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

/**
 * Calculate quiz score
 */
export const calculateScore = (questions, answers) => {
    let correct = 0;
    let wrong = 0;
    const details = [];

    questions.forEach((q, index) => {
        const userAnswer = answers[index] || 'Not Answered';
        const isCorrect = userAnswer === q.answer;
        if (isCorrect) correct++;
        else wrong++;

        details.push({
            question: q.question,
            userAnswer,
            correctAnswer: q.answer,
            isCorrect,
            options: q.options,
            explanation: q.explanation,
        });
    });

    const total = questions.length;
    const percentage = (correct / total) * 100;

    return {
        correct,
        wrong,
        total,
        percentage: Math.round(percentage),
        details,
        passed: percentage >= CONSTANTS.QUIZ.PASSING_PERCENTAGE,
    };
};

/**
 * Get performance message based on percentage
 */
export const getPerformanceMessage = (percentage) => {
    if (percentage >= 90) return CONSTANTS.MESSAGES.EXCELLENT;
    if (percentage >= 70) return CONSTANTS.MESSAGES.GREAT;
    if (percentage >= 50) return CONSTANTS.MESSAGES.GOOD;
    if (percentage >= 30) return CONSTANTS.MESSAGES.FAIR;
    if (percentage >= 10) return CONSTANTS.MESSAGES.POOR;
    return CONSTANTS.MESSAGES.FAIL;
};

/**
 * Format time for display
 */
export const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Get color based on score
 */
export const getScoreColor = (percentage) => {
    if (percentage >= 70) return '#48bb78';
    if (percentage >= 50) return '#ed8936';
    if (percentage >= 30) return '#ecc94b';
    return '#fc8181';
};

/**
 * Get gradient based on score
 */
export const getScoreGradient = (percentage) => {
    if (percentage >= 70) return 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
    if (percentage >= 50) return 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)';
    if (percentage >= 30) return 'linear-gradient(135deg, #ecc94b 0%, #d69e2e 100%)';
    return 'linear-gradient(135deg, #fc8181 0%, #f56565 100%)';
};

/**
 * Get grade based on percentage
 */
export const getGrade = (percentage) => {
    if (percentage >= 90) return { letter: 'A+', label: 'Excellent' };
    if (percentage >= 80) return { letter: 'A', label: 'Great' };
    if (percentage >= 70) return { letter: 'B+', label: 'Good' };
    if (percentage >= 60) return { letter: 'B', label: 'Above Average' };
    if (percentage >= 50) return { letter: 'C+', label: 'Average' };
    if (percentage >= 40) return { letter: 'C', label: 'Below Average' };
    if (percentage >= 30) return { letter: 'D', label: 'Needs Improvement' };
    return { letter: 'F', label: 'Failed' };
};

/**
 * Get emoji for score
 */
export const getScoreEmoji = (percentage) => {
    if (percentage >= 90) return '🌟';
    if (percentage >= 70) return '🎉';
    if (percentage >= 50) return '👍';
    if (percentage >= 30) return '📘';
    return '🔄';
};

/**
 * Debounce function
 */
export const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};

/**
 * Throttle function
 */
export const throttle = (func, limit) => {
    let inThrottle;
    return (...args) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

/**
 * Generate random ID
 */
export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

/**
 * Truncate text
 */
export const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
};

/**
 * Capitalize first letter
 */
export const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Check if object is empty
 */
export const isEmpty = (obj) => {
    return Object.keys(obj).length === 0;
};

/**
 * Group by property
 */
export const groupBy = (array, key) => {
    return array.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) result[group] = [];
        result[group].push(item);
        return result;
    }, {});
};

export default {
    shuffleArray,
    calculateScore,
    getPerformanceMessage,
    formatTime,
    getScoreColor,
    getScoreGradient,
    getGrade,
    getScoreEmoji,
    debounce,
    throttle,
    generateId,
    truncateText,
    capitalize,
    isEmpty,
    groupBy,
};