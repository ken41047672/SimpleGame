// import * as Phaser from "phaser";

// export default class BaseScene extends Phaser.Scene {

//     createNavBar(active = "") {
//         const y = 380;

//         const style = {
//             fontSize: "16px",
//             color: "#ffffff",
//             backgroundColor: "#333333",
//             padding: { x: 10, y: 5 }
//         };

//         // Helper function
//         const makeBtn = (label, sceneName, x) => {
//             const btn = this.add.text(x, y, label, style)
//                 .setInteractive({ useHandCursor: true })
//                 .on("pointerdown", () => {
//                     this.scene.start(sceneName);
//                 });

//             if (active === sceneName) {
//                 btn.setStyle({ backgroundColor: "#00aa00" });
//             }

//             return btn;
//         };

//         //makeBtn("Lobby", "LobbyScene", 120);
//         makeBtn("Character", "CharacterScene", 320);
//         makeBtn("Enemy", "ChooseEnemyScene", 560);
//     }
// }

import * as Phaser from "phaser";

export default class BaseScene extends Phaser.Scene {

    createNavBar(active = "") {
        const { width, height } = this.cameras.main;

        // 將 y 設定在畫面底部 92% 的位置
        const y = height * 0.92;

        const style = {
            fontSize: `${Math.round(width * 0.02)}px`, // 字體隨寬度縮放
            color: "#ffffff",
            backgroundColor: "#333333",
            padding: { x: width * 0.02, y: height * 0.01 }
        };

        // 按鈕清單配置
        const buttons = [
            { label: "Character", scene: "CharacterScene" },
            { label: "Enemy", scene: "ChooseEnemyScene" }
        ];

        // 計算按鈕群組的起始 X 座標，使其整體置中
        const totalButtons = buttons.length;
        const gap = width * 0.25; // 兩顆按鈕之間的間距
        const startX = width * 0.5 - ((totalButtons - 1) * gap) / 2;

        // Helper function 改為使用相對定位
        const makeBtn = (label, sceneName, x) => {
            const btn = this.add.text(x, y, label, style)
                .setOrigin(0.5) // 設定原點在中心，方便置中對齊
                .setInteractive({ useHandCursor: true })
                .on("pointerdown", () => {
                    // 避免重複切換到當前場景
                    if (this.scene.key !== sceneName) {
                        this.scene.start(sceneName);
                    }
                });

            // 處理選中狀態的顏色
            if (active === sceneName) {
                btn.setStyle({ backgroundColor: "#00aa00" });
            }

            // 增加簡單的滑鼠懸停效果 (Hover Effect)
            btn.on("pointerover", () => btn.setAlpha(0.8));
            btn.on("pointerout", () => btn.setAlpha(1.0));

            return btn;
        };

        // 動態生成按鈕
        buttons.forEach((config, index) => {
            const x = startX + index * gap;
            makeBtn(config.label, config.scene, x);
        });
    }
}