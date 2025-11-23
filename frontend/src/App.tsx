import React, { useState, useEffect } from 'react'
import './App.css'
import { getCurrentUser, windowsAuth, User, getUserCoupons, Coupon } from './api'
import CouponManager from './CouponManager'
import './CouponManager.css'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken')
    if (token) {
      // Validate token with backend
      getCurrentUser(token)
        .then(userData => {
          setUser(userData)
          // Fetch user's coupons if not a coupon manager
          if (!userData.is_coupon_manager) {
            return getUserCoupons(token)
              .then(couponData => {
                setCoupons(couponData)
              })
          }
        })
        .catch(err => {
          console.error('Failed to fetch user:', err)
          localStorage.removeItem('authToken')
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const handleWindowsLogin = async () => {
    try {
      const response = await windowsAuth()
      if (response.authenticated) {
        // In a real implementation, you would get a proper token from Windows auth
        // For now, we'll simulate authentication
        const demoUser: User = {
          id: 1,
          username: response.username || 'windows_user',
          email: 'windows_user@company.com',
          full_name: 'Windows Authenticated User'
        }
        setUser(demoUser)
        localStorage.setItem('authToken', 'windows-demo-token')
        
        // Fetch user's coupons
        setCoupons([])
      } else {
        setError('Windows authentication failed or not available')
      }
    } catch (err) {
      setError('Failed to authenticate with Windows')
      console.error('Windows auth error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    setCoupons([])
    localStorage.removeItem('authToken')
  }

  const handleUserProfile = () => {
    // In a real app, this would navigate to the user profile page
    alert(`User Profile:\nUsername: ${user?.username}\nFull Name: ${user?.full_name}\nEmail: ${user?.email}`)
  }

  if (loading) {
    return <div className="app">Loading...</div>
  }

  // If user is a coupon manager, show the coupon management panel
  if (user && user.is_coupon_manager) {
    const token = localStorage.getItem('authToken') || ''
    return <CouponManager token={token} onLogout={handleLogout} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Company Website</h1>
        {user ? (
          <div className="user-info">
            <button className="user-profile-btn" onClick={handleUserProfile}>
              {user.username}
            </button>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div className="login-section">
            <button onClick={handleWindowsLogin}>Windows Login</button>
            {error && <p className="error">{error}</p>}
          </div>
        )}
      </header>
      
      <main className="app-main">
        <section className="hero">
          <h2>Welcome to Our Company</h2>
          <p>Your trusted partner for business solutions.</p>
        </section>
        
        {/* Navigation Links Section */}
        <section className="navigation-links">
          <h3>Available Features</h3>
          <div className="links-grid">
            <div className="link-card">
              <h4>User Authentication</h4>
              <ul>
                <li><a href="#" onClick={handleWindowsLogin}>Windows Login</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Logout</a></li>
              </ul>
            </div>
            
            <div className="link-card">
              <h4>User Profile</h4>
              <ul>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleUserProfile(); }}>View Profile</a></li>
              </ul>
            </div>
            
            <div className="link-card">
              <h4>Coupons</h4>
              <ul>
                <li><a href="#" onClick={(e) => { e.preventDefault(); alert('Your coupons are displayed below'); }}>View My Coupons</a></li>
              </ul>
            </div>
            
            <div className="link-card">
              <h4>Admin Functions</h4>
              <ul>
                <li><a href="#" onClick={(e) => { 
                  e.preventDefault(); 
                  // Simulate switching to coupon manager view
                  const managerUser: User = {
                    id: 2,
                    username: 'couponmanager',
                    email: 'manager@company.com',
                    full_name: 'Coupon Manager',
                    is_coupon_manager: true
                  };
                  setUser(managerUser);
                }}>Coupon Management Panel</a></li>
              </ul>
            </div>
          </div>
        </section>
        
        {user && (
          <section className="user-dashboard">
            <h3>User Dashboard</h3>
            <div className="user-details">
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Name:</strong> {user.full_name}</p>
              {user.is_coupon_manager && <p><strong>Role:</strong> Coupon Manager</p>}
            </div>
            
            <div className="coupons-section">
              <h4>My Coupons</h4>
              {coupons.length > 0 ? (
                <div className="coupons-list">
                  {coupons.map(coupon => (
                    <div key={coupon.id} className="coupon-card">
                      <h5>{coupon.code}</h5>
                      <p>{coupon.description}</p>
                      <p><strong>Discount:</strong> {coupon.discount_percent}%</p>
                      {coupon.expiration_date && <p><strong>Expires:</strong> {coupon.expiration_date}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p>You don't have any coupons assigned yet.</p>
              )}
            </div>
          </section>
        )}
      </main>
      
      <footer className="app-footer">
        <p>&copy; 2025 Company Name. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App