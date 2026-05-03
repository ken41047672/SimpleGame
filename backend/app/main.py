from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware



from app.state import user_character, curse_pool, character_pool
from app.api.ChooseCurseSceneApi import ChooseCurseScene_router
from app.api.CharacterSceneApi import CharacterScene_router
from app.api.ChooseEnemySceneApi import ChooseEnemyScene_router
from app.api.BattleSceneApi import BattleScene_router

app = FastAPI()
app.include_router(CharacterScene_router)
app.include_router(ChooseCurseScene_router)
app.include_router(ChooseEnemyScene_router)
app.include_router(BattleScene_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


