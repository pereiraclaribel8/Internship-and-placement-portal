import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const StudentLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        axios.post('http://localhost:5000/api/login/student', { username, password })
            .then(res => {
                // Save std_id for the dynamic dashboard to fetch correct records
                localStorage.setItem('std_id', res.data.std_id);
                navigate('/student/profile');
            })
            .catch(err => setError(err.response?.data?.message || 'Login failed'));
    };

    return (
        <div style={styles.container}>
            <div style={{...styles.card, borderTop: '5px solid #3498db'}}>
                <h2 style={{color: '#3498db'}}>🎓 Student Portal</h2>
                <form onSubmit={handleLogin}>
                    <input 
                        type="text" 
                        placeholder="Username / Email" 
                        style={styles.input} 
                        onChange={e => setUsername(e.target.value)} 
                        required 
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        style={styles.input} 
                        onChange={e => setPassword(e.target.value)} 
                        required 
                    />
                    {error && <p style={styles.error}>{error}</p>}
                    <button 
                        type="submit" 
                        style={{...styles.button, backgroundColor: '#3498db'}}
                    >
                        Enter Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- Styles Object ---
const styles = {
    container: { 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        backgroundColor: '#f0f2f5', 
        fontFamily: 'Arial' 
    },
    card: { 
        backgroundColor: 'white', 
        padding: '40px', 
        borderRadius: '10px', 
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)', 
        width: '350px', 
        textAlign: 'center' 
    },
    input: { 
        width: '100%', 
        padding: '12px', 
        margin: '10px 0', 
        border: '1px solid #ddd', 
        borderRadius: '5px', 
        boxSizing: 'border-box' 
    },
    button: { 
        width: '100%', 
        padding: '12px', 
        color: 'white', 
        border: 'none', 
        borderRadius: '5px', 
        cursor: 'pointer', 
        fontWeight: 'bold', 
        marginTop: '10px' 
    },
    error: { 
        color: 'red', 
        fontSize: '13px', 
        margin: '5px 0' 
    }
};

// --- Export Statement ---
export default StudentLogin;