// src/pages/Quiz.js
import React, { useEffect } from 'react';
import { useQuizContext } from '../context/QuizContext';
import { useTimer } from '../hooks/useTimer';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import QuestionCard from '../components/QuestionCard';
import ProgressBar from '../components/ProgressBar';
import { CONSTANTS } from '../utils/constants';
import './Quiz.css';

const Quiz = ({ onComplete }) => {
    const {
        questions,
        currentQuestionIndex,
        answers,
        topic,
        difficulty,
        allAnswered,
        answeredCount,
        totalQuestions,
        answerQuestion,
        nextQuestion,
        prevQuestion,
        submitQuiz,
        isComplete,
    } = useQuizContext();

    const currentQuestion = questions[currentQuestionIndex];
    const currentAnswer = answers[currentQuestionIndex] || null;
    const isAnswered = currentAnswer !== null;

    // Timer
    const {
        timeLeft,
        formattedTime,
        getTimeColor,
        getProgress,
        start,
        reset,
        stop,
    } = useTimer(CONSTANTS.QUIZ.TIME_PER_QUESTION, () => {
        // Auto-advance on timeout
        if (currentQuestionIndex < totalQuestions - 1) {
            nextQuestion();
        } else {
            handleSubmit();
        }
    });

    // Start timer when question loads
    useEffect(() => {
        if (!isComplete && !isAnswered) {
            reset(CONSTANTS.QUIZ.TIME_PER_QUESTION);
            start();
        }
        return () => stop();
    }, [currentQuestionIndex, isAnswered, isComplete]);

    // Stop timer when answered
    useEffect(() => {
        if (isAnswered) {
            stop();
        }
    }, [isAnswered, stop]);

    // Keyboard navigation
    const handleSelectOption = (index) => {
        if (!isAnswered) {
            const option = currentQuestion.options[index];
            answerQuestion(currentQuestionIndex, option);
        }
    };

    const { shortcuts } = useKeyboardNavigation({
        onNext: nextQuestion,
        onPrev: prevQuestion,
        onSelectOption: handleSelectOption,
        onSubmit: handleSubmit,
        totalQuestions,
        currentQuestion: currentQuestionIndex,
        isComplete,
    });

    const handleSubmit = () => {
        if (allAnswered) {
            submitQuiz();
            onComplete();
        }
    };

    if (!currentQuestion) {
        return <div className="quiz-error">No questions available</div>;
    }

    return (
        <div className="quiz-page">
            <div className="quiz-container">
                {/* Quiz Header */}
                <div className="quiz-header">
                    <div className="quiz-info">
                        <div className="quiz-meta">
                            <span className="quiz-topic">{topic}</span>
                            <span className="quiz-difficulty">{difficulty}</span>
                        </div>
                        <div className="quiz-stats">
                            <span className="stat-item">
                                📝 {answeredCount}/{totalQuestions}
                            </span>
                            <span className="stat-item timer" style={{ color: getTimeColor() }}>
                                ⏱️ {formattedTime}
                            </span>
                        </div>
                    </div>
                    
                    <ProgressBar 
                        current={currentQuestionIndex + 1} 
                        total={totalQuestions}
                    />
                </div>

                {/* Question */}
                <QuestionCard
                    question={currentQuestion}
                    options={currentQuestion.options}
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={totalQuestions}
                    onAnswerSelect={(option) => {
                        answerQuestion(currentQuestionIndex, option);
                        stop();
                    }}
                    selectedAnswer={currentAnswer}
                    showFeedback={isAnswered}
                    isCorrect={isAnswered && currentAnswer === currentQuestion.answer}
                />

                {/* Navigation */}
                <div className="quiz-navigation">
                    <button
                        onClick={prevQuestion}
                        disabled={currentQuestionIndex === 0 || isComplete}
                        className="nav-btn prev-btn"
                    >
                        ← Previous
                    </button>
                    
                    <div className="nav-center">
                        <span className="question-counter">
                            {currentQuestionIndex + 1} of {totalQuestions}
                        </span>
                        {!isAnswered && !isComplete && (
                            <span className="timer-indicator">
                                ⏱️ {formattedTime}
                            </span>
                        )}
                    </div>

                    <button
                        onClick={currentQuestionIndex === totalQuestions - 1 ? handleSubmit : nextQuestion}
                        disabled={!isAnswered || isComplete}
                        className={`nav-btn next-btn ${!isAnswered ? 'disabled' : ''}`}
                    >
                        {currentQuestionIndex === totalQuestions - 1 ? '📤 Submit' : 'Next →'}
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
                            onClick={() => {
                                if (answers[index] !== null && !isComplete) {
                                    // Jump to answered question
                                    // Implementation depends on context
                                }
                            }}
                        />
                    ))}
                </div>

                {/* Keyboard Shortcuts */}
                <div className="keyboard-shortcuts">
                    <span className="shortcuts-label">⌨️ Keyboard:</span>
                    {shortcuts.map((shortcut, idx) => (
                        <span key={idx} className="shortcut-item">
                            <kbd>{shortcut.key}</kbd> {shortcut.action}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Quiz;