// frontend/src/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';

// This component receives a function (onLoginSuccess) from App.js 
// to signal when the login is complete.
const LoginPage = ({ onLoginSuccess }) => {
    // State to hold user input
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e) => {
        e.preventDefault(); // Stop the form from causing a page reload
        setError('');

        // Ensure both fields are filled
        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        // 1. Send POST request to the Flask login endpoint
        axios.post('http://localhost:5000/api/login', {
            email: email,
            password: password
        })
        .then(response => {
            console.log('Login successful!', response.data);
            
            // 2. Call the success handler passed from App.js with the token
            if (response.data.access_token) {
                // The access_token is used by App.js to switch views
                onLoginSuccess(response.data.access_token); 
            }
        })
        .catch(err => {
            // 3. Handle login failure (e.g., 401 Unauthorized)
            console.error('Login failed:', err.response);
            setError('Login failed. Please check your credentials.');
        });
    };

    return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
            <h2>User Login</h2>
            <form onSubmit={handleLogin} style={{ display: 'inline-block', border: '1px solid #ccc', padding: '20px', borderRadius: '5px' }}>
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Email: (test@example.com)</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ padding: '8px' }}
                    />
                </div>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Password: (password123)</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ padding: '8px' }}
                    />
                </div>
                {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}
                <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer' }}>Log In</button>
            </form>
            <p style={{ marginTop: '20px', fontSize: 'small', color: '#aaa' }}>
                Use the default user for testing: **test@example.com / password123**
            </p>
        </div>
    );
};

export default LoginPage;