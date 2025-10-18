from fastapi import Depends, File, Form, HTTPException, Header, UploadFile,status
from Database.connection import connect_databse
from sqlalchemy.orm import Session
from Models.Users import Users
from Models.Department import Department
from Utils.jwt_handler import verify_token
from Utils.cloudinary_uploader import upload_user_profile_image

def add_departement(
    dept_name:str=Form(...),
    description:str=Form(...),
    profile_picture: UploadFile = Form(...),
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
    
    user_id = payload["sub"]
    
    found_user=db.query(Users).filter(Users.user_id==user_id , Users.role=="administrative").first()
    if not found_user:
        raise HTTPException(status.HTTP_403_FORBIDDEN,detail="you are not allwoed to come here")
    
    image_url=upload_user_profile_image(profile_picture)
    
    new_department=Department(
    dept_name=dept_name,
    description=description,
    profile_picture =image_url
    )
    db.add(new_department)
    db.commit()
    db.refresh(new_department)
    return{"message":"department added succesfully"}


def fetch_department(authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    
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
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="dont come here")
    
    found_departments=db.query(Department).all()
        
    return[
        {   "id":dept.id,
            "department_name":dept.dept_name,
            "created_at":dept.created_at,
            "description":dept.description,
            "profile_picture":dept.profile_picture,
        }
        for dept in found_departments
    ]    
    
def fetch_single_department(id:int,authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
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
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="dont come here")
    
    found_department=db.query(Department).filter(Department.id==id).first()
    
    return{
            "id":found_department.id,
            "department_name":found_department.dept_name,
            "created_at":found_department.created_at,
            "description":found_department.description,
            "profile_picture":found_department.profile_picture,
        
    }