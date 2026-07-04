// src/hooks/useKeyboardNavigation.js
import { useEffect, useCallback } from 'react';

export const useKeyboardNavigation = ({
    onNext,
    onPrev,
    onSelectOption,
    onSubmit,
    totalQuestions,
    currentQuestion,
    isComplete = false,
}) => {
    const handleKeyDown = useCallback((e) => {
        // Don't handle if quiz is complete
        if (isComplete) return;

        // Number keys 1-4 for selecting options
        if (e.key >= '1' && e.key <= '4') {
            const optionIndex = parseInt(e.key) - 1;
            onSelectOption(optionIndex);
            e.preventDefault();
        }

        // Arrow keys for navigation
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            if (currentQuestion < totalQuestions - 1) {
                onNext();
                e.preventDefault();
            } else if (currentQuestion === totalQuestions - 1) {
                onSubmit();
                e.preventDefault();
            }
        }

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            if (currentQuestion > 0) {
                onPrev();
                e.preventDefault();
            }
        }

        // Enter key for submit
        if (e.key === 'Enter' && currentQuestion === totalQuestions - 1) {
            onSubmit();
            e.preventDefault();
        }

        // Space key for next
        if (e.key === ' ' && currentQuestion < totalQuestions - 1) {
            onNext();
            e.preventDefault();
        }
    }, [onNext, onPrev, onSelectOption, onSubmit, totalQuestions, currentQuestion, isComplete]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    // Return keyboard shortcuts info
    const shortcuts = [
        { key: '1-4', action: 'Select answer' },
        { key: '← / ↑', action: 'Previous question' },
        { key: '→ / ↓', action: 'Next question' },
        { key: 'Space', action: 'Next question' },
        { key: 'Enter', action: 'Submit quiz (last question)' },
    ];

    return { shortcuts };
};

export default useKeyboardNavigation;