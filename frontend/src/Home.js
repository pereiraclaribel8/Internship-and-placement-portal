import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to the Internship Portal</h1>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
                <Link to="/login/admin"><button>Admin Login</button></Link>
                <Link to="/login/faculty"><button>Faculty Login</button></Link>
                <Link to="/login/student"><button>Student Login</button></Link>
            </div>
        </div>
    );
};

export default Home;