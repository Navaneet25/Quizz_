import React from 'react';

const Header = () => {
    return (
        <header style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '2rem 0',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '0 20px',
                textAlign: 'center'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '15px'
                }}>
                    <span style={{
                        fontSize: '3rem',
                        animation: 'pulse 2s infinite'
                    }}>🧠</span>
                    <h1 style={{
                        margin: 0,
                        fontSize: '2.5rem',
                        fontWeight: '700'
                    }}>AI Quiz Generator</h1>
                </div>
                <p style={{
                    marginTop: '0.5rem',
                    fontSize: '1.1rem',
                    opacity: 0.9
                }}>Generate dynamic quizzes on any topic with AI</p>
            </div>
            <style>
                {`
                    @keyframes pulse {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.1); }
                        100% { transform: scale(1); }
                    }
                `}
            </style>
        </header>
    );
};

export default Header;