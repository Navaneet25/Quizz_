// src/context/QuizContext.js
import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { generateQuiz } from '../services/openai';
import { shuffleArray, calculateScore } from '../utils/helpers';
import { CONSTANTS } from '../utils/constants';
import useLocalStorage from '../hooks/useLocalStorage';

// Initial state
const initialState = {
    // Quiz data
    questions: [],
    currentQuestionIndex: 0,
    answers: [],
    topic: '',
    difficulty: 'Medium',
    questionCount: 10,
    
    // Status
    isLoading: false,
    isComplete: false,
    error: null,
    
    // Results
    results: null,
};

// Action types
const ACTIONS = {
    START_LOADING: 'START_LOADING',
    STOP_LOADING: 'STOP_LOADING',
    SET_ERROR: 'SET_ERROR',
    SET_QUESTIONS: 'SET_QUESTIONS',
    ANSWER_QUESTION: 'ANSWER_QUESTION',
    NEXT_QUESTION: 'NEXT_QUESTION',
    PREV_QUESTION: 'PREV_QUESTION',
    COMPLETE_QUIZ: 'COMPLETE_QUIZ',
    RESET_QUIZ: 'RESET_QUIZ',
    CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const quizReducer = (state, action) => {
    switch (action.type) {
        case ACTIONS.START_LOADING:
            return { ...state, isLoading: true, error: null };
            
        case ACTIONS.STOP_LOADING:
            return { ...state, isLoading: false };
            
        case ACTIONS.SET_ERROR:
            return { ...state, error: action.payload, isLoading: false };
            
        case ACTIONS.CLEAR_ERROR:
            return { ...state, error: null };
            
        case ACTIONS.SET_QUESTIONS:
            const shuffledQuestions = shuffleArray(action.payload).map(q => ({
                ...q,
                options: shuffleArray(q.options),
            }));
            return {
                ...state,
                questions: shuffledQuestions,
                answers: new Array(shuffledQuestions.length).fill(null),
                currentQuestionIndex: 0,
                isComplete: false,
                isLoading: false,
                topic: action.topic,
                difficulty: action.difficulty,
                questionCount: shuffledQuestions.length,
                results: null,
            };
            
        case ACTIONS.ANSWER_QUESTION:
            const newAnswers = [...state.answers];
            newAnswers[action.payload.index] = action.payload.answer;
            return { ...state, answers: newAnswers };
            
        case ACTIONS.NEXT_QUESTION:
            if (state.currentQuestionIndex < state.questions.length - 1) {
                return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1 };
            }
            return state;
            
        case ACTIONS.PREV_QUESTION:
            if (state.currentQuestionIndex > 0) {
                return { ...state, currentQuestionIndex: state.currentQuestionIndex - 1 };
            }
            return state;
            
        case ACTIONS.COMPLETE_QUIZ:
            const results = calculateScore(state.questions, state.answers);
            return { ...state, isComplete: true, results };
            
        case ACTIONS.RESET_QUIZ:
            return {
                ...state,
                currentQuestionIndex: 0,
                answers: new Array(state.questions.length).fill(null),
                isComplete: false,
                results: null,
            };
            
        default:
            return state;
    }
};

// Context
const QuizContext = createContext();

// Provider
export const QuizProvider = ({ children }) => {
    const [state, dispatch] = useReducer(quizReducer, initialState);
    const [bestScore, setBestScore] = useLocalStorage(CONSTANTS.STORAGE_KEYS.BEST_SCORE, null);
    const [quizHistory, setQuizHistory] = useLocalStorage(CONSTANTS.STORAGE_KEYS.QUIZ_HISTORY, []);
    const [stats, setStats] = useLocalStorage(CONSTANTS.STORAGE_KEYS.STATS, {
        totalQuizzes: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        totalWrong: 0,
        bestScore: null,
        averageScore: 0,
        lastQuizDate: null,
    });

    // Generate a new quiz
    const generateNewQuiz = useCallback(async (topic, questionCount, difficulty) => {
        dispatch({ type: ACTIONS.START_LOADING });
        
        try {
            const questions = await generateQuiz(topic, questionCount, difficulty);
            dispatch({ 
                type: ACTIONS.SET_QUESTIONS, 
                payload: questions, 
                topic, 
                difficulty 
            });
            return questions;
        } catch (error) {
            dispatch({ 
                type: ACTIONS.SET_ERROR, 
                payload: error.message || 'Failed to generate quiz' 
            });
            throw error;
        }
    }, []);

    // Answer a question
    const answerQuestion = useCallback((index, answer) => {
        dispatch({ type: ACTIONS.ANSWER_QUESTION, payload: { index, answer } });
    }, []);

    // Go to next question
    const nextQuestion = useCallback(() => {
        dispatch({ type: ACTIONS.NEXT_QUESTION });
    }, []);

    // Go to previous question
    const prevQuestion = useCallback(() => {
        dispatch({ type: ACTIONS.PREV_QUESTION });
    }, []);

    // Submit quiz
    const submitQuiz = useCallback(() => {
        dispatch({ type: ACTIONS.COMPLETE_QUIZ });
        
        // Update stats and history
        const results = calculateScore(state.questions, state.answers);
        
        setStats(prev => ({
            totalQuizzes: (prev?.totalQuizzes || 0) + 1,
            totalQuestions: (prev?.totalQuestions || 0) + state.questions.length,
            totalCorrect: (prev?.totalCorrect || 0) + results.correct,
            totalWrong: (prev?.totalWrong || 0) + results.wrong,
            bestScore: prev?.bestScore ? Math.max(prev.bestScore, results.percentage) : results.percentage,
            averageScore: ((prev?.averageScore || 0) * (prev?.totalQuizzes || 0) + results.percentage) / ((prev?.totalQuizzes || 0) + 1),
            lastQuizDate: new Date().toISOString(),
        }));

        // Update best score
        if (!bestScore || results.percentage > bestScore.percentage) {
            setBestScore({
                score: results.correct,
                total: results.total,
                percentage: results.percentage,
                topic: state.topic,
                date: new Date().toISOString(),
            });
        }

        // Add to history
        setQuizHistory(prev => [
            {
                id: Date.now(),
                topic: state.topic,
                difficulty: state.difficulty,
                score: results.correct,
                total: results.total,
                percentage: results.percentage,
                date: new Date().toISOString(),
            },
            ...(prev || []),
        ].slice(0, 50));
    }, [state, bestScore, setBestScore, setQuizHistory, setStats]);

    // Reset quiz
    const resetQuiz = useCallback(() => {
        dispatch({ type: ACTIONS.RESET_QUIZ });
    }, []);

    // Clear error
    const clearError = useCallback(() => {
        dispatch({ type: ACTIONS.CLEAR_ERROR });
    }, []);

    // Memoized values
    const currentQuestion = useMemo(() => {
        return state.questions[state.currentQuestionIndex] || null;
    }, [state.questions, state.currentQuestionIndex]);

    const answeredCount = useMemo(() => {
        return state.answers.filter(a => a !== null).length;
    }, [state.answers]);

    const totalQuestions = useMemo(() => state.questions.length, [state.questions]);

    const progress = useMemo(() => {
        return totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;
    }, [answeredCount, totalQuestions]);

    const allAnswered = useMemo(() => {
        return state.answers.every(a => a !== null);
    }, [state.answers]);

    // Context value
    const value = {
        // State
        ...state,
        currentQuestion,
        answeredCount,
        totalQuestions,
        progress,
        allAnswered,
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
        clearError,
    };

    return (
        <QuizContext.Provider value={value}>
            {children}
        </QuizContext.Provider>
    );
};

// Custom hook to use quiz context
export const useQuizContext = () => {
    const context = useContext(QuizContext);
    if (!context) {
        throw new Error('useQuizContext must be used within a QuizProvider');
    }
    return context;
};

export default QuizContext;