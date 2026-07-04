import { generateQuiz, getRateLimitStatus } from '../services/openai';

/**
 * Test the OpenAI integration without UI
 * Run this in the browser console
 */
export const testOpenAIIntegration = async () => {
    console.log('🧪 Testing OpenAI Integration...');
    console.log('📊 Rate Limit Status:', getRateLimitStatus());
    
    try {
        const questions = await generateQuiz('JavaScript', 5);
        console.log('✅ Test successful! Generated:', questions);
        console.log('📝 Questions:', JSON.stringify(questions, null, 2));
        return questions;
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return null;
    }
};

/**
 * Quick test from browser console
 * Copy this to console and run: testQuiz()
 */
export const testQuiz = async () => {
    const result = await testOpenAIIntegration();
    if (result) {
        console.log('🎉 OpenAI is working correctly!');
    } else {
        console.log('❌ Please check your API key and internet connection.');
    }
};

// Make available globally for testing
if (typeof window !== 'undefined') {
    window.testQuiz = testQuiz;
    window.testOpenAI = testOpenAIIntegration;
}