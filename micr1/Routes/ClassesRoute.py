from fastapi import APIRouter, Depends, File, Form,Header, UploadFile
from sqlalchemy.orm import Session
from Database.connection import connect_databse
from Controllers.ClassesController import add_class_to_department
router=APIRouter()

@router.post("/add_class")
def add_class_to_department_as_admin(name:str =Form(...),
    capacity : int =Form(...),
    profile_picture: UploadFile = File(...),
    description : str = Form(...),
    department_id:int=Form(...),
    authorization: str | None = Header(None),
    db:Session=Depends(connect_databse)):
    
    return add_class_to_department(name,capacity,profile_picture,description,department_id,authorization,db)