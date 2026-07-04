import React from 'react';

const ProgressBar = ({ current, total }) => {
    const percentage = (current / total) * 100;
    
    return (
        <div style={{
            margin: '1.5rem 0'
        }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#4a5568'
            }}>
                <span>Question {current} of {total}</span>
                <span>{Math.round(percentage)}% Complete</span>
            </div>
            <div style={{
                height: '8px',
                background: '#e2e8f0',
                borderRadius: '4px',
                overflow: 'hidden'
            }}>
                <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                    transition: 'width 0.5s ease',
                    borderRadius: '4px',
                    width: `${percentage}%`
                }}></div>
            </div>
        </div>
    );
};

export default ProgressBar;