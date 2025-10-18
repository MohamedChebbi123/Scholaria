from sqlalchemy import String,Column,Integer,Date,Text,func,Boolean
from Database.connection import Base

class Users(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(50), nullable=True)
    last_name = Column(String(50), nullable=True)
    country = Column(String(50), nullable=True)
    email = Column(String(255), unique=True, nullable=True)
    phone_number = Column(String(20), unique=True, nullable=True)
    age = Column(Integer, nullable=True)
    isverified= Column(String,nullable=True,default=True)
    password_hashed = Column(String(500), nullable=True)
    subject=Column(String(200), nullable=True)
    profile_picture = Column(String(500), nullable=True)
    joined_at = Column(Date, server_default=func.now())
    bio = Column(Text, nullable=True)
    role = Column(String, nullable=True)
    speciality=Column(String,nullable=True)
    department=Column(String(200),nullable=True)
    class_name=Column(String(200),nullable=True)
    
    
    
    
    