from Models import Users
from Models import Department
from Models import Classes
from Models import Subjects
from Models import Rooms
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from Database.connection import engine, Base
from Routes import DepatementRoute
from Routes import ClassesRoute
from Routes import UsersRoute
from Routes import Roomsroute
app=FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(DepatementRoute.router)
app.include_router(ClassesRoute.router)
app.include_router(UsersRoute.router)
app.include_router(Roomsroute.router)
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)