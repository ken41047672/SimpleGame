from pydantic import BaseModel
from app.state import user_character, curse_pool
from fastapi import APIRouter


ChooseCurseScene_router = APIRouter()



class CurseUpdate(BaseModel):
    slot_id: int
    curse: dict 

@ChooseCurseScene_router.get("/curse")
def get_curse_pool():
    return [c for c in curse_pool]

@ChooseCurseScene_router.post("/curse/update")
def update_curse(data: CurseUpdate):

    user_character.curse_list[data.slot_id] = data.curse
    return {
        "status": "ok",
        "curse_list": user_character.curse_list
    }