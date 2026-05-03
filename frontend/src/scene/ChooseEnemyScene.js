// import * as Phaser from "phaser";
// import BaseScene from "./BaseScene";
// import meleeImg from "../assets/0.png";
// import magicImg from "../assets/1.png";
// import rangeImg from "../assets/2.png";

// export default class ChooseEnemyScene extends BaseScene {
//     constructor() {
//         super("ChooseEnemyScene");
//     }

//     preload() {
//         this.load.image("melee", meleeImg);
//         this.load.image("magic", magicImg);
//         this.load.image("range", rangeImg);
//     }

//     async create() {
//         this.createNavBar("ChooseEnemyScene");

//         const char = await fetch("http://127.0.0.1:8000/character");
//         this.user_character = await char.json();
//         this.user_character_uuid = this.user_character.uuid;

//         this.add.text(250, 20, "CHOOSE ENEMY", {
//             fontSize: "28px",
//             color: "#ffffff"
//         });

//         const res = await fetch("http://127.0.0.1:8000/get_some_enemy");
//         this.enemyList = await res.json();

//         //console.log("enemyList:", this.enemyList);

//         this.drawEnemyRows();
//     }

//     drawEnemyRows() {
//         const startX = 20;
//         const startY = 70;
//         const rowH = 72;

//         this.enemyList.forEach((enemy, i) => {
//             const y = startY + i * rowH;

//             // row background
//             const rowBg = this.add.rectangle(400, y + 28, 760, 60, 0x222222)
//                 .setStrokeStyle(2, 0xffffff);

//             // role image
//             const roleKey = enemy.attack_type; // melee / magic / range
//             const roleImg = this.add.image(70, y + 28, roleKey)
//                 .setScale(0.22);

//             // enemy name
//             const nameText = this.add.text(120, y + 10, enemy.name || `Enemy ${i + 1}`, {
//                 fontSize: "18px",
//                 color: "#ffffff"
//             });

//             // curse boxes (4)
//             const curses = enemy.curse_list || [];
//             for (let j = 0; j < 4; j++) {
//                 const curse = curses[j];
//                 const boxX = 260 + j * 105;

//                 const curseBox = this.add.rectangle(boxX, y + 28, 95, 42, 0x333333)
//                     .setStrokeStyle(2, 0xffffff);

//                 const curseName = curse?.name || "-";
//                 this.add.text(boxX, y + 28, curseName, {
//                     fontSize: "12px",
//                     color: "#ffffff",
//                     align: "center",
//                     wordWrap: { width: 90 }
//                 }).setOrigin(0.5);
//             }

//             // battle button
//             const battleBtn = this.add.text(690, y + 28, "Battle", {
//                 fontSize: "18px",
//                 color: "#ffffff",
//                 backgroundColor: "#0066cc",
//                 padding: { x: 14, y: 8 }
//             })
//             .setOrigin(0.5)
//             .setInteractive({ useHandCursor: true });


//             //console.log("User Character : ", this.user_character );
//             //console.log("Enemy : ", enemy);



//             battleBtn.on("pointerdown", async () => {
//                 const res = await fetch("http://127.0.0.1:8000/battle/start", {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json"
//                     },
//                     body: JSON.stringify({
//                         user_character_uuid: this.user_character_uuid,
//                         enemy_character_uuid: enemy.uuid
//                     })
//                 });

//                 const battleData = await res.json();

//                 this.scene.start("BattleScene", {
//                     battle_id: battleData.battle_id,
//                     initial_state: battleData
//                 });
//             });
//         });
//     }
// }

import * as Phaser from "phaser";
import BaseScene from "./BaseScene";
import meleeImg from "../assets/0.png";
import magicImg from "../assets/1.png";
import rangeImg from "../assets/2.png";

export default class ChooseEnemyScene extends BaseScene {
    constructor() {
        super("ChooseEnemyScene");
    }

    preload() {
        this.load.image("melee", meleeImg);
        this.load.image("magic", magicImg);
        this.load.image("range", rangeImg);
    }

    async create() {
        // 取得當前畫面的寬度與高度
        const { width, height } = this.cameras.main;

        this.createNavBar("ChooseEnemyScene");

        const char = await fetch("http://127.0.0.1:8000/character");
        this.user_character = await char.json();
        this.user_character_uuid = this.user_character.uuid;

        // 標題改為水平置中
        this.add.text(width * 0.5, height * 0.05, "CHOOSE ENEMY", {
            fontSize: `${Math.round(width * 0.035)}px`,
            color: "#ffffff"
        }).setOrigin(0.5, 0);

        const res = await fetch("http://127.0.0.1:8000/get_some_enemy");
        this.enemyList = await res.json();

        this.drawEnemyRows();
    }

    drawEnemyRows() {
        const { width, height } = this.cameras.main;

        // 設定起始高度與列高（比例化）
        const startY = height * 0.15;
        const rowH = height * 0.13;

        this.enemyList.forEach((enemy, i) => {
            const y = startY + i * rowH;

            // 1️⃣ 背景列 (寬度佔螢幕 95%，置中)
            const rowBg = this.add.rectangle(width * 0.5, y + (rowH * 0.4), width * 0.95, rowH * 0.8, 0x222222)
                .setStrokeStyle(2, 0xffffff);

            // 2️⃣ 職業圖示 (靠左 8% 處)
            const roleKey = enemy.attack_type;
            const roleImg = this.add.image(width * 0.08, y + (rowH * 0.4), roleKey)
                .setScale(width * 0.0003); // 縮放比例也隨寬度調整

            // 3️⃣ 敵人名稱 (靠左 15% 處)
            const nameText = this.add.text(width * 0.15, y + (rowH * 0.15), enemy.name || `Enemy ${i + 1}`, {
                fontSize: `${Math.round(width * 0.022)}px`,
                color: "#ffffff"
            });

            // 4️⃣ 詛咒格子 (動態計算間距)
            const curses = enemy.curse_list || [];
            const curseStartX = width * 0.32; // 從 32% 寬度處開始排
            const curseGap = width * 0.13;   // 每個格子間距 13%

            for (let j = 0; j < 4; j++) {
                const curse = curses[j];
                const boxX = curseStartX + j * curseGap;

                const curseBox = this.add.rectangle(boxX, y + (rowH * 0.4), width * 0.12, rowH * 0.6, 0x333333)
                    .setStrokeStyle(2, 0xffffff);

                const curseName = curse?.name || "-";
                this.add.text(boxX, y + (rowH * 0.4), curseName, {
                    fontSize: `${Math.round(width * 0.015)}px`,
                    color: "#ffffff",
                    align: "center",
                    wordWrap: { width: width * 0.11 }
                }).setOrigin(0.5);
            }

            // 5️⃣ 戰鬥按鈕 (靠右 90% 處)
            const battleBtn = this.add.text(width * 0.9, y + (rowH * 0.4), "Battle", {
                fontSize: `${Math.round(width * 0.02)}px`,
                color: "#ffffff",
                backgroundColor: "#0066cc",
                padding: { x: width * 0.015, y: height * 0.01 }
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

            battleBtn.on("pointerdown", async () => {
                const res = await fetch("http://127.0.0.1:8000/battle/start", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        user_character_uuid: this.user_character_uuid,
                        enemy_character_uuid: enemy.uuid
                    })
                });

                const battleData = await res.json();

                this.scene.start("BattleScene", {
                    battle_id: battleData.battle_id,
                    initial_state: battleData
                });
            });
        });
    }
}