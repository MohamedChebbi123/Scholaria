from fastapi import APIRouter, Depends, File, Form, Header, UploadFile
from Controllers.UserController import UserRegistration,user_login,user_profile,edit_profile,choose_subject,fetch_users,authorize_users,choose_a_specialty,add_users
from Database.connection import connect_databse
from sqlalchemy.orm import Session
from Schemas.userlogin import userlogin
from Schemas.choose_subject_bm import choose_subject_bm
from Schemas.choose_specialty import choose_specialty


router=APIRouter()

@router.post("/user_registration")
def register_as_a_user(
    first_name: str = Form(...),
    last_name: str = Form(...),
    country: str = Form(...),
    email: str = Form(...),
    phone_number: str = Form(...),
    age: str = Form(...),
    password: str = Form(...),  
    profile_picture: UploadFile = File(...), 
    bio: str = Form(...),
    role: str = Form(...),
    db: Session = Depends(connect_databse)
):
    return  UserRegistration(
        first_name,
        last_name,
        country,
        email,
        phone_number,
        age,
        password,
        profile_picture,
        bio,
        role,
        db
    )


@router.post("/user_login")
def login_as_a_user(cred:userlogin,db:Session=Depends(connect_databse)):
    return user_login(cred,db)

@router.get("/user_profile")
def view_profile_as_a_user(authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return user_profile(authorization,db)
    

@router.put("/edit_profile")
def edit_profile_as_a_user(first_name: str=Form(...),
    last_name: str=Form(...),
    country: str=Form(...),
    email: str=Form(...),
    phone_number: str=Form(...),
    age: str=Form(...),
    profile_picture: UploadFile=Form(None),  
    bio: str=Form(...),
    db: Session = Depends(connect_databse),
    authorization: str | None = Header(None)):
    
    return edit_profile(first_name,
    last_name,
    country,
    email,
    phone_number,
    age,
    profile_picture,  
    bio,
    db,
    authorization)
    
@router.post("/choose_subject")
def choose_subject_as_a_teacher(data:choose_subject_bm,authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return choose_subject(data,authorization,db)

@router.get("/fetch_all_users")
def fetch_users_as_admin(authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return fetch_users(authorization,db)

@router.post("/authorize_users/{user_id}")
def verify_user_as_admin(user_id:int,authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return authorize_users(user_id,authorization,db)


@router.post("/choose_speciality")
def choose_speciality_as_a_student(data:choose_specialty,authorization: str | None = Header(None),db:Session=Depends(connect_databse)):
    return choose_a_specialty(data,authorization,db)


@router.post("/add_users")
def add_users_as_admin(file: UploadFile = Form(...), db: Session = Depends(connect_databse),authorization: str | None = Header(None)):
    return add_users(file,db,authorization)
    