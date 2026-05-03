import * as Phaser from "phaser";

import CharacterScene from "./scene/CharacterScene";
import ChooseEnemyScene from "./scene/ChooseEnemyScene";
import BattleScene from "./scene/BattleScene";
import BaseScene from "./scene/BaseScene";
import ChooseCurseScene from "./scene/ChooseCurseScene";



const config = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    scene: [
        BaseScene,
        CharacterScene,
        ChooseEnemyScene,
        BattleScene,
        ChooseCurseScene
    ],
    initialScene: "CharacterScene"
};

const game = new Phaser.Game(config);

game.scene.start("CharacterScene");