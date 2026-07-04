// Application configuration
const config = {
    // OpenAI Configuration
    openai: {
        apiKey: process.env.REACT_APP_OPENAI_API_KEY,
        model: process.env.REACT_APP_OPENAI_MODEL || 'gpt-3.5-turbo',
        maxQuestions: parseInt(process.env.REACT_APP_MAX_QUESTIONS) || 10,
        minQuestions: 5,
        temperature: 0.7,
        maxTokens: 2000,
    },
    
    // Rate Limiting
    rateLimit: {
        maxRequests: 5,
        timeWindow: 60000, // 1 minute
    },
    
    // Application Settings
    app: {
        name: 'AI Quiz Generator',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
    }
};

export default config;