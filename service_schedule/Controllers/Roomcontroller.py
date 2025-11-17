from Models.Department import Department
from Models.Classes import Classes
from Database.connection import connect_databse
from Models.Classes import Classes
from Models.Department import Department
from Utils.cloudinary_uploader import upload_user_profile_image
from fastapi import Depends, File, Form, HTTPException, Header, UploadFile,status
from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload
from Models.Users import Users
from Utils.jwt_handler import verify_token
from Models.Subjects import Subjects
from Schemas.roomscrd import roomscrd
from Models.Rooms import Room
from Models.Session import Session
from Schemas.sessionsch import sessionsch

def add_rooms_to_department(
    data: roomscrd,
    id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = authorization.split(" ")[1]
    payload = verify_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    admin_id = payload["sub"]
    found_admin = db.query(Users).filter(
        Users.user_id == admin_id,
        Users.role == "administrative"
    ).first()
    if not found_admin:
        raise HTTPException(status_code=401, detail="Not authorized")
    new_room = Room(
        room_name = data.room_name,
        department_id = id,
        type = data.type
    )
    db.add(new_room)
    db.commit()
    db.refresh(new_room)
    return {
        "msg": f"Room '{new_room.room_name}' inserted successfully",
        "room_id": new_room.room_id
    }
    
def fetch_classes(data:sessionsch,authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
    
    return{
        
    }