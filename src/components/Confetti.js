// src/components/Confetti.js
import React, { useEffect, useState } from 'react';
import ReactConfetti from 'react-confetti';

const Confetti = ({ active = false, duration = 3000 }) => {
    const [isActive, setIsActive] = useState(active);

    useEffect(() => {
        if (active) {
            setIsActive(true);
            const timer = setTimeout(() => {
                setIsActive(false);
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [active, duration]);

    if (!isActive) return null;

    return (
        <ReactConfetti
            width={window.innerWidth}
            height={window.innerHeight}
            recycle={false}
            numberOfPieces={200}
            gravity={0.2}
            colors={['#4F46E5', '#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#818CF8', '#34D399']}
        />
    );
};

export default Confetti;