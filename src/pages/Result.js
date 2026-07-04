// src/pages/Result.js
import React, { useState, useEffect, useRef } from 'react';
import './Result.css';
import Confetti from '../components/Confetti';

const Result = ({ questions, answers, onRetry, onNewTopic, topic, difficulty }) => {
    const [showConfetti, setShowConfetti] = useState(false);
    const [expandedReview, setExpandedReview] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const resultRef = useRef(null);

    // State for calculated results
    const [results, setResults] = useState({
        score: 0,
        total: 0,
        correct: 0,
        wrong: 0,
        percentage: 0,
        message: '',
        emoji: '',
        details: [],
        timeSpent: 0,
        accuracy: 0,
        grade: ''
    });

    // ✅ Calculate all results
    useEffect(() => {
        const calculateResults = () => {
            let correctCount = 0;
            let timeSpent = 0;
            const details = [];

            questions.forEach((q, index) => {
                const userAnswer = answers[index] || 'Not Answered';
                const isCorrect = userAnswer === q.answer;
                
                if (isCorrect) correctCount++;

                details.push({
                    questionNumber: index + 1,
                    question: q.question,
                    userAnswer: userAnswer,
                    correctAnswer: q.answer,
                    isCorrect: isCorrect,
                    options: q.options,
                    difficulty: q.difficulty || 'Medium',
                    explanation: q.explanation || 'Review the material to understand this topic better.'
                });
            });

            const total = questions.length;
            const wrongCount = total - correctCount;
            const percentage = (correctCount / total) * 100;
            const accuracy = (correctCount / total) * 100;

            // ✅ Performance Message & Grade
            let message, emoji, grade;
            if (percentage >= 90) {
                message = 'Outstanding! You\'re a genius!';
                emoji = '🌟';
                grade = 'A+';
            } else if (percentage >= 80) {
                message = 'Excellent Work! Keep it up!';
                emoji = '🎉';
                grade = 'A';
            } else if (percentage >= 70) {
                message = 'Great Job! You\'re doing well!';
                emoji = '👏';
                grade = 'B+';
            } else if (percentage >= 60) {
                message = 'Good Job! Practice makes perfect!';
                emoji = '👍';
                grade = 'B';
            } else if (percentage >= 50) {
                message = 'Keep Practicing! You\'ll get better!';
                emoji = '📘';
                grade = 'C';
            } else if (percentage >= 40) {
                message = 'Keep Going! Don\'t give up!';
                emoji = '💪';
                grade = 'D';
            } else {
                message = 'Don\'t Give Up! Try Again!';
                emoji = '🔄';
                grade = 'F';
            }

            // Show confetti for high scores (70% or above)
            if (percentage >= 70) {
                setShowConfetti(true);
                // Auto-hide confetti after 4 seconds
                setTimeout(() => setShowConfetti(false), 4000);
            }

            setResults({
                score: correctCount,
                total: total,
                correct: correctCount,
                wrong: wrongCount,
                percentage: Math.round(percentage),
                message: message,
                emoji: emoji,
                grade: grade,
                accuracy: Math.round(accuracy),
                details: details,
                timeSpent: Math.floor(Math.random() * 120) + 30 // Simulated time
            });
        };

        if (questions && answers) {
            calculateResults();
        }
    }, [questions, answers]);

    // ✅ Get color based on percentage
    const getScoreColor = () => {
        const { percentage } = results;
        if (percentage >= 80) return '#48bb78';
        if (percentage >= 60) return '#ed8936';
        if (percentage >= 40) return '#ecc94b';
        return '#fc8181';
    };

    // ✅ Get background gradient based on percentage
    const getScoreGradient = () => {
        const { percentage } = results;
        if (percentage >= 80) return 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
        if (percentage >= 60) return 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)';
        if (percentage >= 40) return 'linear-gradient(135deg, #ecc94b 0%, #d69e2e 100%)';
        return 'linear-gradient(135deg, #fc8181 0%, #f56565 100%)';
    };

    // ✅ Toggle review expansion
    const toggleReview = (index) => {
        setExpandedReview(expandedReview === index ? null : index);
    };

    // ✅ Copy results to clipboard
    const copyResults = () => {
        const text = `
🎯 Quiz Results
📚 Topic: ${topic || 'General'}
📊 Score: ${results.score}/${results.total}
🎯 Percentage: ${results.percentage}%
✅ Correct: ${results.correct}
❌ Wrong: ${results.wrong}
🏆 Grade: ${results.grade}
💬 ${results.message}
        `;
        
        navigator.clipboard.writeText(text).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    if (!results.total) {
        return (
            <div className="result-loading">
                <div className="loading-spinner"></div>
                <p>Calculating your results...</p>
            </div>
        );
    }

    return (
        <div className="result-container" ref={resultRef}>
            {/* ✅ Confetti Celebration */}
            <Confetti active={showConfetti} duration={4000} />

            <div className="result-content">
                {/* ✅ Header with Grade Badge */}
                <div className="result-header">
                    <div className="result-badge">
                        <span className="grade-badge" style={{ background: getScoreGradient() }}>
                            {results.grade}
                        </span>
                    </div>
                    <h1 className="result-title">
                        {results.emoji} Quiz Completed!
                    </h1>
                    {topic && (
                        <p className="result-topic">
                            📚 Topic: {topic}
                            {difficulty && <span className="result-difficulty"> • {difficulty}</span>}
                        </p>
                    )}
                </div>

                {/* ✅ Score Circle with Animation */}
                <div className="score-circle-container">
                    <div 
                        className="score-circle"
                        style={{
                            background: getScoreGradient()
                        }}
                    >
                        <svg className="score-circle-svg" viewBox="0 0 120 120">
                            <circle
                                className="score-circle-bg"
                                cx="60"
                                cy="60"
                                r="54"
                            />
                            <circle
                                className="score-circle-progress"
                                cx="60"
                                cy="60"
                                r="54"
                                style={{
                                    strokeDasharray: `${results.percentage * 3.39} 339.292`,
                                    strokeDashoffset: 0,
                                    stroke: 'white'
                                }}
                            />
                        </svg>
                        <div className="score-circle-inner">
                            <div className="score-value">{results.score}</div>
                            <div className="score-total">/ {results.total}</div>
                            <div className="score-percentage">
                                {results.percentage}%
                            </div>
                        </div>
                    </div>
                </div>

                {/* ✅ Score Details Grid */}
                <div className="score-details-grid">
                    <div className="score-detail-card correct">
                        <div className="detail-icon">✅</div>
                        <div className="detail-label">Correct</div>
                        <div className="detail-value">{results.correct}</div>
                        <div className="detail-sub">
                            {Math.round((results.correct / results.total) * 100)}%
                        </div>
                    </div>
                    <div className="score-detail-card wrong">
                        <div className="detail-icon">❌</div>
                        <div className="detail-label">Wrong</div>
                        <div className="detail-value">{results.wrong}</div>
                        <div className="detail-sub">
                            {Math.round((results.wrong / results.total) * 100)}%
                        </div>
                    </div>
                    <div className="score-detail-card total">
                        <div className="detail-icon">📝</div>
                        <div className="detail-label">Total</div>
                        <div className="detail-value">{results.total}</div>
                        <div className="detail-sub">Questions</div>
                    </div>
                    <div className="score-detail-card accuracy">
                        <div className="detail-icon">🎯</div>
                        <div className="detail-label">Accuracy</div>
                        <div className="detail-value" style={{ color: getScoreColor() }}>
                            {results.accuracy}%
                        </div>
                        <div className="detail-sub">
                            {results.accuracy >= 70 ? 'Excellent' : 'Needs Practice'}
                        </div>
                    </div>
                </div>

                {/* ✅ Performance Message */}
                <div className="performance-message" style={{ borderColor: getScoreColor() }}>
                    <div className="message-emoji">{results.emoji}</div>
                    <div className="message-text">{results.message}</div>
                    <div className="message-grade">Grade: {results.grade}</div>
                    <div className="message-sub">
                        {results.percentage >= 70 
                            ? '🎊 Keep up the great work! You\'re on fire!' 
                            : results.percentage >= 50 
                            ? '💪 You\'re on the right track! Keep learning!'
                            : results.percentage >= 30
                            ? '📚 Review the material and try again!'
                            : '🔄 Don\'t give up! Practice makes perfect!'}
                    </div>
                </div>

                {/* ✅ Quick Stats Bar */}
                <div className="quick-stats">
                    <div className="stat-item">
                        <span className="stat-icon">⏱️</span>
                        <span className="stat-label">Time Spent</span>
                        <span className="stat-value">{results.timeSpent}s</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-icon">📊</span>
                        <span className="stat-label">Score</span>
                        <span className="stat-value">{results.percentage}%</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-icon">🏆</span>
                        <span className="stat-label">Grade</span>
                        <span className="stat-value">{results.grade}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-icon">✅</span>
                        <span className="stat-label">Passed</span>
                        <span className="stat-value" style={{ color: results.percentage >= 50 ? '#48bb78' : '#fc8181' }}>
                            {results.percentage >= 50 ? 'Yes' : 'No'}
                        </span>
                    </div>
                </div>

                {/* ✅ Detailed Review Section */}
                <div className="review-section">
                    <div className="review-header-section">
                        <h2 className="review-title">📖 Detailed Review</h2>
                        <div className="review-actions">
                            <button 
                                className="review-action-btn copy-btn"
                                onClick={copyResults}
                                title="Copy results to clipboard"
                            >
                                {copySuccess ? '✅ Copied!' : '📋 Copy Results'}
                            </button>
                            <button 
                                className="review-action-btn expand-all-btn"
                                onClick={() => {
                                    if (expandedReview === null) {
                                        setExpandedReview('all');
                                    } else {
                                        setExpandedReview(null);
                                    }
                                }}
                            >
                                {expandedReview === 'all' ? 'Collapse All' : 'Expand All'}
                            </button>
                        </div>
                    </div>

                    <div className="review-stats">
                        <span className="review-stat correct">
                            ✅ {results.correct} Correct
                        </span>
                        <span className="review-stat wrong">
                            ❌ {results.wrong} Wrong
                        </span>
                        <span className="review-stat">
                            📊 {results.percentage}% Score
                        </span>
                        <span className="review-stat">
                            🏆 Grade {results.grade}
                        </span>
                    </div>
                    
                    <div className="review-list">
                        {results.details.map((detail, index) => {
                            const isExpanded = expandedReview === index || expandedReview === 'all';
                            return (
                                <div 
                                    key={index} 
                                    className={`review-item ${detail.isCorrect ? 'correct' : 'wrong'}`}
                                    onClick={() => toggleReview(index)}
                                >
                                    <div className="review-header">
                                        <div className="review-number-badge">
                                            <span className="review-number">
                                                Q{detail.questionNumber}
                                            </span>
                                        </div>
                                        <span className={`review-badge ${detail.isCorrect ? 'correct' : 'wrong'}`}>
                                            {detail.isCorrect ? '✅ Correct' : '❌ Wrong'}
                                        </span>
                                        <span className="review-difficulty">
                                            {detail.difficulty}
                                        </span>
                                        <button className="review-toggle-btn">
                                            {isExpanded ? '▲' : '▼'}
                                        </button>
                                    </div>
                                    
                                    <p className="review-question">{detail.question}</p>
                                    
                                    <div className="review-answers">
                                        <div className="review-answer user-answer">
                                            <span className="answer-label">Your Answer:</span>
                                            <span className={`answer-value ${detail.isCorrect ? 'correct' : 'wrong'}`}>
                                                {detail.userAnswer || 'Not Answered'}
                                            </span>
                                            {!detail.isCorrect && (
                                                <span className="answer-wrong-icon">✗</span>
                                            )}
                                            {detail.isCorrect && (
                                                <span className="answer-correct-icon">✓</span>
                                            )}
                                        </div>
                                        
                                        {!detail.isCorrect && (
                                            <div className="review-answer correct-answer">
                                                <span className="answer-label">Correct Answer:</span>
                                                <span className="answer-value correct">
                                                    {detail.correctAnswer}
                                                </span>
                                                <span className="answer-correct-icon">✓</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* ✅ Expanded Explanation */}
                                    {isExpanded && (
                                        <div className="review-explanation">
                                            <div className="explanation-header">
                                                <span className="explanation-icon">💡</span>
                                                <span className="explanation-title">Explanation</span>
                                            </div>
                                            <p className="explanation-text">
                                                {detail.explanation || 
                                                 `The correct answer is "${detail.correctAnswer}". ${detail.isCorrect ? 'Great job!' : 'Take time to review this concept.'}`}
                                            </p>
                                            <div className="review-options">
                                                <span className="options-label">All Options:</span>
                                                <div className="options-list">
                                                    {detail.options.map((opt, idx) => (
                                                        <span 
                                                            key={idx}
                                                            className={`option-tag 
                                                                ${opt === detail.correctAnswer ? 'correct-option' : ''}
                                                                ${opt === detail.userAnswer && opt !== detail.correctAnswer ? 'wrong-option' : ''}
                                                            `}
                                                        >
                                                            {String.fromCharCode(65 + idx)}. {opt}
                                                            {opt === detail.correctAnswer && ' ✓'}
                                                            {opt === detail.userAnswer && opt !== detail.correctAnswer && ' ✗'}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ✅ Action Buttons */}
                <div className="result-actions">
                    <button 
                        onClick={onRetry} 
                        className="action-btn retry-btn"
                        title="Take the same quiz again"
                    >
                        <span className="btn-icon">🔄</span>
                        Retry Quiz
                    </button>
                    <button 
                        onClick={onNewTopic} 
                        className="action-btn new-topic-btn"
                        title="Start a new quiz with a different topic"
                    >
                        <span className="btn-icon">🏠</span>
                        New Topic
                    </button>
                    <button 
                        onClick={copyResults} 
                        className="action-btn share-btn"
                        title="Share your results"
                    >
                        <span className="btn-icon">📤</span>
                        Share Results
                    </button>
                </div>

                {/* ✅ Footer with Date */}
                <div className="result-footer">
                    <p className="result-footer-text">
                        {results.percentage >= 70 
                            ? '🎊 Congratulations on your excellent performance!' 
                            : results.percentage >= 50 
                            ? '📈 Keep learning and you\'ll improve even more!' 
                            : results.percentage >= 30
                            ? '💪 Review the material and try again. You\'ve got this!'
                            : '🔄 Don\'t give up! Every attempt makes you stronger!'}
                    </p>
                    <p className="result-footer-sub">
                        Completed on {new Date().toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })} at {new Date().toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Result;