import * as Phaser from "phaser";
import BaseScene from "./BaseScene";

export default class ChooseCurseScene extends BaseScene {

    constructor() {
        super("ChooseCurseScene");
    }

    async init(data) {
        this.slotId = data.slot_id;
        this.currentCurse = data.current_curse;
        this.character_curse_list = data.character_curse_list;
    }

    async create() {
        // 取得畫面的寬度與高度
        const { width, height } = this.cameras.main;

        // 1️⃣ 上方面板 (使用寬度的 20% 與 80%)
        this.currentPanel = this.createPanel(width * 0.25, height * 0.2, "CURRENT CURSE", this.currentCurse);
        this.replacePanel = this.createPanel(width * 0.75, height * 0.2, "REPLACE CURSE", null);

        // 2️⃣ 按鈕 (置中附近)
        this.confirmBtn = this.add.text(width * 0.4, height * 0.35, "CONFIRM", {
            fontSize: `${Math.round(width * 0.02)}px`, // 字體也隨寬度縮放
            backgroundColor: "#00aa00",
            padding: { x: 10, y: 5 },
            color: "#fff"
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

        this.backBtn = this.add.text(width * 0.6, height * 0.35, "BACK", {
            fontSize: `${Math.round(width * 0.02)}px`,
            backgroundColor: "#555555",
            padding: { x: 10, y: 5 },
            color: "#fff"
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

        this.confirmBtn.on("pointerdown", () => this.confirmReplace());
        this.backBtn.on("pointerdown", () => this.scene.start("CharacterScene"));

        // 3️⃣ 獲取詛咒列表
        try {
            const res = await fetch("http://127.0.0.1:8000/curse");
            this.curseList = await res.json();
            this.selectedCurse = null;
            this.selectedIndex = null;
            this.drawCurseGrid();
        } catch (e) {
            console.error("Fetch curse error:", e);
        }
    }

    // =========================
    // Panel UI (改為 Container 內部相對座標)
    // =========================
    createPanel(x, y, title, curse) {
        const { width } = this.cameras.main;
        const panelWidth = width * 0.35;
        const panelHeight = 120;

        const container = this.add.container(x, y);

        // 背景設為 (0, 0)
        const bg = this.add.rectangle(0, 0, panelWidth, panelHeight, 0x111111)
            .setStrokeStyle(2, 0xffffff);

        // 元件位置相對於 container 中心
        const icon = this.add.image(-panelWidth * 0.35, 0, curse?.icon || "melee")
            .setScale(width * 0.0004); // 縮放比例也隨寬度調整

        const name = this.add.text(-panelWidth * 0.15, -25, curse?.name || "None", {
            fontSize: "16px",
            color: "#fff"
        });

        const desc = this.add.text(-panelWidth * 0.15, 5, curse?.description || "-", {
            fontSize: "12px",
            color: "#aaa",
            wordWrap: { width: panelWidth * 0.6 }
        });

        const titleTxt = this.add.text(0, -panelHeight * 0.65, title, {
            fontSize: "14px",
            color: "#ffff00"
        }).setOrigin(0.5);

        container.add([bg, icon, name, desc, titleTxt]);

        return { panel: container, icon, name, desc };
    }

    drawCurseGrid() {
        const { width, height } = this.cameras.main;

        // 起始點與間距改為百分比
        const startX = width * 0.2;
        const startY = height * 0.55;
        const gapX = width * 0.15; 
        const gapY = height * 0.15;

        this.curseBoxes = [];

        this.curseList.forEach((curse, i) => {
            const row = Math.floor(i / 5);
            const col = i % 5;

            const x = startX + col * gapX;
            const y = startY + row * gapY;

            const boxSize = width * 0.08; // 方塊大小隨螢幕調整

            const box = this.add.rectangle(x, y, boxSize, boxSize, 0x333333)
                .setStrokeStyle(2, 0xffffff)
                .setInteractive({ useHandCursor: true });

            const owned = this.character_curse_list?.some(c => c?.curse_id === curse.curse_id);
            
            if (owned) {
                box.setStrokeStyle(3, 0xff0000);
            }

            const icon = this.add.text(x, y, curse.name, {
                fontSize: `${Math.round(width * 0.012)}px`,
                color: "#fff",
                align: "center",
                wordWrap: { width: boxSize - 10 }
            }).setOrigin(0.5);

            box.on("pointerdown", () => {
                if (owned) return;
                this.curseBoxes.forEach(b => {
                    if (!b.owned) b.box.setStrokeStyle(2, 0xffffff);
                });
                box.setStrokeStyle(3, 0x00ff00);
                this.selectedCurse = curse;
                this.updateReplacePanel(curse);
            });

            this.curseBoxes.push({ box, curse, owned });
        });
    }   

    updateReplacePanel(curse) {
        this.replacePanel.icon.setTexture(curse.icon);
        this.replacePanel.name.setText(curse.name);
        this.replacePanel.desc.setText(curse.description);
    }

    async confirmReplace() {
        if (!this.selectedCurse) return;
        
        await fetch("http://127.0.0.1:8000/curse/update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                slot_id: this.slotId,
                curse: this.selectedCurse
            })
        });
        this.scene.start("CharacterScene");
    }
}