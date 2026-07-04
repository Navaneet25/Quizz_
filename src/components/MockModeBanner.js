import React from 'react';
import { isApiAvailable } from '../services/openai';

const MockModeBanner = () => {
    const apiAvailable = isApiAvailable();
    
    if (apiAvailable) return null;
    
    return (
        <div style={{
            background: '#fefcbf',
            borderBottom: '2px solid #ed8936',
            padding: '10px 20px',
            textAlign: 'center',
            color: '#744210',
            fontSize: '0.9rem'
        }}>
            <span style={{ marginRight: '8px' }}>🔧</span>
            <strong>Mock Mode:</strong> Running with sample questions. 
            Add a valid OpenAI API key to generate real questions.
        </div>
    );
};

export default MockModeBanner;