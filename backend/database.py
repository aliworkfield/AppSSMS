import sqlite3
from typing import Optional, List
from models import User, UserInDB, Coupon
import hashlib
import os

# Database file path
DB_PATH = "app.db"

def init_db():
    """Initialize the database with tables"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT,
            full_name TEXT,
            hashed_password TEXT NOT NULL,
            disabled BOOLEAN DEFAULT 0,
            is_coupon_manager BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create coupons table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS coupons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            description TEXT,
            discount_percent REAL,
            expiration_date TIMESTAMP,
            is_active BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create user_coupons table (many-to-many relationship)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_coupons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            coupon_id INTEGER,
            used BOOLEAN DEFAULT 0,
            used_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (coupon_id) REFERENCES coupons (id)
        )
    ''')
    
    conn.commit()
    conn.close()

def get_user(username: str) -> Optional[UserInDB]:
    """Get user by username"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
    row = cursor.fetchone()
    
    conn.close()
    
    if row:
        return UserInDB(
            id=row[0],
            username=row[1],
            email=row[2],
            full_name=row[3],
            hashed_password=row[4],
            disabled=bool(row[5]),
            is_coupon_manager=bool(row[6]),
            created_at=row[7]
        )
    return None

def get_user_by_id(user_id: int) -> Optional[UserInDB]:
    """Get user by ID"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    
    conn.close()
    
    if row:
        return UserInDB(
            id=row[0],
            username=row[1],
            email=row[2],
            full_name=row[3],
            hashed_password=row[4],
            disabled=bool(row[5]),
            is_coupon_manager=bool(row[6]),
            created_at=row[7]
        )
    return None

def create_user(username: str, email: str, full_name: str, password: str, is_coupon_manager: bool = False) -> User:
    """Create a new user"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Hash the password
    hashed_password = hashlib.sha256(password.encode()).hexdigest()
    
    cursor.execute('''
        INSERT INTO users (username, email, full_name, hashed_password, is_coupon_manager)
        VALUES (?, ?, ?, ?, ?)
    ''', (username, email, full_name, hashed_password, is_coupon_manager))
    
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()
    
    return User(
        id=user_id,
        username=username,
        email=email,
        full_name=full_name,
        is_coupon_manager=is_coupon_manager,
        created_at=None  # Will be set by database
    )

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return hashlib.sha256(plain_password.encode()).hexdigest() == hashed_password

def create_coupon(code: str, description: str, discount_percent: float, expiration_date: str = None) -> Coupon:
    """Create a new coupon"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO coupons (code, description, discount_percent, expiration_date)
        VALUES (?, ?, ?, ?)
    ''', (code, description, discount_percent, expiration_date))
    
    conn.commit()
    coupon_id = cursor.lastrowid
    conn.close()
    
    return Coupon(
        id=coupon_id,
        code=code,
        description=description,
        discount_percent=discount_percent,
        expiration_date=expiration_date,
        is_active=True
    )

def get_user_coupons(user_id: int) -> List[Coupon]:
    """Get all coupons assigned to a user"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT c.id, c.code, c.description, c.discount_percent, c.expiration_date, c.is_active
        FROM coupons c
        JOIN user_coupons uc ON c.id = uc.coupon_id
        WHERE uc.user_id = ? AND c.is_active = 1
    ''', (user_id,))
    
    rows = cursor.fetchall()
    conn.close()
    
    coupons = []
    for row in rows:
        coupons.append(Coupon(
            id=row[0],
            code=row[1],
            description=row[2],
            discount_percent=row[3],
            expiration_date=row[4],
            is_active=bool(row[5])
        ))
    
    return coupons

def assign_coupon_to_user(user_id: int, coupon_id: int) -> bool:
    """Assign a coupon to a user"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO user_coupons (user_id, coupon_id)
            VALUES (?, ?)
        ''', (user_id, coupon_id))
        
        conn.commit()
        conn.close()
        return True
    except sqlite3.IntegrityError:
        conn.close()
        return False

def get_all_coupons() -> List[Coupon]:
    """Get all coupons"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, code, description, discount_percent, expiration_date, is_active
        FROM coupons
    ''')
    
    rows = cursor.fetchall()
    conn.close()
    
    coupons = []
    for row in rows:
        coupons.append(Coupon(
            id=row[0],
            code=row[1],
            description=row[2],
            discount_percent=row[3],
            expiration_date=row[4],
            is_active=bool(row[5])
        ))
    
    return coupons

# Initialize database on import
init_db()