"""
MongoDB models for Kavach AI user sessions and persistence.
Stores user login history, session data, and achievements.
"""

import logging
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from backend.config import EnvConfig

logger = logging.getLogger(__name__)

client: Optional[AsyncIOMotorClient] = None
db: Optional[AsyncIOMotorDatabase] = None


class UserSessionModel(BaseModel):
    """MongoDB model for user login sessions."""
    email: str
    username: str
    user_id: int
    login_time: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    session_active: bool = True
    
    class Config:
        arbitrary_types_allowed = True


class UserAchievementModel(BaseModel):
    """MongoDB model for user achievements."""
    user_id: int
    email: str
    badge_id: str
    title: str
    description: str
    icon: str
    earned_at: datetime = Field(default_factory=datetime.utcnow)
    points: int = 0
    
    class Config:
        arbitrary_types_allowed = True


class UserProgressModel(BaseModel):
    """MongoDB model for user learning progress."""
    user_id: int
    email: str
    simulations_attempted: int = 0
    simulations_passed: int = 0
    total_scams_detected: int = 0
    security_score: float = 50.0
    total_xp: int = 0
    level: int = 1
    last_updated: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        arbitrary_types_allowed = True


async def init_mongodb():
    """Initialize MongoDB connection."""
    global client, db
    
    if not EnvConfig.MONGODB_URI:
        return False
    
    try:
        temp_client = AsyncIOMotorClient(
            EnvConfig.MONGODB_URI,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=5000,
        )
        temp_db = temp_client[EnvConfig.MONGODB_DATABASE]
        
        # Verify connectivity first before creating indexes or publishing globals
        await temp_db.command("ping")
        
        await temp_db.user_sessions.create_index("email", unique=True, sparse=True)
        await temp_db.user_sessions.create_index("login_time")
        
        await temp_db.user_achievements.create_index("user_id")
        await temp_db.user_achievements.create_index("email")
        await temp_db.user_achievements.create_index("earned_at")
        
        await temp_db.user_progress.create_index("user_id", unique=True)
        await temp_db.user_progress.create_index("email")
        
        client = temp_client
        db = temp_db
        logger.info("MongoDB connection successful")
        return True
    except Exception as e:
        client = None
        db = None
        logger.warning(f"MongoDB connection skipped/failed (falling back to SQLite): {e}")
        return False


async def save_user_session(session_data: UserSessionModel):
    """Save or update user login session."""
    if db is None:
        return False
    
    try:
        await db.user_sessions.update_one(
            {"email": session_data.email},
            {
                "$set": session_data.dict(),
                "$inc": {"login_count": 1}
            },
            upsert=True
        )
        return True
    except Exception as e:
        logger.warning(f"Error saving session to MongoDB: {e}")
        return False


async def get_user_sessions(email: str) -> List[dict]:
    """Retrieve all login sessions for a user."""
    if db is None:
        return []
    
    try:
        sessions = await db.user_sessions.find({"email": email}).to_list(None)
        return sessions
    except Exception as e:
        logger.warning(f"Error retrieving sessions from MongoDB: {e}")
        return []


async def save_user_achievement(achievement: UserAchievementModel):
    """Save user achievement."""
    if db is None:
        return False
    
    try:
        await db.user_achievements.insert_one(achievement.dict())
        return True
    except Exception as e:
        logger.warning(f"Error saving achievement to MongoDB: {e}")
        return False


async def get_user_achievements(user_id: int) -> List[dict]:
    """Retrieve all achievements for a user."""
    if db is None:
        return []
    
    try:
        achievements = await db.user_achievements.find(
            {"user_id": user_id}
        ).sort("earned_at", -1).to_list(None)
        return achievements
    except Exception as e:
        logger.warning(f"Error retrieving achievements from MongoDB: {e}")
        return []


async def save_user_progress(progress: UserProgressModel):
    """Save or update user progress."""
    if db is None:
        return False
    
    try:
        await db.user_progress.update_one(
            {"user_id": progress.user_id},
            {"$set": progress.dict()},
            upsert=True
        )
        return True
    except Exception as e:
        logger.warning(f"Error saving progress to MongoDB: {e}")
        return False


async def get_user_progress(user_id: int) -> Optional[dict]:
    """Retrieve user progress."""
    if db is None:
        return None
    
    try:
        progress = await db.user_progress.find_one({"user_id": user_id})
        return progress
    except Exception as e:
        logger.warning(f"Error retrieving progress from MongoDB: {e}")
        return None


async def close_mongodb():
    """Close MongoDB connection."""
    global client, db
    if client is not None:
        client.close()
        client = None
        db = None
        logger.info("MongoDB connection closed")
