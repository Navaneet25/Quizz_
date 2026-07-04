// src/App.js
import React, { useState } from 'react';
import { QuizProvider, useQuizContext } from './contexts/QuizContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Result from './pages/Result';
import Loader from './components/Loader';
import Statistics from './components/Statistics';
import './styles/global.css';

function AppContent() {
    const [showStats, setShowStats] = useState(false);
    const { 
        isLoading, 
        isComplete, 
        questions, 
        answers, 
        currentQuestion,
        totalQuestions,
        generateNewQuiz,
        resetQuiz,
        clearError
    } = useQuizContext();

    const handleGenerateQuiz = async (topic, questionCount, difficulty) => {
        try {
            await generateNewQuiz(topic, questionCount, difficulty);
            setShowStats(false);
        } catch (error) {
            // Error handled in context
        }
    };

    const handleQuizComplete = () => {
        // Quiz submission handled in context
    };

    const handleRetry = () => {
        resetQuiz();
    };

    const handleNewTopic = () => {
        setShowStats(false);
    };

    const renderPage = () => {
        if (isLoading) {
            return <Loader message="Generating your quiz..." />;
        }

        if (showStats) {
            return <Statistics />;
        }

        if (isComplete && questions.length > 0) {
            return (
                <Result 
                    questions={questions}
                    answers={answers}
                    onRetry={handleRetry}
                    onNewTopic={handleNewTopic}
                />
            );
        }

        if (questions.length > 0 && !isComplete) {
            return (
                <Quiz 
                    questions={questions}
                    currentQuestion={currentQuestion}
                    totalQuestions={totalQuestions}
                    onComplete={handleQuizComplete}
                />
            );
        }

        return <Home onGenerateQuiz={handleGenerateQuiz} />;
    };

    return (
        <div className="app">
            <Navbar onShowStats={() => setShowStats(true)} />
            <main className="main-content">
                {renderPage()}
            </main>
            <Footer />
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <ToastProvider>
                <QuizProvider>
                    <AppContent />
                </QuizProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}

export default App;