from Schemas.messageschema import messages
from fastapi import Depends, HTTPException, Header,APIRouter
from Schemas.messageschema import messages
from Database.connection import connect_databse
from sqlalchemy.orm import Session
from Utils.jwt_handler import verify_token
from Models.Users import Users
from Models.Message import Message
from Controller.message_controller import send_message, fetch_messages


router=APIRouter()

@router.post("/send_message_users")
def send_message_users(data:messages, authorization: str | None = Header(None),db: Session = Depends(connect_databse)):
    return send_message(data,authorization,db)

@router.get("/fetch_messages")
def get_messages(authorization: str | None = Header(None), db: Session = Depends(connect_databse)):
    return fetch_messages(authorization, db)