from Models import Users
from Models import Department
from Models import Classes
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from Database.connection import engine, Base
from Routes import UserRoutes
from Routes import DepatementRoute
from Routes import ClassesRoute
app=FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(UserRoutes.router)
app.include_router(DepatementRoute.router)
app.include_router(ClassesRoute.router)
Base.metadata.create_all(bind=engine)