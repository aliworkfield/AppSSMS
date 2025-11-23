from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class User(BaseModel):
    id: Optional[int] = None
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    disabled: Optional[bool] = False
    is_coupon_manager: Optional[bool] = False
    created_at: Optional[datetime] = None

class UserInDB(User):
    hashed_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class Coupon(BaseModel):
    id: Optional[int] = None
    code: str
    description: Optional[str] = None
    discount_percent: float
    expiration_date: Optional[str] = None
    is_active: Optional[bool] = True