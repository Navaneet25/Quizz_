// src/hooks/useTimer.js
import { useState, useEffect, useCallback, useRef } from 'react';

export const useTimer = (initialTime = 30, onTimeout = null) => {
    const [timeLeft, setTimeLeft] = useState(initialTime);
    const [isActive, setIsActive] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const intervalRef = useRef(null);

    // Start the timer
    const start = useCallback(() => {
        setIsActive(true);
        setIsPaused(false);
    }, []);

    // Pause the timer
    const pause = useCallback(() => {
        setIsPaused(true);
    }, []);

    // Resume the timer
    const resume = useCallback(() => {
        setIsPaused(false);
    }, []);

    // Reset the timer
    const reset = useCallback((newTime = initialTime) => {
        setTimeLeft(newTime);
        setIsActive(false);
        setIsPaused(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, [initialTime]);

    // Stop the timer
    const stop = useCallback(() => {
        setIsActive(false);
        setIsPaused(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    // Update timer time
    const setTime = useCallback((newTime) => {
        setTimeLeft(newTime);
    }, []);

    // Timer effect
    useEffect(() => {
        if (isActive && !isPaused && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        // Time's up!
                        if (onTimeout) onTimeout();
                        setIsActive(false);
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isActive, isPaused, timeLeft, onTimeout]);

    // Format time for display
    const formatTime = useCallback((seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, []);

    // Get progress percentage
    const getProgress = useCallback(() => {
        return ((initialTime - timeLeft) / initialTime) * 100;
    }, [timeLeft, initialTime]);

    // Get time color based on remaining time
    const getTimeColor = useCallback(() => {
        const percentage = (timeLeft / initialTime) * 100;
        if (percentage > 50) return '#48bb78';
        if (percentage > 25) return '#ed8936';
        return '#fc8181';
    }, [timeLeft, initialTime]);

    return {
        timeLeft,
        isActive,
        isPaused,
        start,
        pause,
        resume,
        reset,
        stop,
        setTime,
        formatTime,
        getProgress,
        getTimeColor,
        formattedTime: formatTime(timeLeft),
    };
};

export default useTimer;