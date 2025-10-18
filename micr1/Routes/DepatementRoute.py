from requests import Session
from Controllers.DepartmentController import add_departement,fetch_department,fetch_single_department

from fastapi import APIRouter, Depends, File, Form, Header, UploadFile

from Database.connection import connect_databse

router=APIRouter()


@router.post("/add_a_department")
def add_department_as_an_admin(dept_name:str=Form(...),
    description:str=Form(...),
    profile_picture: UploadFile = Form(...),
    authorization: str | None = Header(None),
    db:Session=Depends(connect_databse)):
    
    return add_departement(dept_name,description,profile_picture,authorization,db)


@router.get("/fetch_all_departments")
def fetch_department_as_admin(authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return fetch_department(authorization,db)

@router.get("/fetch_single_department/{id}")
def fetch_single_department_as_admin(id:int,authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return fetch_single_department(id,authorization,db)