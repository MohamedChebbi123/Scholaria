from Models import Users
from Models import Department
from Models import Classes
from Models import Subjects
from Models import Rooms
from Models import Session
from Models import Absence
from Models import Demande
from Models import Message
from Models import Events
from Models import Event_association
from Models import Ratrapage
from Routes import events_route
from Routes import rartrappage_route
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

app.include_router(events_route.router)
app.include_router(rartrappage_route.router)
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8007, reload=True)