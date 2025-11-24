from fastapi import Depends,Form,UploadFile,HTTPException,status
from Database.connection import connect_databse
from Utils.cloudinary_uploader import upload_user_profile_image
from Utils.hasher import hash_password,verify_password
from sqlalchemy.orm import Session
from Models.Users import Users
from Schemas.userlogin import userlogin
from Utils.jwt_handler import create_token


def UserRegistration(
    first_name: str=Form(...),
    last_name: str=Form(...),
    country: str=Form(...),
    email: str=Form(...),
    phone_number: str=Form(...),
    age: str=Form(...),
    password: str=Form(...),
    profile_picture: UploadFile=Form(...),  
    bio: str=Form(...),
    role: str=Form(...),
    db: Session = Depends(connect_databse)
):
    if not first_name.strip() or not last_name.strip():
        raise HTTPException(status_code=400, detail="First name or last name should not be empty")
    if len(password) < 7:
        raise HTTPException(status_code=400, detail="Password should be at least 7 characters")
    if len(phone_number) < 8:
        raise HTTPException(status_code=400, detail="Phone number should be at least 8 digits")
    if '@' not in email or '.' not in email:
        raise HTTPException(status_code=400, detail="Enter a valid email")

    hashed_password = hash_password(password)
    image_url = upload_user_profile_image(profile_picture)
    new_user = Users(
        first_name=first_name,
        last_name=last_name,
        country=country,
        email=email,
        phone_number=phone_number,
        age=age,
        password_hashed=hashed_password,
        profile_picture=image_url,
        bio=bio,
        role=role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"msg": "User registered successfully", "user_id": new_user.user_id}


def user_login(cred:userlogin,db:Session=Depends(connect_databse)):
    found_user=db.query(Users).filter(Users.email==cred.email).first()
    
    if not found_user :
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="email not found")
    
    if not verify_password(cred.password, found_user.password_hashed):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="email not found")
    
    payload = {"sub": str(found_user.user_id), "role": found_user.role,"verification":found_user.isverified}
    token = create_token(payload)
    print(token)
    print(found_user.role)
    print(found_user.isverified)
    
    return {
        "token": token,
        "token_type": "bearer",
        "role": found_user.role,
        "verification" : found_user.isverified,
        "message": f"{found_user.role} logged in successfully"
    }
    

def change_password(
    old_password: str = Form(...),
    new_password: str = Form(...),
    authorization: str = None,
    db: Session = Depends(connect_databse)
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    token = authorization.split(" ")[1]
    
    # Import jwt_handler for token verification
    from Utils.jwt_handler import verify_token
    payload = verify_token(token)
    
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    user_id = payload["sub"]
    
    # Find the user
    found_user = db.query(Users).filter(Users.user_id == user_id).first()
    
    if not found_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Verify old password
    if not verify_password(old_password, found_user.password_hashed):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    # Validate new password
    if len(new_password) < 7:
        raise HTTPException(status_code=400, detail="New password must be at least 7 characters")
    
    # Hash and update password
    hashed_password = hash_password(new_password)
    found_user.password_hashed = hashed_password
    
    db.commit()
    
    return {"message": "Password changed successfully"}
    