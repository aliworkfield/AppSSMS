import React, { useState, useEffect } from 'react';
import { getAllCoupons, createCoupon, Coupon } from './api';

interface CouponManagerProps {
  token: string;
  onLogout: () => void;
}

const CouponManager: React.FC<CouponManagerProps> = ({ token, onLogout }) => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Form state
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [expirationDate, setExpirationDate] = useState('');

  useEffect(() => {
    fetchCoupons();
  }, [token]);

  const fetchCoupons = async () => {
    try {
      const couponData = await getAllCoupons(token);
      setCoupons(couponData);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch coupons');
      setLoading(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const newCoupon = await createCoupon(token, {
        code,
        description,
        discount_percent: discountPercent,
        expiration_date: expirationDate || undefined,
      });
      
      setCoupons([...coupons, newCoupon]);
      setShowCreateForm(false);
      // Reset form
      setCode('');
      setDescription('');
      setDiscountPercent(0);
      setExpirationDate('');
    } catch (err) {
      setError('Failed to create coupon');
    }
  };

  if (loading) {
    return <div>Loading coupons...</div>;
  }

  return (
    <div className="coupon-manager">
      <div className="manager-header">
        <h2>Coupon Management</h2>
        <div className="manager-actions">
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>
      
      {/* Navigation Links */}
      <section className="navigation-links">
        <h3>Manager Functions</h3>
        <div className="links-grid">
          <div className="link-card">
            <h4>Coupon Management</h4>
            <ul>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setShowCreateForm(!showCreateForm); }}>
                {showCreateForm ? 'Cancel Create' : 'Create New Coupon'}
              </a></li>
            </ul>
          </div>
          
          <div className="link-card">
            <h4>Navigation</h4>
            <ul>
              <li><a href="#" onClick={(e) => { e.preventDefault(); alert('This would navigate to user view in a full implementation'); }}>Back to User View</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }}>Logout</a></li>
            </ul>
          </div>
        </div>
      </section>
      
      {error && <div className="error">{error}</div>}
      
      {showCreateForm && (
        <div className="create-coupon-form">
          <h3>Create New Coupon</h3>
          <form onSubmit={handleCreateCoupon}>
            <div className="form-group">
              <label htmlFor="code">Coupon Code:</label>
              <input
                type="text"
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description:</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="discount">Discount Percentage:</label>
              <input
                type="number"
                id="discount"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                min="0"
                max="100"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="expiration">Expiration Date (optional):</label>
              <input
                type="date"
                id="expiration"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
              />
            </div>
            
            <button type="submit" className="submit-btn">Create Coupon</button>
          </form>
        </div>
      )}
      
      <div className="coupons-list">
        <h3>All Coupons</h3>
        {coupons.length > 0 ? (
          <div className="coupons-grid">
            {coupons.map(coupon => (
              <div key={coupon.id} className="coupon-card">
                <h4>{coupon.code}</h4>
                <p>{coupon.description}</p>
                <p><strong>Discount:</strong> {coupon.discount_percent}%</p>
                {coupon.expiration_date && <p><strong>Expires:</strong> {coupon.expiration_date}</p>}
                <p className={coupon.is_active ? 'active' : 'inactive'}>
                  <strong>Status:</strong> {coupon.is_active ? 'Active' : 'Inactive'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p>No coupons found.</p>
        )}
      </div>
    </div>
  );
};

export default CouponManager;