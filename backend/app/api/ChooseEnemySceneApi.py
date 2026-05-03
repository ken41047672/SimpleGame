from copy import deepcopy
from app.state import character_pool 
from fastapi import APIRouter


ChooseEnemyScene_router = APIRouter()



@ChooseEnemyScene_router.get("/get_some_enemy")
def get_some_enemy():
    enemy_list = deepcopy(character_pool)
    pkt = []
    for enemy in enemy_list:
        pkt.append(enemy.to_dict())

    return pkt
