// src/components/Footer.js
import React from 'react';
import './Footer.css';

const Footer = () => {
    const year = new Date().getFullYear();
    
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <span className="brand-icon">🧠</span>
                        <span className="brand-text">AI Quiz Generator</span>
                    </div>
                    <p className="footer-text">
                        Powered by OpenAI • Created with React
                    </p>
                    <div className="footer-links">
                        <a href="#" className="footer-link">Privacy</a>
                        <a href="#" className="footer-link">Terms</a>
                        <a href="#" className="footer-link">Support</a>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© {year} AI Quiz Generator. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;