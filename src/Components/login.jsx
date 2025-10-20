import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../stylings/login.css';

const Login = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        
        if (!isLogin) {
            if (!formData.name) {
                newErrors.name = 'Name is required';
            }
            if (!formData.confirmPassword) {
                newErrors.confirmPassword = 'Confirm password is required';
            } else if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        if (!validateForm()) return;
    
        try {
            const endpoint = isLogin ? "/api/login" : "/api/signup";
    
            // Prepare request body
            const bodyData = isLogin
                ? {
                    email: formData.email,
                    password: formData.password,
                  }
                : {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                  };
    
            const response = await fetch("http://localhost:3000" + endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(bodyData),
            });
    
            const data = await response.json();
    
            if (!response.ok) {
                // Handle backend error messages
                alert(data.message || "Something went wrong");
                return;
            }
    
            if (isLogin) {
                // ✅ Successful login
                console.log("Login successful!");
                localStorage.setItem("user", JSON.stringify(data.user));
    
                // (Optional) If you add JWT later:
                // localStorage.setItem("token", data.token);
    
                navigate("/dashboard");
            } else {
                // ✅ Successful signup
                console.log("Account created successfully! Please login now.");
                localStorage.setItem("user", JSON.stringify(data.user));
                navigate("/dashboard");
            }
    
        } catch (error) {
            console.error("Error:", error);
            alert("Server error. Please try again later.");
        }
    };
    

    const toggleForm = () => {
        setIsLogin(!isLogin);
        setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        });
        setErrors({});
    };

    return (
        <div className="auth-container">
            <div className="auth-grid">
                {/* Left section - Info side */}
                <div className="auth-info">
                    <h2>Welcome to EduManage 🎓</h2>
                    <p>Manage students, teachers, and records all in one place.  
                    Stay organized and productive with our smart dashboard.</p>
                    <img src="https://cdn-icons-png.freepik.com/256/17772/17772738.png?semt=ais_white_label" alt="Student management" />
                </div>

                {/* Right section - Form side */}
                <div className="auth-card">
                    <div className="auth-header">
                        <h1 className="auth-title">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h1>
                        <p className="auth-subtitle">
                            {isLogin ? 'Sign in to your account' : 'Sign up for a new account'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {!isLogin && (
                            <div className="form-group">
                                <label htmlFor="name" className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className={`form-input ${errors.name ? 'error' : ''}`}
                                    placeholder="Enter your full name"
                                />
                                {errors.name && <span className="error-message">{errors.name}</span>}
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="email" className="form-label">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className={`form-input ${errors.email ? 'error' : ''}`}
                                placeholder="Enter your email"
                            />
                            {errors.email && <span className="error-message">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className={`form-input ${errors.password ? 'error' : ''}`}
                                placeholder="Enter your password"
                            />
                            {errors.password && <span className="error-message">{errors.password}</span>}
                        </div>

                        {!isLogin && (
                            <div className="form-group">
                                <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                                    placeholder="Confirm your password"
                                />
                                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                            </div>
                        )}


                        <button type="submit" className="submit-btn">
                            {isLogin ? 'Sign In' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button type="button" onClick={toggleForm} className="toggle-btn">
                                {isLogin ? 'Sign Up' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;