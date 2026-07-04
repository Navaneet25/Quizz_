// src/components/Statistics.js
import React from 'react';
import { useQuizContext } from '../contexts/QuizContext';
import { getGrade, getScoreColor, formatTime } from '../utils/helpers';
import './Statistics.css';

const Statistics = () => {
    const { stats, bestScore, quizHistory } = useQuizContext();

    if (!stats || stats.totalQuizzes === 0) {
        return (
            <div className="statistics-empty">
                <div className="empty-icon">📊</div>
                <h3>No Statistics Yet</h3>
                <p>Complete a quiz to see your statistics here!</p>
            </div>
        );
    }

    const grade = getGrade(stats.bestScore || 0);

    return (
        <div className="statistics">
            <h2 className="statistics-title">📈 Quiz Statistics</h2>
            
            <div className="statistics-grid">
                <div className="stat-card">
                    <div className="stat-icon">📝</div>
                    <div className="stat-info">
                        <span className="stat-label">Total Quizzes</span>
                        <span className="stat-value">{stats.totalQuizzes}</span>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon">❓</div>
                    <div className="stat-info">
                        <span className="stat-label">Total Questions</span>
                        <span className="stat-value">{stats.totalQuestions}</span>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-info">
                        <span className="stat-label">Correct Answers</span>
                        <span className="stat-value">{stats.totalCorrect}</span>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon">❌</div>
                    <div className="stat-info">
                        <span className="stat-label">Wrong Answers</span>
                        <span className="stat-value">{stats.totalWrong}</span>
                    </div>
                </div>
                
                <div className="stat-card highlight">
                    <div className="stat-icon">🏆</div>
                    <div className="stat-info">
                        <span className="stat-label">Best Score</span>
                        <span className="stat-value" style={{ color: getScoreColor(stats.bestScore || 0) }}>
                            {Math.round(stats.bestScore || 0)}%
                        </span>
                        <span className="stat-sub">Grade: {grade.letter}</span>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-info">
                        <span className="stat-label">Average Score</span>
                        <span className="stat-value">{Math.round(stats.averageScore || 0)}%</span>
                    </div>
                </div>
            </div>

            {bestScore && (
                <div className="best-score-banner">
                    <div className="banner-icon">🌟</div>
                    <div className="banner-content">
                        <h4>Your Best Performance</h4>
                        <p>
                            {bestScore.score}/{bestScore.total} ({Math.round(bestScore.percentage)}%)
                            on "{bestScore.topic}"
                        </p>
                        <span className="banner-date">
                            {new Date(bestScore.date).toLocaleDateString()}
                        </span>
                    </div>
                </div>
            )}

            {quizHistory && quizHistory.length > 0 && (
                <div className="recent-quizzes">
                    <h3>📚 Recent Quizzes</h3>
                    <div className="history-list">
                        {quizHistory.slice(0, 5).map((quiz) => (
                            <div key={quiz.id} className="history-item">
                                <div className="history-info">
                                    <span className="history-topic">{quiz.topic}</span>
                                    <span className="history-difficulty">{quiz.difficulty}</span>
                                </div>
                                <div className="history-score">
                                    <span className="score-value" style={{ color: getScoreColor(quiz.percentage) }}>
                                        {quiz.score}/{quiz.total}
                                    </span>
                                    <span className="score-percentage">
                                        ({Math.round(quiz.percentage)}%)
                                    </span>
                                </div>
                                <span className="history-date">
                                    {new Date(quiz.date).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Statistics;