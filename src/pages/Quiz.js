// src/pages/Quiz.js
import React, { useState, useEffect, useCallback } from 'react';
import './Quiz.css';

const Quiz = ({ questions, onComplete, topic }) => {
    // ALL HOOKS MUST BE CALLED BEFORE ANY RETURN STATEMENT
    
    // State Management
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [showFeedback, setShowFeedback] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);
    const [timerActive, setTimerActive] = useState(true);
    const [showWarning, setShowWarning] = useState(false);

    // Get total questions and current question (defined early)
    const totalQuestions = questions?.length || 0;
    const currentQuestion = questions?.[currentQuestionIndex] || null;
    
    // Get current answer and states (defined early)
    const currentAnswer = answers[currentQuestionIndex] || null;
    const isAnswered = currentAnswer !== null;
    
    // ✅ FIX: Get correct answer from the right property
    // Check both possible property names
    const getCorrectAnswer = (question) => {
        if (!question) return null;
        // Try different possible property names
        return question.correctAnswer || question.answer || question.correct_answer || question.correct;
    };
    
    const correctAnswer = getCorrectAnswer(currentQuestion);
    const isCorrect = isAnswered && currentAnswer === correctAnswer;

    // Count answered questions
    const answeredCount = answers.filter(a => a !== null).length;
    const allAnswered = answers.every(answer => answer !== null);

    // Debug: Log questions to verify data
    useEffect(() => {
        console.log('📝 Questions received in Quiz:', questions);
        console.log('📝 Questions count:', questions?.length);
        
        if (questions && questions.length > 0) {
            console.log('📝 First question object:', questions[0]);
            console.log('📝 Available keys:', Object.keys(questions[0]));
            console.log('📝 Question text:', questions[0]?.question);
            console.log('📝 Options:', questions[0]?.options);
            // ✅ Debug: Check all possible answer property names
            console.log('📝 correctAnswer:', questions[0]?.correctAnswer);
            console.log('📝 answer:', questions[0]?.answer);
            console.log('📝 correct_answer:', questions[0]?.correct_answer);
            console.log('📝 correct:', questions[0]?.correct);
            
            // ✅ Find which property has the correct answer
            const answerProps = ['correctAnswer', 'answer', 'correct_answer', 'correct'];
            const foundProp = answerProps.find(prop => questions[0][prop] !== undefined);
            console.log('✅ Found answer property:', foundProp, 'with value:', questions[0][foundProp]);
        }
    }, [questions]);

    // Initialize answers array when questions change
    useEffect(() => {
        if (questions && questions.length > 0) {
            setAnswers(new Array(questions.length).fill(null));
        }
    }, [questions]);

    // Handle answer selection
    const handleAnswerSelect = useCallback((option) => {
        if (isSubmitted || !currentQuestion) return;
        
        const newAnswers = [...answers];
        newAnswers[currentQuestionIndex] = option;
        setAnswers(newAnswers);
        setShowFeedback(true);
        setTimerActive(false);
        setShowWarning(false);
    }, [currentQuestionIndex, answers, isSubmitted, currentQuestion]);

    // Handle Next
    const handleNext = useCallback(() => {
        if (isSubmitted || !currentQuestion) return;

        if (!answers[currentQuestionIndex]) {
            setShowWarning(true);
            return;
        }

        if (currentQuestionIndex === totalQuestions - 1) {
            handleSubmit();
        } else {
            setCurrentQuestionIndex(prev => prev + 1);
            setShowFeedback(false);
            setTimeLeft(30);
            setTimerActive(true);
            setShowWarning(false);
        }
    }, [currentQuestionIndex, answers, totalQuestions, isSubmitted, currentQuestion]);

    // Handle Previous
    const handlePrevious = useCallback(() => {
        if (currentQuestionIndex > 0 && !isSubmitted) {
            setCurrentQuestionIndex(prev => prev - 1);
            const hasAnswer = answers[currentQuestionIndex - 1] !== null;
            setShowFeedback(hasAnswer);
            setTimerActive(false);
            setShowWarning(false);
        }
    }, [currentQuestionIndex, answers, isSubmitted]);

    // Handle Submit
    const handleSubmit = useCallback(() => {
        // Check if all questions are answered
        const allAnsweredCheck = answers.every(answer => answer !== null);
        
        if (!allAnsweredCheck) {
            const unanswered = answers.filter(a => a === null).length;
            setShowWarning(true);
            const warningEl = document.querySelector('.submit-warning');
            if (warningEl) {
                warningEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        setIsSubmitted(true);
        setTimerActive(false);
        setShowWarning(false);
        
        onComplete(answers);
    }, [answers, onComplete]);

    // Timer logic
    useEffect(() => {
        if (timerActive && timeLeft > 0 && !isSubmitted && currentQuestion) {
            const timer = setTimeout(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0 && !answers[currentQuestionIndex] && !isSubmitted && currentQuestion) {
            handleNext();
        }
    }, [timeLeft, timerActive, currentQuestionIndex, isSubmitted, currentQuestion, answers, handleNext]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!currentQuestion || isSubmitted) return;
            
            if (e.key >= '1' && e.key <= '4' && !isAnswered) {
                const index = parseInt(e.key) - 1;
                if (currentQuestion.options && currentQuestion.options[index]) {
                    handleAnswerSelect(currentQuestion.options[index]);
                }
                e.preventDefault();
            }
            
            if (e.key === 'ArrowRight' && isAnswered) {
                handleNext();
                e.preventDefault();
            }
            if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
                handlePrevious();
                e.preventDefault();
            }
            
            if (e.key === ' ' && isAnswered) {
                handleNext();
                e.preventDefault();
            }
            
            if (e.key === 'Enter' && currentQuestionIndex === totalQuestions - 1 && allAnswered) {
                handleSubmit();
                e.preventDefault();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [currentQuestion, currentQuestionIndex, isAnswered, isSubmitted, allAnswered, handleAnswerSelect, handleNext, handlePrevious, handleSubmit, totalQuestions]);

    // Get time color
    const getTimeColor = () => {
        if (timeLeft > 20) return '#10B981';
        if (timeLeft > 10) return '#F59E0B';
        return '#EF4444';
    };

    // Jump to specific question
    const jumpToQuestion = (index) => {
        if (answers[index] !== null && !isSubmitted) {
            setCurrentQuestionIndex(index);
            setShowFeedback(true);
            setTimerActive(false);
        }
    };

    // Early returns AFTER all hooks
    if (!questions || questions.length === 0) {
        return (
            <div className="quiz-loading">
                <div className="loading-spinner"></div>
                <h2>Loading Questions...</h2>
                <p>Please wait while we prepare your quiz</p>
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="quiz-error">
                <h2>⚠️ Question not found</h2>
                <p>Please try generating the quiz again.</p>
            </div>
        );
    }

    // ✅ Main Render
    return (
        <div className="quiz-container">
            <div className="quiz-content">
                {/* Quiz Header */}
                <div className="quiz-header">
                    <div className="quiz-info">
                        <h2 className="quiz-topic">{topic || 'Quiz'}</h2>
                        <div className="quiz-stats">
                            <span className="stat-item">
                                📝 {answeredCount}/{totalQuestions} Answered
                            </span>
                            <span className="stat-item timer" style={{ color: getTimeColor() }}>
                                ⏱️ {String(timeLeft).padStart(2, '0')}s
                            </span>
                            <span className="stat-item">
                                {allAnswered ? '✅ Ready!' : '⏳ In progress'}
                            </span>
                        </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="progress-container">
                        <div className="progress-info">
                            <span>Question {currentQuestionIndex + 1} of {totalQuestions}</span>
                            <span>{Math.round((answeredCount / totalQuestions) * 100)}% Complete</span>
                        </div>
                        <div className="progress-bar">
                            <div 
                                className="progress-fill" 
                                style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                {/* Question Card */}
                <div className="question-card">
                    <div className="question-header">
                        <span className="question-number">
                            Question {currentQuestionIndex + 1} of {totalQuestions}
                        </span>
                        <span className={`difficulty ${currentQuestion.difficulty?.toLowerCase() || 'medium'}`}>
                            {currentQuestion.difficulty || 'Medium'}
                        </span>
                        {!isAnswered && !isSubmitted && (
                            <span className="required-badge">* Required</span>
                        )}
                    </div>
                    
                    <h2 className="question-text">
                        {currentQuestion.question || 'No question text available'}
                    </h2>
                    
                    {/* Options */}
                    <div className="options-container">
                        {currentQuestion.options && currentQuestion.options.map((option, index) => {
                            const isSelected = currentAnswer === option;
                            const isCorrectOption = option === correctAnswer;
                            const isWrongOption = isSelected && !isCorrectOption;
                            
                            let optionClass = 'option';
                            if (showFeedback || isSubmitted) {
                                if (isCorrectOption) optionClass += ' correct';
                                if (isWrongOption) optionClass += ' wrong';
                            }
                            if (isSelected && !showFeedback && !isSubmitted) optionClass += ' selected';
                            if (!isAnswered && !isSubmitted) optionClass += ' clickable';
                            
                            return (
                                <div
                                    key={index}
                                    className={optionClass}
                                    onClick={() => handleAnswerSelect(option)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter') handleAnswerSelect(option);
                                    }}
                                >
                                    <span className="option-label">{String.fromCharCode(65 + index)}.</span>
                                    <span className="option-text">{option}</span>
                                    {showFeedback && isCorrectOption && (
                                        <span className="feedback-icon correct-icon">✓</span>
                                    )}
                                    {showFeedback && isWrongOption && (
                                        <span className="feedback-icon wrong-icon">✗</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    
                    {/* ✅ FIX: Feedback Message - Now shows correct answer properly */}
                    {(showFeedback || isSubmitted) && (
                        <div className={`feedback-message ${isCorrect ? 'correct-feedback' : 'wrong-feedback'}`}>
                            {isCorrect ? (
                                '✅ Correct!'
                            ) : (
                                <>
                                    ❌ Incorrect. The correct answer is: <strong>{correctAnswer || 'Not available'}</strong>
                                </>
                            )}
                            {currentQuestion.explanation && (
                                <div className="explanation-text">
                                    📖 <strong>Explanation:</strong> {currentQuestion.explanation}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Warning Message */}
                {showWarning && !isSubmitted && (
                    <div className="submit-warning animate-shake">
                        <span className="warning-icon">⚠️</span>
                        <span className="warning-text">
                            Please answer this question before proceeding!
                            {!allAnswered && (
                                <span className="warning-detail">
                                    ({totalQuestions - answeredCount} question(s) remaining)
                                </span>
                            )}
                        </span>
                        <button 
                            className="warning-close"
                            onClick={() => setShowWarning(false)}
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="navigation-buttons">
                    <button
                        onClick={handlePrevious}
                        disabled={currentQuestionIndex === 0 || isSubmitted}
                        className="nav-btn prev-btn"
                        aria-label="Previous question"
                    >
                        ← Previous
                    </button>
                    
                    <div className="nav-center">
                        <span className="question-counter">
                            {currentQuestionIndex + 1} / {totalQuestions}
                        </span>
                        {!isAnswered && !isSubmitted && (
                            <span className="required-indicator">* Required</span>
                        )}
                        {isAnswered && !isSubmitted && (
                            <span className="answered-indicator">✅ Answered</span>
                        )}
                        {allAnswered && !isSubmitted && (
                            <span className="ready-indicator">🎯 Ready to Submit</span>
                        )}
                    </div>

                    <button
                        onClick={handleNext}
                        disabled={!isAnswered || isSubmitted}
                        className={`nav-btn next-btn ${!isAnswered ? 'disabled' : ''}`}
                        aria-label={currentQuestionIndex === totalQuestions - 1 ? 'Submit quiz' : 'Next question'}
                    >
                        {currentQuestionIndex === totalQuestions - 1 ? '📤 Submit Quiz' : 'Next →'}
                    </button>
                </div>

                {/* Progress Dots */}
                <div className="quiz-progress-dots">
                    {questions.map((_, index) => (
                        <div
                            key={index}
                            className={`progress-dot 
                                ${index === currentQuestionIndex ? 'active' : ''} 
                                ${answers[index] !== null ? 'answered' : ''}
                            `}
                            onClick={() => jumpToQuestion(index)}
                            style={{
                                cursor: answers[index] !== null && !isSubmitted ? 'pointer' : 'default'
                            }}
                            title={`Question ${index + 1}${answers[index] !== null ? ' (Answered)' : ' (Unanswered)'}`}
                            aria-label={`Question ${index + 1}${answers[index] !== null ? ' - Answered' : ' - Unanswered'}`}
                        />
                    ))}
                </div>

                {/* Progress Summary */}
                {!allAnswered && !isSubmitted && (
                    <div className="progress-summary">
                        <span className="summary-text">
                            {answeredCount} of {totalQuestions} questions answered
                        </span>
                        <span className="summary-progress">
                            {Math.round((answeredCount / totalQuestions) * 100)}% complete
                        </span>
                    </div>
                )}

                {/* Submit Button */}
                {currentQuestionIndex === totalQuestions - 1 && allAnswered && !isSubmitted && (
                    <div className="submit-section">
                        <button 
                            onClick={handleSubmit} 
                            className="submit-final-btn"
                            aria-label="Submit quiz"
                        >
                            ✅ Submit Quiz
                        </button>
                        <span className="submit-hint">All questions answered! Click to see your results.</span>
                    </div>
                )}

                {/* Keyboard Shortcuts */}
                <div className="keyboard-shortcuts">
                    <span className="shortcuts-label">⌨️ Keyboard:</span>
                    <span className="shortcut-item">
                        <kbd>1</kbd>-<kbd>4</kbd> Select answer
                    </span>
                    <span className="shortcut-item">
                        <kbd>←</kbd>/<kbd>→</kbd> Navigate
                    </span>
                    <span className="shortcut-item">
                        <kbd>Space</kbd> Next
                    </span>
                    <span className="shortcut-item">
                        <kbd>Enter</kbd> Submit
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Quiz;