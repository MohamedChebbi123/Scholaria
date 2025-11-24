from Models import Users
from Models import Department
from Models import Classes
from Models import Subjects
from Models import Rooms
from Models import Session
from Models import Absence
from Models import Demande
from Models import Message
from Routes import messages_routes
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from Database.connection import engine, Base
app=FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


Base.metadata.create_all(bind=engine)
app.include_router(messages_routes.router)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8005, reload=True)