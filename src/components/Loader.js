// src/components/Loader.js
import React from 'react';
import './Loader.css';

const Loader = ({ message = 'Generating your quiz...' }) => {
    return (
        <div className="loader-container">
            <div className="loader-content">
                <div className="loader-icon">🧠</div>
                <div className="loader-ring"></div>
                <h2 className="loader-title">{message}</h2>
                <p className="loader-subtitle">Please wait while AI creates your questions</p>
                <div className="loader-dots">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                </div>
            </div>
        </div>
    );
};

export default Loader;