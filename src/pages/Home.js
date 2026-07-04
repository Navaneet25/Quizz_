// src/pages/Home.js
import React, { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { getRateLimitStatus } from '../services/openai';
import './Home.css';

const Home = ({ onGenerateQuiz }) => {
    const [topic, setTopic] = useState('');
    const [questionCount, setQuestionCount] = useState(10);
    const [difficulty, setDifficulty] = useState('Medium');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [rateLimit, setRateLimit] = useState({ remaining: 5, max: 5 });
    const { showToast } = useToast();

    useEffect(() => {
        const updateRateLimit = () => {
            setRateLimit(getRateLimitStatus());
        };
        updateRateLimit();
        const interval = setInterval(updateRateLimit, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const trimmedTopic = topic.trim();
        if (!trimmedTopic) {
            setError('Please enter a topic');
            showToast('Please enter a topic', 'warning');
            return;
        }

        if (trimmedTopic.length < 2) {
            setError('Topic must be at least 2 characters');
            showToast('Topic must be at least 2 characters', 'warning');
            return;
        }

        if (rateLimit.remaining <= 0) {
            setError('Rate limit reached. Please wait.');
            showToast('Rate limit reached. Please wait.', 'error');
            return;
        }

        setError('');
        setIsLoading(true);

        try {
            await onGenerateQuiz(trimmedTopic, questionCount, difficulty);
            showToast('Quiz generated successfully! 🎉', 'success');
        } catch (err) {
            setError(err.message);
            showToast(err.message || 'Failed to generate quiz', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const popularTopics = [
        'JavaScript', 'Python', 'React', 'HTML', 'CSS',
        'Machine Learning', 'Data Structures', 'Cloud Computing',
        'Artificial Intelligence', 'Database Management'
    ];

    return (
        <div className="home-page">
            <div className="home-container">
                <div className="home-hero">
                    <div className="hero-badge">✨ Powered by AI</div>
                    <h1 className="hero-title">
                        Generate AI-Powered<br />
                        <span className="text-gradient">Quizzes Instantly</span>
                    </h1>
                    <p className="hero-subtitle">
                        Enter any topic and let artificial intelligence create 
                        a customized quiz for you in seconds.
                    </p>
                </div>

                <div className="home-card">
                    <form onSubmit={handleSubmit} className="quiz-form">
                        <div className="form-group">
                            <label className="form-label">
                                📚 Enter Your Topic
                            </label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => {
                                    setTopic(e.target.value);
                                    setError('');
                                }}
                                placeholder="e.g., JavaScript DOM Manipulation"
                                disabled={isLoading || rateLimit.remaining <= 0}
                                className={`form-input ${error ? 'error' : ''}`}
                            />
                            {error && (
                                <span className="form-error">{error}</span>
                            )}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">
                                    📊 Questions
                                </label>
                                <select
                                    value={questionCount}
                                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                                    disabled={isLoading || rateLimit.remaining <= 0}
                                    className="form-select"
                                >
                                    <option value={5}>5 Questions</option>
                                    <option value={7}>7 Questions</option>
                                    <option value={10}>10 Questions</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    🎯 Difficulty
                                </label>
                                <select
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    disabled={isLoading || rateLimit.remaining <= 0}
                                    className="form-select"
                                >
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                    <option value="Mixed">Mixed</option>
                                </select>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading || rateLimit.remaining <= 0 || !topic.trim()}
                            className={`generate-btn ${isLoading ? 'loading' : ''}`}
                        >
                            {isLoading ? (
                                <>
                                    <span className="spinner"></span>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <span className="btn-icon">🚀</span>
                                    Generate Quiz
                                </>
                            )}
                        </button>

                        {rateLimit.remaining <= 3 && rateLimit.remaining > 0 && (
                            <div className="rate-limit-warning">
                                ⚡ {rateLimit.remaining} requests remaining
                            </div>
                        )}
                    </form>
                </div>

                <div className="popular-topics">
                    <h3 className="popular-title">🔥 Popular Topics</h3>
                    <div className="topic-grid">
                        {popularTopics.map((topicItem) => (
                            <button
                                key={topicItem}
                                onClick={() => setTopic(topicItem)}
                                disabled={isLoading || rateLimit.remaining <= 0}
                                className="topic-chip"
                            >
                                {topicItem}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="home-features">
                    <div className="feature-item">
                        <span className="feature-icon">🤖</span>
                        <h4>AI Generated</h4>
                        <p>Questions created by OpenAI</p>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">📝</span>
                        <h4>Multiple Choice</h4>
                        <p>4 options per question</p>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">🎯</span>
                        <h4>Instant Results</h4>
                        <p>Score and feedback</p>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">♻️</span>
                        <h4>Retry & Learn</h4>
                        <p>Practice makes perfect</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;