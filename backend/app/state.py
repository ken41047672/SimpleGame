from .src.character import Character
from .src.Curse.basecurse import BaseCurse
from .src.Curse.strongbody import curse_strongbody

import os
import json

CURSE_JSON_FOLDER = "./app/db/"

curse_pool = dict()

for curse_json in os.listdir(CURSE_JSON_FOLDER):
    json_path = os.path.join(CURSE_JSON_FOLDER, curse_json)
    with open(json_path, 'r', encoding='utf-8') as f:
        curse = json.load(f)    
        curse_pool[curse['name']] = curse
    #print("State.py debug : ", curse_pool)

        
        
        
        
user_character = Character(
    attack_type= "melee",
    curse_list= [ 
        curse_strongbody(curse_pool["strongbody"]), 
        None, 
        None, 
        None
    ],
    uuid = "000"
)
user_character.attack_damage = 5



character_pool = [
    Character("melee", [], "111"),
    Character("magic", [], "222"),
    Character("range", [], "333")
]




battle_sessions = {}


