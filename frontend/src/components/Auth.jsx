import { useState } from 'react'
import axios from 'axios'

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true)
    const [formData, setFormData] = useState({ username: '', password: '', fullName: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const axiosInstance = axios.create({
        baseURL: 'http://localhost:5000/api',
        withCredentials: true
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            if (isLogin) {
                const res = await axiosInstance.post('/login', {
                    username: formData.username,
                    password: formData.password
                })
                onLogin(res.data.user)
            } else {
                await axiosInstance.post('/register', formData)
                setIsLogin(true)
                setError('Registration successful! Please login.')
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-container">
            <div className="glass-card auth-card animate-fade-in">
                <h2 className="text-gradient" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>

                {error && (
                    <div style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        background: error.includes('successful') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: error.includes('successful') ? 'var(--success)' : 'var(--error)',
                        fontSize: '0.875rem',
                        marginBottom: '1rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="John Doe"
                                required={!isLogin}
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            />
                        </div>
                    )}
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            className="glass-input"
                            placeholder="shaik_123"
                            required
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            className="glass-input"
                            placeholder="••••••••"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                </form>

                <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-dim)' }}>
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--primary)',
                            fontWeight: '600',
                            cursor: 'pointer',
                            marginLeft: '0.5rem'
                        }}
                    >
                        {isLogin ? 'Register Now' : 'Sign In'}
                    </button>
                </p>
            </div>
        </div>
    )
}

export default Auth
