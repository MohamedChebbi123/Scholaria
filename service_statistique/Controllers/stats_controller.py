from fastapi import Depends, HTTPException, Header
from grpc import Status
from Database.connection import connect_databse
from sqlalchemy.orm import Session as DBSession, joinedload
from Models.Session import Session
from Models.Classes import Classes
from Models.Subjects import Subjects
from Models.Users import Users
from Models.Rooms import Room
from Utils.jwt_handler import verify_token


def fetch_sessions_for_department(department_id: int, authorization: str | None = Header(None), db: DBSession = Depends(connect_databse)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    admin_id = payload["sub"]

    # Check if user is admin
    found_admin = db.query(Users).filter(Users.user_id == admin_id, Users.role.in_(["administrative", "director"])).first()

    if not found_admin:
        raise HTTPException(status_code=403, detail="Only administrators can view event attendees")

    sessions = db.query(Session).join(
        Classes, Session.class_id == Classes.id
    ).join(
        Subjects, Session.subject_id == Subjects.subject_id
    ).join(
        Users, Session.professor_id == Users.user_id
    ).join(
        Room, Session.room_id == Room.room_id
    ).filter(
        Classes.department_id == department_id
    ).options(
        joinedload(Session.class_),
        joinedload(Session.subject),
        joinedload(Session.professor),
        joinedload(Session.room)
    ).all()

    # Format the response
    result = []
    for session in sessions:
        result.append({
            "session_id": session.session_id,
            "day": session.day,
            "start_time": session.start_time,
            "end_time": session.end_time,
            "subject_name": session.subject.subject_name,
            "room_name": session.room.room_name,
            "professor_name": f"{session.professor.first_name} {session.professor.last_name}" if session.professor.first_name and session.professor.last_name else "Unknown",
            "professor_id": session.professor.user_id,
            "class_name": session.class_.name,
            "class_id": session.class_.id
        })

    return {
        "success": True,
        "department_id": department_id,
        "total_sessions": len(result),
        "sessions": result
    }


def delete_session(session_id: int, authorization: str | None = Header(None), db: DBSession = Depends(connect_databse)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    payload = verify_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    admin_id = payload["sub"]

    # Check if user is admin
    found_admin = db.query(Users).filter(Users.user_id == admin_id, Users.role.in_(["administrative", "director"])).first()

    if not found_admin:
        raise HTTPException(status_code=403, detail="Only administrators can delete sessions")

    # Find the session
    session = db.query(Session).filter(Session.session_id == session_id).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Delete the session
    db.delete(session)
    db.commit()

    return {
        "success": True,
        "message": "Session deleted successfully",
        "session_id": session_id
    }

