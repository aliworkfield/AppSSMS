from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import uvicorn
import os
from models import User, Token, TokenData, Coupon
from database import get_user, create_user, verify_password, create_coupon, get_user_coupons, get_all_coupons, assign_coupon_to_user, get_user_by_id
import jwt
from datetime import datetime, timedelta
from typing import Optional, List
import platform

app = FastAPI(title="Company Website API", version="1.0.0")

# Security scheme for bearer token
security = HTTPBearer()

# Secret key for JWT (in production, use environment variables)
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except jwt.PyJWTError:
        raise credentials_exception
    user = get_user(username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

@app.get("/")
async def root():
    return {"message": "Welcome to the Company Website API"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/users/", response_model=User)
async def register_user(username: str, email: str, full_name: str, password: str, is_coupon_manager: bool = False):
    # Check if user already exists
    existing_user = get_user(username)
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Create new user
    user = create_user(username, email, full_name, password, is_coupon_manager)
    return user

@app.post("/api/token", response_model=Token)
async def login_for_access_token(username: str, password: str):
    user = get_user(username)
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/me", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

# Coupons endpoints
@app.get("/api/coupons/me", response_model=List[Coupon])
async def get_my_coupons(current_user: User = Depends(get_current_user)):
    """Get all coupons assigned to the current user"""
    coupons = get_user_coupons(current_user.id)
    return coupons

@app.get("/api/coupons", response_model=List[Coupon])
async def get_coupons(current_user: User = Depends(get_current_user)):
    """Get all coupons (coupon managers only)"""
    if not current_user.is_coupon_manager:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions to access this resource"
        )
    
    coupons = get_all_coupons()
    return coupons

@app.post("/api/coupons", response_model=Coupon)
async def create_new_coupon(code: str, description: str, discount_percent: float, expiration_date: str = None, current_user: User = Depends(get_current_user)):
    """Create a new coupon (coupon managers only)"""
    if not current_user.is_coupon_manager:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions to access this resource"
        )
    
    coupon = create_coupon(code, description, discount_percent, expiration_date)
    return coupon

@app.post("/api/coupons/{coupon_id}/assign/{user_id}")
async def assign_coupon(coupon_id: int, user_id: int, current_user: User = Depends(get_current_user)):
    """Assign a coupon to a user (coupon managers only)"""
    if not current_user.is_coupon_manager:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions to access this resource"
        )
    
    # Check if user exists
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    success = assign_coupon_to_user(user_id, coupon_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Coupon already assigned to this user"
        )
    
    return {"message": "Coupon assigned successfully"}

# Windows Authentication endpoint (placeholder)
@app.get("/api/auth/windows")
async def windows_auth():
    # On Windows systems, you could integrate with WinAuth or similar libraries
    # This is a simplified placeholder
    if platform.system() == "Windows":
        # In a real implementation, you would validate the Windows token here
        # For now, we'll return a mock authenticated user
        return {"authenticated": True, "username": "windows_user", "message": "Windows authentication would be implemented here"}
    else:
        return {"authenticated": False, "message": "Windows authentication only available on Windows systems"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)