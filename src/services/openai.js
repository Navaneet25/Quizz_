// src/services/openai.js
import OpenAI from "openai";

// Check if API key is available
const API_KEY = process.env.REACT_APP_OPENAI_API_KEY;

// Initialize OpenAI client only if API key exists
let client = null;
if (API_KEY && API_KEY !== 'your_openai_api_key_here') {
    client = new OpenAI({
        apiKey: API_KEY,
        dangerouslyAllowBrowser: true,
    });
}

// Model configuration
const MODEL = process.env.REACT_APP_OPENAI_MODEL || "gpt-3.5-turbo";

// Rate limiting configuration
const rateLimiter = {
    requests: [],
    maxRequests: 3,
    timeWindow: 60000, // 1 minute
    isRateLimited() {
        const now = Date.now();
        this.requests = this.requests.filter(time => now - time < this.timeWindow);
        return this.requests.length >= this.maxRequests;
    },
    addRequest() {
        this.requests.push(Date.now());
    },
    getRemainingRequests() {
        const now = Date.now();
        this.requests = this.requests.filter(time => now - time < this.timeWindow);
        return this.maxRequests - this.requests.length;
    }
};

// ✅ Export getRateLimitStatus function
export const getRateLimitStatus = () => {
    const remaining = rateLimiter.getRemainingRequests();
    return {
        remaining: Math.max(0, remaining),
        max: rateLimiter.maxRequests,
        resetIn: rateLimiter.requests.length > 0 
            ? 60000 - (Date.now() - rateLimiter.requests[0])
            : 0,
        isMockMode: !client || !API_KEY || API_KEY === 'your_openai_api_key_here'
    };
};

// ✅ Export isApiAvailable function
export const isApiAvailable = () => {
    return !!(client && API_KEY && API_KEY !== 'your_openai_api_key_here');
};

/**
 * Generate a quiz - automatically uses mock mode if API is unavailable
 */
export const generateQuiz = async (topic, numberOfQuestions = 10, difficulty = 'Medium') => {
    // Validate inputs
    if (!topic || topic.trim().length === 0) {
        throw new Error("Please enter a topic for the quiz.");
    }

    if (numberOfQuestions < 5 || numberOfQuestions > 20) {
        throw new Error("Number of questions must be between 5 and 20.");
    }

    // Check if we should use mock mode
    const useMock = !client || !API_KEY || API_KEY === 'your_openai_api_key_here';
    
    if (useMock) {
        console.log('🔧 Using MOCK mode (no API key or API unavailable)');
        return generateMockQuiz(topic, numberOfQuestions, difficulty);
    }

    // Check rate limit
    if (rateLimiter.isRateLimited()) {
        console.log('⏳ Rate limit reached, switching to mock mode');
        return generateMockQuiz(topic, numberOfQuestions, difficulty);
    }

    console.log(`📝 Generating quiz for topic: "${topic}" with ${numberOfQuestions} questions`);

    try {
        const prompt = buildPrompt(topic, numberOfQuestions, difficulty);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        try {
            const response = await client.chat.completions.create({
                model: MODEL,
                messages: [
                    {
                        role: "system",
                        content: getSystemPrompt()
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: Math.min(numberOfQuestions * 200, 2000),
                top_p: 0.9,
                frequency_penalty: 0.3,
                presence_penalty: 0.3
            });

            clearTimeout(timeoutId);
            rateLimiter.addRequest();

            const content = response.choices[0].message.content;
            console.log("📄 OpenAI Response received");
            
            const questions = parseAndValidateResponse(content, numberOfQuestions);
            console.log(`✅ Successfully generated ${questions.length} questions`);
            return questions;

        } catch (apiError) {
            clearTimeout(timeoutId);
            if (apiError.status === 429) {
                console.log('⏳ Quota exceeded, switching to mock mode');
                return generateMockQuiz(topic, numberOfQuestions, difficulty);
            }
            throw apiError;
        }

    } catch (error) {
        console.error("❌ OpenAI API Error:", error);
        if (error.message.includes('quota') || error.status === 429) {
            console.log('🔄 API quota exceeded, using mock questions instead');
            return generateMockQuiz(topic, numberOfQuestions, difficulty);
        }
        throw handleApiError(error);
    }
};

const buildPrompt = (topic, numberOfQuestions, difficulty) => {
    const difficultyLevel = difficulty === 'Mixed' ? 'Easy, Medium, and Hard' : difficulty;
    
    return `Generate exactly ${numberOfQuestions} multiple-choice questions on the topic: "${topic}".
    
    Difficulty Level: ${difficultyLevel}
    
    Requirements:
    1. Each question must be unique and educational
    2. Questions should range from ${difficultyLevel} difficulty
    3. Each question must have exactly 4 options (A, B, C, D)
    4. One option must be the correct answer
    5. Questions should be clear and well-structured
    6. Include a mix of conceptual and practical questions
    7. Provide a brief explanation for each correct answer
    
    Return ONLY valid JSON in this exact format:
    [
        {
            "question": "What is the capital of France?",
            "options": ["London", "Paris", "Berlin", "Madrid"],
            "correctAnswer": "Paris",
            "difficulty": "Easy",
            "explanation": "Paris is the capital and most populous city of France."
        }
    ]
    
    Important: 
    - Use the property name "correctAnswer" (not "answer" or "correct_answer")
    - Return ONLY the JSON array, nothing else
    - Do not wrap it in markdown code blocks`;
};

const getSystemPrompt = () => {
    return `You are an expert quiz generator with years of experience in education.
Your task is to create high-quality, accurate, and engaging multiple-choice questions.
Focus on:
- Clear and unambiguous questions
- Relevant and challenging options
- Accurate correct answers
- Appropriate difficulty levels
- Educational value
- Providing helpful explanations

Always use "correctAnswer" as the property name for the correct answer.
Always respond with valid JSON only. Never include explanations or additional text outside the JSON.`;
};

const parseAndValidateResponse = (content, expectedCount) => {
    try {
        let cleanedContent = content;
        cleanedContent = cleanedContent.replace(/```json/g, '');
        cleanedContent = cleanedContent.replace(/```/g, '');
        cleanedContent = cleanedContent.trim();

        let questions = JSON.parse(cleanedContent);

        if (!Array.isArray(questions)) {
            throw new Error("Response is not an array");
        }

        questions = questions.map((q, index) => {
            if (!q.question) {
                throw new Error(`Question ${index + 1} is missing 'question' field`);
            }
            if (!q.options || !Array.isArray(q.options)) {
                throw new Error(`Question ${index + 1} is missing 'options' array`);
            }
            if (q.options.length !== 4) {
                throw new Error(`Question ${index + 1} must have exactly 4 options`);
            }

            let correctAnswer = null;
            if (q.correctAnswer) {
                correctAnswer = q.correctAnswer;
            } else if (q.answer) {
                correctAnswer = q.answer;
                console.log(`📝 Question ${index + 1}: Normalized 'answer' to 'correctAnswer'`);
            } else if (q.correct_answer) {
                correctAnswer = q.correct_answer;
                console.log(`📝 Question ${index + 1}: Normalized 'correct_answer' to 'correctAnswer'`);
            } else if (q.correct) {
                correctAnswer = q.correct;
                console.log(`📝 Question ${index + 1}: Normalized 'correct' to 'correctAnswer'`);
            } else {
                throw new Error(`Question ${index + 1} is missing correct answer field`);
            }

            if (!q.options.includes(correctAnswer)) {
                const found = q.options.find(opt => opt.toLowerCase() === correctAnswer.toLowerCase());
                if (found) {
                    correctAnswer = found;
                } else {
                    correctAnswer = q.options[0];
                    console.warn(`⚠️ Using first option as fallback for question ${index + 1}`);
                }
            }

            return {
                question: q.question,
                options: q.options,
                correctAnswer: correctAnswer,
                difficulty: q.difficulty || "Medium",
                explanation: q.explanation || `The correct answer is "${correctAnswer}". Review the material to understand why.`
            };
        });

        if (questions.length > expectedCount) {
            questions = questions.slice(0, expectedCount);
        }

        if (questions.length === 0) {
            throw new Error("No valid questions generated");
        }

        console.log(`✅ Parsed ${questions.length} questions with 'correctAnswer' property`);
        return questions;

    } catch (error) {
        console.error("❌ JSON Parse Error:", error);
        console.error("Raw content:", content);
        throw new Error(`Failed to parse quiz data: ${error.message}`);
    }
};

const handleApiError = (error) => {
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        return new Error("Network timeout. Please check your internet connection and try again.");
    }
    if (error.message.includes("Network Error")) {
        return new Error("Network error. Please check your internet connection.");
    }
    if (error.status === 429 || error.message.includes('quota')) {
        return new Error("API quota exceeded. Using mock questions instead.");
    }
    if (error.status === 401) {
        return new Error("Invalid API key. Please check your .env file.");
    }
    if (error.status === 403) {
        return new Error("Access forbidden. Please check your OpenAI account permissions.");
    }
    if (error.status === 500) {
        return new Error("OpenAI server error. Please try again in a few moments.");
    }
    return new Error(`Failed to generate quiz: ${error.message || "Unknown error"}`);
};

/**
 * ✅ EXPANDED: Generate mock quiz with topic-specific questions
 */
export const generateMockQuiz = (topic, numberOfQuestions = 10, difficulty = 'Medium') => {
    console.log(`🔧 Generating mock quiz for "${topic}" (${numberOfQuestions} questions)`);
    
    const topicQuestions = getTopicSpecificQuestions(topic, difficulty);
    console.log(`📚 Found ${topicQuestions.length} topic-specific questions`);
    
    const questions = [];
    const availableQuestions = [...topicQuestions];
    
    // Shuffle available questions
    const shuffledAvailable = shuffleArray(availableQuestions);
    
    // Take up to numberOfQuestions from available questions
    const takeCount = Math.min(numberOfQuestions, shuffledAvailable.length);
    
    for (let i = 0; i < takeCount; i++) {
        const q = shuffledAvailable[i];
        const shuffledOptions = shuffleArray([...q.options]);
        questions.push({
            question: q.question,
            options: shuffledOptions,
            correctAnswer: q.answer,
            difficulty: q.difficulty || getRandomDifficulty(),
            explanation: q.explanation || `The correct answer is "${q.answer}". This is a fundamental concept in ${topic}.`,
            isMock: true
        });
    }
    
    // If we need more questions, generate topic-specific ones dynamically
    while (questions.length < numberOfQuestions) {
        const q = generateDynamicTopicQuestion(topic, difficulty);
        const shuffledOptions = shuffleArray([...q.options]);
        questions.push({
            question: q.question,
            options: shuffledOptions,
            correctAnswer: q.answer,
            difficulty: q.difficulty || getRandomDifficulty(),
            explanation: q.explanation || `The correct answer is "${q.answer}". Review the material to learn more.`,
            isMock: true
        });
    }
    
    console.log(`✅ Generated ${questions.length} mock questions for topic "${topic}"`);
    return questions;
};

/**
 * ✅ Generate dynamic topic-specific question
 */
const generateDynamicTopicQuestion = (topic, difficulty) => {
    const topicLower = topic.toLowerCase();
    const diff = difficulty === 'Mixed' ? 'Medium' : difficulty;
    
    // Generate different types of questions based on topic
    const questionTemplates = [
        {
            question: `What is the primary purpose of ${topic}?`,
            options: [
                `To solve complex problems in ${topic}`,
                `To create ${topic} applications`,
                `To understand ${topic} fundamentals`,
                `To innovate in ${topic} technology`
            ],
            answer: `To understand ${topic} fundamentals`,
            difficulty: "Easy",
            explanation: `${topic} is fundamentally about understanding key concepts and applying them effectively.`
        },
        {
            question: `Which of the following is a fundamental concept in ${topic}?`,
            options: [
                `Core principles of ${topic}`,
                `Basic ${topic} operations`,
                `Advanced ${topic} techniques`,
                `${topic} optimization strategies`
            ],
            answer: `Core principles of ${topic}`,
            difficulty: "Medium",
            explanation: `Understanding the core principles is essential for mastering ${topic}.`
        },
        {
            question: `What is a common use case for ${topic}?`,
            options: [
                `Real-world ${topic} applications`,
                `Theoretical ${topic} research`,
                `Academic ${topic} studies`,
                `Experimental ${topic} projects`
            ],
            answer: `Real-world ${topic} applications`,
            difficulty: "Medium",
            explanation: `${topic} has numerous practical applications in real-world scenarios.`
        }
    ];
    
    // Return a random template
    return questionTemplates[Math.floor(Math.random() * questionTemplates.length)];
};

/**
 * ✅ EXPANDED: Get topic-specific questions with more real questions
 */
const getTopicSpecificQuestions = (topic, difficulty) => {
    const topicLower = topic.toLowerCase();
    
    // ✅ EXPANDED Question Banks with REAL questions
    const questionBanks = {
        'python': [
            {
                question: "What is the output of `print(type(10))` in Python?",
                options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"],
                answer: "<class 'int'>",
                difficulty: "Easy",
                explanation: "In Python, 10 is an integer literal, so type(10) returns <class 'int'>."
            },
            {
                question: "Which of the following is used to define a function in Python?",
                options: ["function", "def", "func", "define"],
                answer: "def",
                difficulty: "Easy",
                explanation: "The 'def' keyword is used to define a function in Python."
            },
            {
                question: "What is the correct way to create a list in Python?",
                options: ["[1, 2, 3]", "{1, 2, 3}", "(1, 2, 3)", "<1, 2, 3>"],
                answer: "[1, 2, 3]",
                difficulty: "Easy",
                explanation: "Lists in Python are created using square brackets []."
            },
            {
                question: "What is a Python dictionary?",
                options: ["A key-value pair collection", "An ordered sequence", "A type of list", "A set of unique values"],
                answer: "A key-value pair collection",
                difficulty: "Medium",
                explanation: "Dictionaries in Python store data as key-value pairs, allowing fast lookups."
            },
            {
                question: "What is list comprehension in Python?",
                options: ["A concise way to create lists", "A type of loop", "A database query", "A file operation"],
                answer: "A concise way to create lists",
                difficulty: "Medium",
                explanation: "List comprehension provides a concise way to create lists by applying an expression to each item in an iterable."
            },
            {
                question: "Which function is used to get the length of a list?",
                options: ["len()", "length()", "size()", "count()"],
                answer: "len()",
                difficulty: "Easy",
                explanation: "The len() function returns the number of items in a list or any other sequence."
            },
            {
                question: "What is a decorator in Python?",
                options: ["A function that modifies another function", "A CSS style", "A database decorator", "A UI component"],
                answer: "A function that modifies another function",
                difficulty: "Hard",
                explanation: "Decorators are functions that modify the behavior of other functions. They are a powerful feature in Python."
            },
            {
                question: "What is the purpose of the `if __name__ == '__main__':` statement?",
                options: ["To check if script is run directly", "To import modules", "To define main function", "To execute class methods"],
                answer: "To check if script is run directly",
                difficulty: "Hard",
                explanation: "This idiom checks if the script is being run directly (not imported) and executes code accordingly."
            },
            {
                question: "Which data type is immutable in Python?",
                options: ["Tuple", "List", "Dict", "Set"],
                answer: "Tuple",
                difficulty: "Medium",
                explanation: "Tuples are immutable in Python, meaning they cannot be changed after creation."
            },
            {
                question: "What is the output of `print(2 ** 3)` in Python?",
                options: ["8", "6", "9", "5"],
                answer: "8",
                difficulty: "Easy",
                explanation: "The ** operator in Python performs exponentiation, so 2 ** 3 = 8."
            }
        ],
        'javascript': [
            {
                question: "What is the output of `typeof null` in JavaScript?",
                options: ["'object'", "'null'", "'undefined'", "'number'"],
                answer: "'object'",
                difficulty: "Medium",
                explanation: "In JavaScript, typeof null returns 'object' due to a historical bug in the language."
            },
            {
                question: "What is a closure in JavaScript?",
                options: ["A function with access to its outer scope", "A closed loop", "A type of array", "A CSS selector"],
                answer: "A function with access to its outer scope",
                difficulty: "Medium",
                explanation: "A closure is a function that retains access to its lexical scope even when executed outside that scope."
            },
            {
                question: "Which method is used to add an element at the end of an array?",
                options: ["push()", "pop()", "shift()", "unshift()"],
                answer: "push()",
                difficulty: "Easy",
                explanation: "The push() method adds elements to the end of an array and returns the new length."
            },
            {
                question: "What does the 'this' keyword refer to in a method?",
                options: ["The function itself", "The parent function", "The object that owns the method", "Global object"],
                answer: "The object that owns the method",
                difficulty: "Hard",
                explanation: "In a method, 'this' refers to the object that owns the method. The value depends on how the function is called."
            },
            {
                question: "What is the difference between `==` and `===` in JavaScript?",
                options: ["`===` checks value and type", "No difference", "`==` checks value and type", "`===` only checks value"],
                answer: "`===` checks value and type",
                difficulty: "Medium",
                explanation: "`===` is the strict equality operator that checks both value and type, while `==` performs type coercion."
            }
        ],
        'react': [
            {
                question: "What is a React Hook?",
                options: ["A function that lets you use state in functional components", "A CSS class", "A component lifecycle method", "A routing tool"],
                answer: "A function that lets you use state in functional components",
                difficulty: "Medium",
                explanation: "Hooks allow you to use React features like state and lifecycle methods in functional components."
            },
            {
                question: "Which hook is used for side effects in React?",
                options: ["useEffect", "useState", "useContext", "useReducer"],
                answer: "useEffect",
                difficulty: "Medium",
                explanation: "The useEffect hook allows you to perform side effects in functional components."
            },
            {
                question: "What is JSX?",
                options: ["JavaScript XML syntax extension", "JSON format", "Java XML", "CSS framework"],
                answer: "JavaScript XML syntax extension",
                difficulty: "Easy",
                explanation: "JSX is a syntax extension for JavaScript that allows you to write HTML-like code in React components."
            },
            {
                question: "What is the virtual DOM in React?",
                options: ["A lightweight copy of the real DOM", "The actual DOM", "A CSS style", "A JavaScript library"],
                answer: "A lightweight copy of the real DOM",
                difficulty: "Medium",
                explanation: "The virtual DOM is a lightweight JavaScript representation of the real DOM, used for performance optimization."
            }
        ],
        'html': [
            {
                question: "What does HTML stand for?",
                options: ["HyperText Markup Language", "HighTech Modern Language", "HyperTransfer Markup Language", "HighLevel Text Markup"],
                answer: "HyperText Markup Language",
                difficulty: "Easy",
                explanation: "HTML stands for HyperText Markup Language, the standard markup language for web pages."
            },
            {
                question: "Which tag is used for the largest heading?",
                options: ["<h1>", "<h6>", "<heading>", "<header>"],
                answer: "<h1>",
                difficulty: "Easy",
                explanation: "<h1> is the largest heading tag in HTML, used for main page titles."
            }
        ],
        'css': [
            {
                question: "What does CSS stand for?",
                options: ["Cascading Style Sheets", "Creative Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"],
                answer: "Cascading Style Sheets",
                difficulty: "Easy",
                explanation: "CSS stands for Cascading Style Sheets, used for styling web pages."
            },
            {
                question: "Which property is used to change the background color?",
                options: ["background-color", "color", "bgcolor", "background"],
                answer: "background-color",
                difficulty: "Easy",
                explanation: "The background-color property is used to set the background color of an element."
            }
        ],
        'machine learning': [
            {
                question: "What is supervised learning?",
                options: ["Learning from labeled data", "Learning from unlabeled data", "Learning through rewards", "Learning from a teacher"],
                answer: "Learning from labeled data",
                difficulty: "Medium",
                explanation: "Supervised learning uses labeled data to train models that can make predictions on new, unseen data."
            },
            {
                question: "What is the purpose of a confusion matrix?",
                options: ["Evaluate model performance", "Confuse the AI", "Visualize data", "Create datasets"],
                answer: "Evaluate model performance",
                difficulty: "Hard",
                explanation: "A confusion matrix is a table used to evaluate the performance of a classification model."
            }
        ],
        'ai': [
            {
                question: "What is Artificial Intelligence?",
                options: ["Simulating human intelligence", "Creating human-like robots", "Programming computers", "Web development"],
                answer: "Simulating human intelligence",
                difficulty: "Medium",
                explanation: "AI is the simulation of human intelligence processes by computer systems."
            }
        ],
        'databases': [
            {
                question: "What is SQL?",
                options: ["Structured Query Language", "Simple Query Language", "Standard Query Language", "System Query Language"],
                answer: "Structured Query Language",
                difficulty: "Easy",
                explanation: "SQL is a standardized programming language used for managing and querying relational databases."
            }
        ]
    };

    // Find matching topic
    for (const [key, questions] of Object.entries(questionBanks)) {
        if (topicLower.includes(key) || key.includes(topicLower)) {
            if (difficulty && difficulty !== 'Mixed') {
                const filtered = questions.filter(q => q.difficulty === difficulty);
                if (filtered.length > 0) return filtered;
            }
            return questions;
        }
    }

    // Return generic but meaningful questions
    return generateGenericQuestions(topic, difficulty);
};

/**
 * Generate generic but meaningful questions
 */
const generateGenericQuestions = (topic, difficulty = 'Medium') => {
    const diff = difficulty === 'Mixed' ? 'Medium' : difficulty;
    
    return [
        {
            question: `What is the main purpose of ${topic}?`,
            options: [
                `To understand ${topic} fundamentals`,
                `To apply ${topic} in practice`,
                `To master ${topic} techniques`,
                `To innovate in ${topic}`
            ],
            answer: `To understand ${topic} fundamentals`,
            difficulty: "Easy",
            explanation: `Understanding the fundamentals of ${topic} is essential for mastery.`
        },
        {
            question: `What is a key concept in ${topic}?`,
            options: [
                `Core principles of ${topic}`,
                `Basic ${topic} operations`,
                `Advanced ${topic} methods`,
                `${topic} best practices`
            ],
            answer: `Core principles of ${topic}`,
            difficulty: "Medium",
            explanation: `Core principles form the foundation of ${topic}.`
        },
        {
            question: `What is a common application of ${topic}?`,
            options: [
                `Real-world ${topic} implementations`,
                `Theoretical ${topic} research`,
                `Academic ${topic} studies`,
                `Experimental ${topic} projects`
            ],
            answer: `Real-world ${topic} implementations`,
            difficulty: "Medium",
            explanation: `${topic} has numerous real-world applications across various domains.`
        }
    ];
};

const getRandomDifficulty = () => {
    const difficulties = ['Easy', 'Medium', 'Hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
};

const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

// Default export
export default {
    generateQuiz,
    generateMockQuiz,
    getRateLimitStatus,
    isApiAvailable
};