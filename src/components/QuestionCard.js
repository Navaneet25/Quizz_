// src/components/ProgressBar.js
import React, { useEffect, useState } from 'react';
import './ProgressBar.css';

const ProgressBar = ({ current, total, showLabel = true }) => {
    const [percentage, setPercentage] = useState(0);

    useEffect(() => {
        // Animate the progress
        const target = (current / total) * 100;
        const duration = 500;
        const steps = 20;
        const increment = target / steps;
        let currentStep = 0;

        const animate = () => {
            if (currentStep < steps) {
                currentStep++;
                setPercentage(Math.min(currentStep * increment, target));
                requestAnimationFrame(animate);
            } else {
                setPercentage(target);
            }
        };

        animate();
    }, [current, total]);

    const displayPercentage = Math.round(percentage);

    return (
        <div className="progress-wrapper">
            {showLabel && (
                <div className="progress-label">
                    <span>Progress</span>
                    <span className="progress-percentage">{displayPercentage}%</span>
                </div>
            )}
            <div className="progress-track">
                <div 
                    className="progress-fill"
                    style={{ 
                        width: `${percentage}%`,
                        transition: 'width 0.1s ease'
                    }}
                >
                    <div className="progress-shimmer"></div>
                </div>
            </div>
            <div className="progress-stats">
                <span className="progress-current">{current}</span>
                <span className="progress-total">of {total} questions</span>
            </div>
        </div>
    );
};

export default ProgressBar;