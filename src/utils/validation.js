/**
 * Validate quiz data structure
 */
export const validateQuizData = (questions) => {
    const errors = [];
    
    if (!questions || !Array.isArray(questions)) {
        errors.push('Questions must be an array');
        return { valid: false, errors };
    }
    
    if (questions.length === 0) {
        errors.push('No questions generated');
        return { valid: false, errors };
    }
    
    questions.forEach((q, index) => {
        // Check required fields
        if (!q.question) {
            errors.push(`Question ${index + 1}: Missing question text`);
        }
        if (!q.options || !Array.isArray(q.options)) {
            errors.push(`Question ${index + 1}: Invalid options`);
        } else if (q.options.length !== 4) {
            errors.push(`Question ${index + 1}: Must have exactly 4 options`);
        }
        if (!q.correctAnswer) {
            errors.push(`Question ${index + 1}: Missing correct answer`);
        } else if (q.options && !q.options.includes(q.correctAnswer)) {
            errors.push(`Question ${index + 1}: Correct answer not in options`);
        }
    });
    
    return {
        valid: errors.length === 0,
        errors,
        count: questions.length
    };
};

/**
 * Log validation results for debugging
 */
export const logValidationResults = (questions) => {
    const result = validateQuizData(questions);
    console.log('📊 Validation Results:', {
        valid: result.valid,
        count: result.count,
        errors: result.errors
    });
    return result;
};