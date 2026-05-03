from uuid import uuid4
from app.state import user_character, character_pool, battle_sessions
from fastapi import BackgroundTasks
import asyncio



def get_character_by_uuid(uuid):
    for c in character_pool:
        if c.uuid == uuid:
            return c
        
    if user_character.uuid == uuid:
        return user_character



def battle_init(user_character_uuid, enemy_character_uuid, background_tasks):
    battle_id = str(uuid4())


    user_character  = get_character_by_uuid(user_character_uuid)
    enemy_character = get_character_by_uuid(enemy_character_uuid)
    
    
    user_character.reset()
    enemy_character.reset()
    
    

    log = []

    for curses in user_character.curse_list:        
        if getattr(curses, "affect_before_battle", None):
            res = curses.affect_before_battle(user_character)
            log.append(res)
        
    for curses in enemy_character.curse_list:
        
        if getattr(curses, "affect_before_battle", None):
            log.append(curses.affect_before_battle(enemy_character))
    
    
    log.append("Battle start!")
    battle_sessions[battle_id] = {
        "battle_id": battle_id,
        "turn": 1,
        "game_over": False,
        "winner": None,
        "user_character":user_character.to_dict(),
        "enemy_character": enemy_character.to_dict(),
        "log": log 
    }
    

    background_tasks.add_task(run_battle_loop, battle_id)

    return battle_sessions[battle_id]


async def run_battle_loop(battle_id: str):
    while True:
        state = battle_sessions.get(battle_id)
        if not state:
            break

        if state["game_over"]:
            break

        battle_step(battle_id)
        await asyncio.sleep(1.0)  # 每秒一回合

def battle_step(battle_id: str):
    state = battle_sessions[battle_id]

    if state["game_over"]:
        return

    user_uuid = state["user_character"]["uuid"]
    enemy_uuid = state["enemy_character"]["uuid"]

    # ====== 這裡放你的回合邏輯 ======
    
    user  = get_character_by_uuid(user_uuid)
    enemy = get_character_by_uuid(enemy_uuid)
 
    
    user_take_damage = user.take_damage(enemy.attack_damage)
    enemy_take_damage = enemy.take_damage(user.attack_damage)
    

    state["log"].append(
        f"Turn {state['turn']}: User deals {user_take_damage}, Enemy deals {enemy_take_damage}"
    )

    
    
    
    battle_sessions[battle_id]["turn"] += 1
    battle_sessions[battle_id]["user_character"] = user.to_dict()
    battle_sessions[battle_id]["enemy_character"]= enemy.to_dict()
    
    
    if user.hp <= 0 or enemy.hp <= 0 or battle_sessions[battle_id]["turn"] > 200:
        battle_sessions[battle_id]["game_over"] = True
        if user.hp > enemy.hp:
            battle_sessions[battle_id]["winner"] = "user"
        elif enemy.hp > user.hp:
            battle_sessions[battle_id]["winner"] = "enemy"
        else:
            battle_sessions[battle_id]["winner"] = "draw"

