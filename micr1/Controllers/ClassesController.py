from grpc import Status
from Database.connection import connect_databse
from Models.Classes import Classes
from Utils.cloudinary_uploader import upload_user_profile_image
from fastapi import Depends, File, Form, HTTPException, Header, UploadFile
from sqlalchemy.orm import Session
from Models.Users import Users
from Utils.jwt_handler import verify_token
def add_class_to_department( 
    name:str =Form(...),
    capacity : int =Form(...),
    profile_picture: UploadFile = File(...),
    description : str = Form(...),
    department_id:int=Form(...),
    authorization: str | None = Header(None),
    db:Session=Depends(connect_databse)):
    
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")

    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    admin_id = payload["sub"]
    
    found_admin=db.query(Users).filter(Users.user_id==admin_id,Users.role=="administrative").first()
    
    if not found_admin:
        raise HTTPException(Status.HTTP_401_UNAUTHORIZED,detail="dont come here")
    
    image_url=upload_user_profile_image(profile_picture)
    
    new_class=Classes(
        name=name,
        capacity=capacity,
        profile_picture=image_url,
        description=description,
        department_id=department_id
    )
    
    db.add(new_class)
    db.commit()
    db.refresh(new_class)
    
    return{
        "msg":"class addded succesfully"
    }
    