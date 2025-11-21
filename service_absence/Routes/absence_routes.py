from fastapi import APIRouter, Depends, Header
from Schemas.absenceshcema import absenceschema
from sqlalchemy.orm import Session
from Database.connection import connect_databse
from Controller.absence_controller import assign_absence, fetch_absence_per_class_session, fetch_absence_per_class_session_admin, fetch_absence_per_class_session_director,fetch_absence_in_session


router=APIRouter()


@router.post("/assign_absence")
async def assign_absence_professor(data:absenceschema,authorization: str | None = Header(None),db: Session = Depends(connect_databse)):
    return await assign_absence(data,authorization,db)

@router.get("/absences/class/{class_id}/session/{session_id}")
def get_absences_for_session(
    class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)
):
    return fetch_absence_per_class_session(class_id, session_id, authorization, db)

@router.get("/absences/class_for_admin/{class_id}/session/{session_id}")
def get_absence_for_session_admin(class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
    return fetch_absence_per_class_session_admin(
    class_id,
    session_id,
    authorization,
    db
)

@router.get("/absences/class_for_director/{class_id}/session/{session_id}")
def fetch_absence_per_class_session_for_director(class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
    return fetch_absence_per_class_session_director(
       class_id,session_id,authorization,db)
    
    
@router.get("/absences/class_for_student/{class_id}/session/{session_id}")
def fetch_student_absence(class_id: int,
    session_id: int,
    authorization: str | None = Header(None),
    db: Session = Depends(connect_databse)):
     return   fetch_absence_in_session(class_id,
    session_id,
    authorization,
    db)
    
