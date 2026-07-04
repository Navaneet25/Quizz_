// src/hooks/useQuiz.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import { generateQuiz } from '../services/openai';
import { shuffleArray } from '../utils/helpers';
import { CONSTANTS } from '../utils/constants';
import useLocalStorage from './useLocalStorage';

export const useQuiz = () => {
    const [quizState, setQuizState] = useState({
        questions: [],
        currentQuestion: 0,
        answers: [],
        isComplete: false,
        isLoading: false,
        error: null,
        topic: '',
        difficulty: 'Medium',
        questionCount: 10,
        timeSpent: 0,
        shuffledQuestions: [],
    });

    const [bestScore, setBestScore] = useLocalStorage(CONSTANTS.STORAGE_KEYS.BEST_SCORE, null);
    const [quizHistory, setQuizHistory] = useLocalStorage(CONSTANTS.STORAGE_KEYS.QUIZ_HISTORY, []);
    const [stats, setStats] = useLocalStorage(CONSTANTS.STORAGE_KEYS.STATS, {
        totalQuizzes: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        totalWrong: 0,
        bestScore: null,
        averageScore: 0,
    });

    // Generate a new quiz
    const generateNewQuiz = useCallback(async (topic, questionCount, difficulty) => {
        setQuizState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const questions = await generateQuiz(topic, questionCount, difficulty);
            
            // Shuffle questions and options
            const shuffledQuestions = shuffleArray(questions).map(q => ({
                ...q,
                options: shuffleArray(q.options),
            }));

            setQuizState(prev => ({
                ...prev,
                questions: shuffledQuestions,
                shuffledQuestions: shuffledQuestions,
                currentQuestion: 0,
                answers: new Array(shuffledQuestions.length).fill(null),
                isComplete: false,
                isLoading: false,
                topic,
                difficulty,
                questionCount: shuffledQuestions.length,
                timeSpent: 0,
            }));

            return shuffledQuestions;
        } catch (error) {
            setQuizState(prev => ({ ...prev, isLoading: false, error: error.message }));
            throw error;
        }
    }, []);

    // Answer a question
    const answerQuestion = useCallback((questionIndex, answer) => {
        setQuizState(prev => {
            const newAnswers = [...prev.answers];
            newAnswers[questionIndex] = answer;
            return { ...prev, answers: newAnswers };
        });
    }, []);

    // Go to next question
    const nextQuestion = useCallback(() => {
        setQuizState(prev => {
            if (prev.currentQuestion < prev.questions.length - 1) {
                return { ...prev, currentQuestion: prev.currentQuestion + 1 };
            }
            return prev;
        });
    }, []);

    // Go to previous question
    const prevQuestion = useCallback(() => {
        setQuizState(prev => {
            if (prev.currentQuestion > 0) {
                return { ...prev, currentQuestion: prev.currentQuestion - 1 };
            }
            return prev;
        });
    }, []);

    // Submit quiz and calculate results
    const submitQuiz = useCallback(() => {
        setQuizState(prev => {
            const { questions, answers } = prev;
            let correct = 0;
            let wrong = 0;
            const details = [];

            questions.forEach((q, index) => {
                const userAnswer = answers[index] || 'Not Answered';
                const isCorrect = userAnswer === q.answer;
                if (isCorrect) correct++;
                else wrong++;

                details.push({
                    question: q.question,
                    userAnswer,
                    correctAnswer: q.answer,
                    isCorrect,
                    options: q.options,
                    explanation: q.explanation || 'Review this concept.',
                });
            });

            const total = questions.length;
            const percentage = (correct / total) * 100;

            // Update stats
            setStats(prevStats => {
                const newStats = {
                    totalQuizzes: prevStats.totalQuizzes + 1,
                    totalQuestions: prevStats.totalQuestions + total,
                    totalCorrect: prevStats.totalCorrect + correct,
                    totalWrong: prevStats.totalWrong + wrong,
                    bestScore: prevStats.bestScore ? Math.max(prevStats.bestScore, percentage) : percentage,
                    averageScore: ((prevStats.averageScore * prevStats.totalQuizzes) + percentage) / (prevStats.totalQuizzes + 1),
                };
                return newStats;
            });

            // Update best score
            if (!bestScore || percentage > bestScore.percentage) {
                setBestScore({
                    score: correct,
                    total,
                    percentage,
                    topic: prev.topic,
                    date: new Date().toISOString(),
                });
            }

            // Add to history
            setQuizHistory(prevHistory => {
                const newEntry = {
                    id: Date.now(),
                    topic: prev.topic,
                    difficulty: prev.difficulty,
                    score: correct,
                    total,
                    percentage,
                    date: new Date().toISOString(),
                };
                return [newEntry, ...prevHistory].slice(0, 50); // Keep last 50
            });

            return {
                ...prev,
                isComplete: true,
                results: {
                    correct,
                    wrong,
                    total,
                    percentage,
                    details,
                },
            };
        });
    }, [bestScore, setBestScore, setQuizHistory, setStats]);

    // Reset quiz
    const resetQuiz = useCallback(() => {
        setQuizState(prev => ({
            ...prev,
            currentQuestion: 0,
            answers: new Array(prev.questions.length).fill(null),
            isComplete: false,
            timeSpent: 0,
        }));
    }, []);

    // Get current question
    const currentQuestionData = useMemo(() => {
        return quizState.questions[quizState.currentQuestion] || null;
    }, [quizState.questions, quizState.currentQuestion]);

    // Check if all questions are answered
    const allAnswered = useMemo(() => {
        return quizState.answers.every(a => a !== null);
    }, [quizState.answers]);

    // Get answered count
    const answeredCount = useMemo(() => {
        return quizState.answers.filter(a => a !== null).length;
    }, [quizState.answers]);

    // Get progress percentage
    const progress = useMemo(() => {
        return quizState.questions.length > 0 
            ? (answeredCount / quizState.questions.length) * 100 
            : 0;
    }, [answeredCount, quizState.questions.length]);

    return {
        // State
        ...quizState,
        currentQuestionData,
        allAnswered,
        answeredCount,
        progress,
        bestScore,
        quizHistory,
        stats,
        
        // Actions
        generateNewQuiz,
        answerQuestion,
        nextQuestion,
        prevQuestion,
        submitQuiz,
        resetQuiz,
    };
};

export default useQuiz;