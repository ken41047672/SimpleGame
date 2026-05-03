// import * as Phaser from "phaser";
// import BaseScene from "./BaseScene";
// import meleeImg from "../assets/0.png";
// import magicImg from "../assets/1.png";
// import rangeImg from "../assets/2.png";
// import CurseChooseScene from "./ChooseCurseScene";

// export default class CharacterScene extends BaseScene {
//     constructor() {
//         super("CharacterScene");
//     }

//      preload() {
//             this.load.image("melee", meleeImg);
//             this.load.image("magic", magicImg);
//             this.load.image("range", rangeImg);
//         }
        
//     async create() {
//         this.createNavBar("CharacterScene");
//         this.createcursePanel();
       
     
//         // 1️⃣ 抓後端資料
//         const res = await fetch("http://127.0.0.1:8000/character");
//         this.character = await res.json();
//         this.character_curse_list = this.character.curse_list;

//         // 2️⃣ 中間角色圖
//         this.heroSprite = this.add.image(400, 120, this.character.attack_type)
//             .setScale(0.4);

//         // 3️⃣ 攻擊模式 UI
//         this.attackTypes = ["melee", "magic", "range"];
//         this.attackBoxes = [];

//         this.attackTypes.forEach((type, i) => {
//             const x = 200 + i * 200;
//             const y = 260;

//             // 文字按鈕
//             const btn = this.add.text(x, y, type.toUpperCase(), {
//                 fontSize: "20px",
//                 color: "#ffffff",
//                 backgroundColor: "#333333",
//                 padding: { x: 20, y: 10 }
//             })
//             .setOrigin(0.5)
//             .setInteractive({ useHandCursor: true });

//             btn.on("pointerdown", async () => {
//                 await this.updateAttack(type);
//             });

//             this.attackBoxes.push({ btn, type });
//         });
//         this.updateAttackUI();

//         // 4️⃣ curse UI（4格）
//         this.curseBoxes = [];

//         for (let i = 0; i < 4; i++) {
//             const x = 150 + i * 150;
//             const y = 340;

//             const box = this.add.rectangle(x, y, 100, 60, 0x222222)
//                 .setStrokeStyle(2, 0xffffff)
//                 .setInteractive({ useHandCursor: true });

//             box.on("pointerdown", () => {

//                 const curse = this.character.curse_list[i];
//                 this.showcurseInfo(curse, i);
//             });

//             this.curseBoxes.push(box);
//         }            
//     }

//     // 🔁 更新 attack（呼叫後端）
//     async updateAttack(type) {

//         await fetch("http://127.0.0.1:8000/update_character", {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json"
//             },
//             body: JSON.stringify({
//                 attack_type: type
//             })
//         });

//         // 重新抓資料
//         const res = await fetch("http://127.0.0.1:8000/character");
//         this.character = await res.json();

//         this.updateAttackUI();
//     }
//     showcurseInfo(curse, slot_id) {
//         this.cursePanelOn = true;
//         this.cursePanel.setVisible(true);

//         this.currentSlotId = slot_id;

//         if(!curse){ 
//             this.curseName.setText("None");
//             this.curseDesc.setText("None");

//             return;
//         }
        

//         this.currentcurse = curse;



//         // 更新內容
//         this.curseName.setText(curse.name);
//         this.curseDesc.setText(curse.description);

//         // 如果 icon 有 load
//         if (this.textures.exists(curse.icon)) {
//             this.curseIcon.setTexture(curse.icon);
//         }
//     }
//     // 🎨 更新 UI（高亮 + 圖）
//     updateAttackUI() {

//         // 更新中間角色圖
//         if (this.heroSprite) {
//             this.heroSprite.setTexture(this.character.attack_type);
//         }

//         // 高亮目前 attack
//         this.attackBoxes.forEach(({ btn, type }) => {
//             if (type === this.character.attack_type) {
//                 btn.setStyle({
//                     backgroundColor: "#00aa00"
//                 });
//             } else {
//                 btn.setStyle({
//                     backgroundColor: "#333333"
//                 });
//             }
//         });
//     }

//     hideCursePanel() {
//         this.cursePanel.setVisible(false);
//         this.cursePanelOn = false;
//     }
    
//     createcursePanel() {
//         this.cursePanelOn = false;

//         const x = 400;
//         const y = 520;

//         this.cursePanel = this.add.container(0, 0).setVisible(false);

//         // 背景
//         const bg = this.add.rectangle(x, y, 500, 120, 0x111111)
//             .setStrokeStyle(2, 0xffffff);

//         // icon
//         this.curseIcon = this.add.image(x - 200, y - 20, "melee")
//             .setScale(0.2);

//         // 名稱
//         this.curseName = this.add.text(x - 150, y - 40, "Name", {
//             fontSize: "18px",
//             color: "#ffffff"
//         });

//         // 描述
//         this.curseDesc = this.add.text(x - 150, y - 10, "Description", {
//             fontSize: "14px",
//             color: "#aaaaaa",
//             wordWrap: { width: 300 }
//         });

//         // ❌ 關閉按鈕（右上角 X）
//         this.closeBtn = this.add.text(x + 240, y - 50, "X", {
//             fontSize: "20px",
//             color: "#ff4444",
//             backgroundColor: "#222222",
//             padding: { x: 6, y: 2 }
//         })
//         .setInteractive({ useHandCursor: true })
//         .setOrigin(0.5);

//         this.closeBtn.on("pointerdown", () => {
//             this.hideCursePanel();
//         });

//         // 替換按鈕
//         this.replaceBtn = this.add.text(x + 150, y + 30, "Replace", {
//             fontSize: "16px",
//             backgroundColor: "#aa0000",
//             padding: { x: 10, y: 5 },
//             color: "#ffffff"
//         })
//         .setInteractive({ useHandCursor: true })
//         .setOrigin(0.5);


//         this.replaceBtn.on("pointerdown", () => {
//             this.scene.start("ChooseCurseScene", {
//                 slot_id: this.currentSlotId,        // ⭐ 要替換哪一格
//                 current_curse: this.currentcurse,    // ⭐ 現在的 curse
//                 character_curse_list: this.character_curse_list
//             });
//         });

//         // 加入 container
//         this.cursePanel.add([
//             bg,
//             this.curseIcon,
//             this.curseName,
//             this.curseDesc,
//             this.replaceBtn,
//             this.closeBtn   
//         ]);
//     }
// }


import * as Phaser from "phaser";
import BaseScene from "./BaseScene";
import meleeImg from "../assets/0.png";
import magicImg from "../assets/1.png";
import rangeImg from "../assets/2.png";

export default class CharacterScene extends BaseScene {
    constructor() {
        super("CharacterScene");
    }

    preload() {
        this.load.image("melee", meleeImg);
        this.load.image("magic", magicImg);
        this.load.image("range", rangeImg);
    }

    async create() {
        const { width, height } = this.cameras.main;

        this.createNavBar("CharacterScene");
        this.createcursePanel();

        // 1️⃣ 抓後端資料
        const res = await fetch("http://127.0.0.1:8000/character");
        this.character = await res.json();
        this.character_curse_list = this.character.curse_list;

        // 2️⃣ 中間角色圖 (置中於上方約 20% 高度處)
        this.heroSprite = this.add.image(width * 0.5, height * 0.2, this.character.attack_type)
            .setScale(width * 0.0005); // 隨寬度縮放比例

        // 3️⃣ 攻擊模式 UI
        this.attackTypes = ["melee", "magic", "range"];
        this.attackBoxes = [];

        this.attackTypes.forEach((type, i) => {
            // 三個按鈕均勻分佈：25%, 50%, 75% 寬度
            const x = width * (0.25 + i * 0.25);
            const y = height * 0.45;

            const btn = this.add.text(x, y, type.toUpperCase(), {
                fontSize: `${Math.round(width * 0.025)}px`,
                color: "#ffffff",
                backgroundColor: "#333333",
                padding: { x: width * 0.02, y: height * 0.015 }
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

            btn.on("pointerdown", async () => {
                await this.updateAttack(type);
            });

            this.attackBoxes.push({ btn, type });
        });
        
        this.updateAttackUI();

        // 4️⃣ curse UI（4格）
        this.curseBoxes = [];
        const curseStartY = height * 0.62;
        const curseGap = width * 0.2; // 格子間距佔寬度 20%
        const curseStartX = width * 0.2; // 從 20% 處開始

        for (let i = 0; i < 4; i++) {
            const x = curseStartX + i * curseGap;
            const y = curseStartY;

            const box = this.add.rectangle(x, y, width * 0.15, height * 0.1, 0x222222)
                .setStrokeStyle(2, 0xffffff)
                .setInteractive({ useHandCursor: true });

            box.on("pointerdown", () => {
                const curse = this.character.curse_list[i];
                this.showcurseInfo(curse, i);
            });

            this.curseBoxes.push(box);

            // 如果該格已有詛咒，顯示文字（可選：後續可增加圖示）
            const curseName = this.character.curse_list[i]?.name || "-";
            this.add.text(x, y, curseName, { fontSize: "12px", color: "#888" }).setOrigin(0.5);
        }
    }

    async updateAttack(type) {
        await fetch("http://127.0.0.1:8000/update_character", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ attack_type: type })
        });

        const res = await fetch("http://127.0.0.1:8000/character");
        this.character = await res.json();
        this.updateAttackUI();
    }

    showcurseInfo(curse, slot_id) {
        this.cursePanelOn = true;
        this.cursePanel.setVisible(true);
        this.currentSlotId = slot_id;

        if (!curse) {
            this.curseName.setText("Empty Slot");
            this.curseDesc.setText("Click 'Replace' to choose a curse.");
            this.currentcurse = null;
            return;
        }

        this.currentcurse = curse;
        this.curseName.setText(curse.name);
        this.curseDesc.setText(curse.description);

        if (this.textures.exists(curse.icon)) {
            this.curseIcon.setTexture(curse.icon);
        }
    }

    updateAttackUI() {
        if (this.heroSprite) {
            this.heroSprite.setTexture(this.character.attack_type);
        }

        this.attackBoxes.forEach(({ btn, type }) => {
            if (type === this.character.attack_type) {
                btn.setStyle({ backgroundColor: "#00aa00" });
            } else {
                btn.setStyle({ backgroundColor: "#333333" });
            }
        });
    }

    hideCursePanel() {
        this.cursePanel.setVisible(false);
        this.cursePanelOn = false;
    }

    createcursePanel() {
        const { width, height } = this.cameras.main;
        
        // 面板位於畫面下方區域
        const centerX = width * 0.5;
        const centerY = height * 0.82;
        const panelW = width * 0.8;
        const panelH = height * 0.18;

        this.cursePanel = this.add.container(centerX, centerY).setVisible(false);

        // 背景 (0,0 為 container 中心)
        const bg = this.add.rectangle(0, 0, panelW, panelH, 0x111111)
            .setStrokeStyle(2, 0xffffff);

        // icon
        this.curseIcon = this.add.image(-panelW * 0.4, 0, "melee")
            .setScale(width * 0.0003);

        // 名稱
        this.curseName = this.add.text(-panelW * 0.3, -panelH * 0.25, "Name", {
            fontSize: `${Math.round(width * 0.022)}px`,
            color: "#ffffff",
            fontWeight: "bold"
        });

        // 描述
        this.curseDesc = this.add.text(-panelW * 0.3, 0, "Description", {
            fontSize: `${Math.round(width * 0.018)}px`,
            color: "#aaaaaa",
            wordWrap: { width: panelW * 0.5 }
        });

        // ❌ 關閉按鈕 (右上角)
        this.closeBtn = this.add.text(panelW * 0.45, -panelH * 0.35, "X", {
            fontSize: "22px",
            color: "#ff4444",
            backgroundColor: "#222222",
            padding: { x: 8, y: 4 }
        })
        .setInteractive({ useHandCursor: true })
        .setOrigin(0.5);

        this.closeBtn.on("pointerdown", () => this.hideCursePanel());

        // 替換按鈕 (右下角)
        this.replaceBtn = this.add.text(panelW * 0.35, panelH * 0.25, "Replace", {
            fontSize: "16px",
            backgroundColor: "#aa0000",
            padding: { x: 15, y: 8 },
            color: "#ffffff"
        })
        .setInteractive({ useHandCursor: true })
        .setOrigin(0.5);

        this.replaceBtn.on("pointerdown", () => {
            this.scene.start("ChooseCurseScene", {
                slot_id: this.currentSlotId,
                current_curse: this.currentcurse,
                character_curse_list: this.character_curse_list
            });
        });

        this.cursePanel.add([bg, this.curseIcon, this.curseName, this.curseDesc, this.replaceBtn, this.closeBtn]);
    }
}