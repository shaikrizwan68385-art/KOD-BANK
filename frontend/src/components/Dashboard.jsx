import { useState, useEffect } from 'react'
import axios from 'axios'

const Dashboard = ({ user, onOpenBroKod }) => {
    const [balance, setBalance] = useState(0)
    const [showBalance, setShowBalance] = useState(false)
    const [transferData, setTransferData] = useState({ recipientUsername: '', amount: '' })
    const [loading, setLoading] = useState(true)
    const [transferring, setTransferring] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })

    const axiosInstance = axios.create({
        baseURL: 'http://localhost:5000/api',
        withCredentials: true
    })

    const fetchBalance = async () => {
        try {
            const res = await axiosInstance.get('/balance')
            setBalance(res.data.balance)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBalance()
    }, [])

    const handleTransfer = async (e) => {
        e.preventDefault()
        setTransferring(true)
        setMessage({ text: '', type: '' })

        try {
            const res = await axiosInstance.post('/transfer', transferData)
            setMessage({ text: res.data.message, type: 'success' })
            setBalance(res.data.newBalance)
            setTransferData({ recipientUsername: '', amount: '' })
        } catch (err) {
            setMessage({ text: err.response?.data?.message || 'Transfer failed', type: 'error' })
        } finally {
            setTransferring(false)
        }
    }

    if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Synchronizing Wealth...</div>

    return (
        <div className="animate-fade-in">
            {/* BroKod Banner */}
            <div className="glass-card banner-brokod" style={{
                marginBottom: '2rem',
                background: 'linear-gradient(135deg, rgba(255, 204, 0, 0.1), rgba(2, 6, 23, 0.8))',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                overflow: 'hidden',
                position: 'relative'
            }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <h2 className="text-yellow-gradient" style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                        BroKod: Your Learning Ally at KodNest
                    </h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem', maxWidth: '600px' }}>
                        Unlock your potential with BroKod — your mentor, friend, coach, guide, and companion. Available 24/7 to support your journey.
                    </p>
                    <button onClick={onOpenBroKod} className="btn-primary" style={{ background: '#ffcc00', color: '#000' }}>
                        Chat with BroKod
                    </button>
                </div>
                <div style={{
                    fontSize: '8rem',
                    opacity: 0.1,
                    position: 'absolute',
                    right: '-20px',
                    top: '50%',
                    transform: 'translateY(-50%)'
                }}>
                    🤖
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="glass-card balance-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ color: 'var(--text-dim)', fontSize: '0.9rem', fontWeight: '500' }}>Available Balance</h3>
                        <button
                            onClick={() => setShowBalance(!showBalance)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--primary)',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontWeight: '600'
                            }}
                        >
                            {showBalance ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <div className="balance-amount">
                        {showBalance ? `$${balance.toLocaleString()}` : '••••••'}
                    </div>
                    <div style={{ color: 'var(--success)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
                        Account Active
                    </div>
                </div>

                <div className="glass-card">
                    <h3 className="text-gradient" style={{ marginBottom: '1.5rem' }}>Transfer Money</h3>

                    {message.text && (
                        <div style={{
                            padding: '0.75rem',
                            borderRadius: '8px',
                            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
                            fontSize: '0.875rem',
                            marginBottom: '1rem'
                        }}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleTransfer}>
                        <div className="form-group">
                            <label>Recipient Username</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="e.g. john_doe"
                                required
                                value={transferData.recipientUsername}
                                onChange={(e) => setTransferData({ ...transferData, recipientUsername: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Amount ($)</label>
                            <input
                                type="number"
                                className="glass-input"
                                placeholder="0.00"
                                required
                                min="0.01"
                                step="0.01"
                                value={transferData.amount}
                                onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={transferring}>
                            {transferring ? 'Processing...' : 'Send Money'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
