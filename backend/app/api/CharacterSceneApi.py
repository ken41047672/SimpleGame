from fastapi import APIRouter

CharacterScene_router = APIRouter()

# 假設 user_character 在別的地方（例如 models 或 main）
from app.state import user_character   # ← 依你實際路徑改
@CharacterScene_router.get("/character")
def get_character():
    return user_character.to_dict()


@CharacterScene_router.post("/update_character")
def update_character(data: dict):
    if "attack_type" in data:
        user_character.attack_type = data["attack_type"]
    return user_character.to_dict()