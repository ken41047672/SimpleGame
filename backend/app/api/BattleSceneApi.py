
from fastapi import BackgroundTasks, APIRouter
from pydantic import BaseModel
from app.src.battle import battle_init
from app.state import battle_sessions

BattleScene_router = APIRouter()


class BattleStartRequest(BaseModel):
    user_character_uuid : str
    enemy_character_uuid : str


@BattleScene_router.post("/battle/start")
async def start_battle(req: BattleStartRequest, background_tasks: BackgroundTasks):
    return battle_init(req.user_character_uuid, req.enemy_character_uuid, background_tasks)


@BattleScene_router.get("/battle/state/{battle_id}")
def get_battle_state(battle_id: str):
    if battle_id not in battle_sessions:
        return {"error": "battle not found"}
    return battle_sessions[battle_id]
