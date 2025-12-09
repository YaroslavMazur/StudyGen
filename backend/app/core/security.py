from datetime import datetime, timedelta
from typing import Optional
from hashlib import sha256
from jose import JWTError, jwt
from passlib.context import CryptContext
from .config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _hash_password_for_bcrypt(password: str) -> str:
    """Hash password with SHA256 first to handle passwords > 72 bytes"""
    # SHA256 produces a 64-character hex string (32 bytes), well within bcrypt's 72-byte limit
    return sha256(password.encode()).hexdigest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash"""
    # Hash the plain password with SHA256 before bcrypt verification
    hashed_plain = _hash_password_for_bcrypt(plain_password)
    try:
        return pwd_context.verify(hashed_plain, hashed_password)
    except ValueError as e:
        # Handle corrupted/invalid bcrypt hashes
        print(f"Password verification error: {e}")
        return False


def get_password_hash(password: str) -> str:
    """Hash a password"""
    # First hash with SHA256 to handle any password length
    hashed_password = _hash_password_for_bcrypt(password)
    # Then use bcrypt on the SHA256 hash
    return pwd_context.hash(hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Decode a JWT access token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None
