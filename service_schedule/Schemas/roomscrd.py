from pydantic import BaseModel

class roomscrd(BaseModel):
    room_id :int
    room_name: str
    type:str
    department_id :int