// src/components/Navbar.js
import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useQuizContext } from '../contexts/QuizContext';
import './Navbar.css';

const Navbar = ({ onShowStats }) => {
    const { isDark, toggleTheme } = useTheme();
    const { stats } = useQuizContext();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <div className="navbar-brand">
                    <span className="brand-icon">🧠</span>
                    <span className="brand-text">AI Quiz Generator</span>
                </div>

                <div className="navbar-actions">
                    <button 
                        className="nav-btn stats-btn"
                        onClick={onShowStats}
                        title="View Statistics"
                    >
                        📊
                        {stats && stats.totalQuizzes > 0 && (
                            <span className="stats-badge">{stats.totalQuizzes}</span>
                        )}
                    </button>
                    <button 
                        className="theme-toggle"
                        onClick={toggleTheme}
                        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {isDark ? '☀️' : '🌙'}
                    </button>
                    <button 
                        className="menu-toggle"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        ☰
                    </button>
                </div>

                <div className={`navbar-menu ${isMenuOpen ? 'open' : ''}`}>
                    <a href="/" className="nav-link active">Home</a>
                    <button 
                        className="nav-link stats-link"
                        onClick={() => {
                            onShowStats();
                            setIsMenuOpen(false);
                        }}
                    >
                        📊 Statistics
                    </button>
                    <button 
                        className="nav-link theme-toggle-mobile"
                        onClick={toggleTheme}
                    >
                        {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;