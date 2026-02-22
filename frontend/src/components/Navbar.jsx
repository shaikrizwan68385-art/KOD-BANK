const Navbar = ({ user, onLogout }) => {
    return (
        <nav className="animate-fade-in">
            <div className="logo">KOD BANK</div>
            <div className="nav-links">
                {user ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                            Welcome, <strong style={{ color: 'white' }}>{user.fullName}</strong>
                        </span>
                        <button onClick={onLogout} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                            Logout
                        </button>
                    </div>
                ) : (
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Secure Banking for Everyone</span>
                )}
            </div>
        </nav>
    )
}

export default Navbar
