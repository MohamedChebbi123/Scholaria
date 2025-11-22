from fastapi import Depends, HTTPException, Header, UploadFile,status,Form
from Models.Session import Session
from Models.Absence import Absence
from Models.Classes import Classes
from Models.Users import Users
from Models.Subjects import Subjects
from Utils.jwt_handler import verify_token
from Utils.email_sender import send_absence_notification
from Schemas.absenceshcema import absenceschema
from Database.connection import connect_databse
from datetime import datetime
from Utils.cloudinary_uploader import upload_user_profile_image
from Models.Demande import Demande

async def assign_absence(
    data: absenceschema,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)
):

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    professor_id = payload["sub"]

    found_professor = db.query(Users).filter(
        Users.user_id == professor_id,
        Users.role == "professor"
    ).first()

    if not found_professor:
        raise HTTPException(status_code=401, detail="Not authorized")

    # Retrieve student information
    student = db.query(Users).filter(Users.user_id == data.user_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Retrieve class and session information for email
    class_info = db.query(Classes).filter(Classes.id == data.class_id).first()
    session_info = db.query(Session).filter(Session.session_id == data.session_id).first()

    new_absence = Absence(
        user_id=data.user_id,            
        class_id=data.class_id,
        session_id=data.session_id,
        is_absent=data.is_absent    
    )

    
    db.add(new_absence)
    db.commit()
    db.refresh(new_absence)

    # Send email notification if student is marked absent
    email_sent = False
    if data.is_absent and student.email:
        try:
            student_name = f"{student.first_name} {student.last_name}"
            class_name = class_info.name if class_info else "Unknown Class"
            subject_name = session_info.subject.subject_name if session_info and session_info.subject else "Unknown Subject"
            absence_date = new_absence.date.strftime("%B %d, %Y") if new_absence.date else datetime.now().strftime("%B %d, %Y")
            
            email_sent = await send_absence_notification(
                email=student.email,
                student_name=student_name,
                class_name=class_name,
                subject=subject_name,
                date=absence_date
            )
        except Exception as e:
            print(f"Failed to send absence notification: {str(e)}")

    return {
        "msg": "Absence recorded",
        "absence_id": new_absence.id,
        "user_id": new_absence.user_id,
        "student_email": student.email,
        "is_absent": new_absence.is_absent,
        "email_sent": email_sent
    }
    
    
def fetch_absence_per_class_session(
    class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)
):
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    professor_id = payload["sub"]

    found_professor = db.query(Users).filter(
        Users.user_id == professor_id,
        Users.role == "professor"
    ).first()

    if not found_professor:
        raise HTTPException(status_code=401, detail="Not authorized")
    
    session = db.query(Session).filter(
        Session.session_id == session_id,
        Session.class_id == class_id,
        Session.professor_id == professor_id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or you don't have access to it")
    
    
    absences = db.query(Absence).filter(
        Absence.class_id == class_id,
        Absence.session_id == session_id
    ).all()
    
    
    absence_list = []
    for absence in absences:
        absence_list.append({
            "absence_id": absence.id,
            "user_id": absence.user_id,
            "first_name": absence.user.first_name,
            "last_name": absence.user.last_name,
            "email": absence.user.email,
            "is_absent": absence.is_absent,
            "date": absence.date.isoformat() if absence.date else None
        })
    
    return {
        "session_id": session.session_id,
        "class_id": session.class_id,
        "class_name": session.class_.name,
        "subject": session.subject.subject_name,
        "day": session.day,
        "start_time": session.start_time,
        "end_time": session.end_time,
        "absences": absence_list,
        "total_students": len(absence_list),
        "total_absent": sum(1 for a in absences if a.is_absent)
    }
    
def fetch_absence_per_class_session_admin(
    class_id: int,
    session_id: int,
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

    found_professor = db.query(Users).filter(
        Users.user_id == admin_id,
        Users.role == "administrative"
    ).first()

    if not found_professor:
        raise HTTPException(status_code=401, detail="Not authorized")
    
    session = db.query(Session).filter(
        Session.session_id == session_id,
        Session.class_id == class_id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or you don't have access to it")
    
    
    absences = db.query(Absence).filter(
        Absence.class_id == class_id,
        Absence.session_id == session_id
    ).all()
    
    
    absence_list = []
    for absence in absences:
        absence_list.append({
            "absence_id": absence.id,
            "user_id": absence.user_id,
            "first_name": absence.user.first_name,
            "last_name": absence.user.last_name,
            "email": absence.user.email,
            "is_absent": absence.is_absent,
            "date": absence.date.isoformat() if absence.date else None
        })
    
    return {
        "session_id": session.session_id,
        "class_id": session.class_id,
        "class_name": session.class_.name,
        "subject": session.subject.subject_name,
        "day": session.day,
        "start_time": session.start_time,
        "end_time": session.end_time,
        "absences": absence_list,
        "total_students": len(absence_list),
        "total_absent": sum(1 for a in absences if a.is_absent)
    }
    
    
def fetch_absence_per_class_session_director(
    class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)
):
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    director_id = payload["sub"]

    found_director = db.query(Users).filter(
        Users.user_id == director_id,
        Users.role == "director"
    ).first()

    if not found_director:
        raise HTTPException(status_code=401, detail="Not authorized")
    
    session = db.query(Session).filter(
        Session.session_id == session_id,
        Session.class_id == class_id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or you don't have access to it")
    
    
    absences = db.query(Absence).filter(
        Absence.class_id == class_id,
        Absence.session_id == session_id
    ).all()
    
    
    absence_list = []
    for absence in absences:
        absence_list.append({
            "absence_id": absence.id,
            "user_id": absence.user_id,
            "first_name": absence.user.first_name,
            "last_name": absence.user.last_name,
            "email": absence.user.email,
            "is_absent": absence.is_absent,
            "date": absence.date.isoformat() if absence.date else None
        })
    
    return {
        "session_id": session.session_id,
        "class_id": session.class_id,
        "class_name": session.class_.name,
        "subject": session.subject.subject_name,
        "day": session.day,
        "start_time": session.start_time,
        "end_time": session.end_time,
        "absences": absence_list,
        "total_students": len(absence_list),
        "total_absent": sum(1 for a in absences if a.is_absent)
    }
    
def fetch_absence_in_session(class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    student_id = payload["sub"]

    found_student = db.query(Users).filter(
        Users.user_id == student_id,
        Users.role == "student"
    ).first()

    if not found_student:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Verify the session exists
    session = db.query(Session).filter(
        Session.session_id == session_id,
        Session.class_id == class_id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Check if student's class matches the session's class
    if found_student.class_id != class_id:
        raise HTTPException(status_code=403, detail="You are not enrolled in this class")
    
    # Fetch the absence record for this student in this session
    absence = db.query(Absence).filter(
        Absence.user_id == student_id,
        Absence.class_id == class_id,
        Absence.session_id == session_id
    ).first()
    
    if not absence:
        return {
            "session_id": session.session_id,
            "class_id": session.class_id,
            "class_name": session.class_.name,
            "subject": session.subject.subject_name,
            "professor_name": f"{session.professor.first_name} {session.professor.last_name}",
            "room_name": session.room.room_name,
            "day": session.day,
            "start_time": session.start_time,
            "end_time": session.end_time,
            "absence_status": "not_recorded",
            "is_absent": None,
            "date": None,
            "message": "Absence not yet recorded for this session"
        }
    
    return {
        "session_id": session.session_id,
        "class_id": session.class_id,
        "class_name": session.class_.name,
        "subject": session.subject.subject_name,
        "professor_name": f"{session.professor.first_name} {session.professor.last_name}",
        "room_name": session.room.room_name,
        "day": session.day,
        "start_time": session.start_time,
        "end_time": session.end_time,
        "absence_status": "recorded",
        "is_absent": absence.is_absent,
        "date": absence.date.isoformat() if absence.date else None,
        "absence_id": absence.id
    }
    
def demand_absence(
    reason: str=Form(...),
    document :UploadFile=Form(...),
    absence_id: int=Form(...),
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    student_id = payload["sub"]

    found_student = db.query(Users).filter(Users.user_id == student_id,Users.role=="student").first()
    
    if not found_student:
        raise HTTPException(status.HTTP_403_FORBIDDEN,detail="dont come here")
    
    document_url=upload_user_profile_image(document)
    
    new_demande=Demande(
         reason=reason,
         document=document_url,
         absence_id=absence_id
    )
    
    db.add(new_demande)
    db.commit()
    db.refresh(new_demande)
    return{
        "msg":"absence demanded"
    }
    
def fetch_requests( authorization: str | None = Header(None),db: Session = Depends(connect_databse)):
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    director_id = payload["sub"]

    found_director = db.query(Users).filter(Users.user_id == director_id,Users.role=="director").first()
    
    if not found_director:
        raise HTTPException(status.HTTP_403_FORBIDDEN,detail="dont come here")
    
    demandes = db.query(Demande).all()
    
    demandes_list = []
    for demande in demandes:
        absence = demande.absence
        student = absence.user
        session = absence.session
        class_info = absence.class_
        
        demandes_list.append({
            "demande_id": demande.demande_id,
            "reason": demande.reason,
            "document": demande.document,
            "is_accepted": demande.is_accepted,
            "absence_id": absence.id,
            "absence_date": absence.date.isoformat() if absence.date else None,
            "student": {
                "user_id": student.user_id,
                "first_name": student.first_name,
                "last_name": student.last_name,
                "email": student.email
            },
            "class": {
                "class_id": class_info.id,
                "class_name": class_info.name
            },
            "session": {
                "session_id": session.session_id,
                "subject": session.subject.subject_name,
                "day": session.day,
                "start_time": session.start_time,
                "end_time": session.end_time,
                "professor": f"{session.professor.first_name} {session.professor.last_name}"
            } if session else None
        })
    
    return {
        "total_requests": len(demandes_list),
        "requests": demandes_list
    }
    
    



def accept_demand(demande_id: int,authorization: str | None = Header(None),db: Session = Depends(connect_databse)):

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    director_id = payload["sub"]

    found_director = (
        db.query(Users)
        .filter(Users.user_id == director_id, Users.role == "director")
        .first()
    )

    if not found_director:
        raise HTTPException(status_code=403, detail="dont come here")

    demande = db.query(Demande).filter(Demande.demande_id == demande_id).first()
    if not demande:
        raise HTTPException(status_code=404, detail="Demande not found")

    absence = db.query(Absence).filter(Absence.id == demande.absence_id).first()
    if not absence:
        raise HTTPException(status_code=404, detail="Absence not found")

    demande.is_accepted = True
    absence.is_absent = False

    db.commit()

    return {"message": "Demande accepted and absence updated"}


def reject_demand(demande_id: int, authorization: str | None = Header(None), db: Session = Depends(connect_databse)):

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    director_id = payload["sub"]

    found_director = (
        db.query(Users)
        .filter(Users.user_id == director_id, Users.role == "director")
        .first()
    )

    if not found_director:
        raise HTTPException(status_code=403, detail="dont come here")

    demande = db.query(Demande).filter(Demande.demande_id == demande_id).first()
    if not demande:
        raise HTTPException(status_code=404, detail="Demande not found")

    # Delete the demande
    db.delete(demande)
    db.commit()

    return {"message": "Demande rejected and deleted"}
