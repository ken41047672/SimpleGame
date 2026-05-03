import * as Phaser from "phaser";
import BaseScene from "./BaseScene";
import meleeImg from "../assets/0.png";
import magicImg from "../assets/1.png";
import rangeImg from "../assets/2.png";

export default class BattleScene extends BaseScene {
    constructor() {
        super("BattleScene");
    }

    preload() {
        this.load.image("melee", meleeImg);
        this.load.image("magic", magicImg);
        this.load.image("range", rangeImg);
    }

    init(data) {
        this.battleId = data.battle_id;
        this.state = data.initial_state || null;
        this.refreshing = false;
        this.refreshTimer = null;
    }

    async create() {
        const { width, height } = this.scale;

        // 所有 UI 都放這裡
        this.uiRoot = this.add.container(width / 2, height / 2);



        this.createBattleFrame();
        this.createConsole();
        this.createCurseInfoPanel();

        this.userSprites = {};
        this.enemySprites = {};

        this.refreshTimer = this.time.addEvent({
            delay: 250,
            loop: true,
            callback: this.refreshBattleState,
            callbackScope: this
        });

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

        if (this.state) {
            this.renderBattleState(this.state);
        } else {
            await this.refreshBattleState();
        }
    }

   

    createBattleFrame() {

        const { width, height } = this.scale;

        const frameW = width * 0.9;
        const frameH = height * 0.5;

        const frame = this.add.rectangle(0, -height * 0.1, frameW, frameH, 0x111111)
            .setStrokeStyle(2, 0xffffff);

        this.turnText = this.add.text(0, -height * 0.45, "Turn: -", {
            fontSize: "24px",
            color: "#ffffff"
        }).setOrigin(0.5);

        // 左右角色區
        const offsetX = frameW * 0.3;

        this.userNameText = this.add.text(-offsetX, -frameH / 2, "", {
            fontSize: "18px",
            color: "#fff"
        }).setOrigin(0.5);

        this.enemyNameText = this.add.text(offsetX, -frameH / 2, "", {
            fontSize: "18px",
            color: "#fff"
        }).setOrigin(0.5);

        this.userSprite = this.add.image(-offsetX, 0, "melee").setScale(0.3);
        this.enemySprite = this.add.image(offsetX, 0, "melee").setScale(0.3).setFlipX(true);




        

                // HP / MP bar
        const barW = frameW * 0.25;
        const barRight = -offsetX - barW / 2;   // 原本 bar 的右邊緣
        const enemyBarRight = offsetX - barW / 2;

        this.userHpBar = this.add.rectangle(barRight, -frameH * 0.3, barW, 12, 0xff0000).setOrigin(0, 0.5);
        this.userMpBar = this.add.rectangle(barRight, -frameH * 0.2, barW, 12, 0x0088ff).setOrigin(0, 0.5);

        this.enemyHpBar = this.add.rectangle(enemyBarRight, -frameH * 0.3, barW, 12, 0xff0000).setOrigin(0, 0.5);
        this.enemyMpBar = this.add.rectangle(enemyBarRight, -frameH * 0.2, barW, 12, 0x0088ff).setOrigin(0, 0.5);
    


        this.userHpText = this.add.text(-offsetX, -frameH * 0.35, "", { fontSize: "14px", color: "#fff" }).setOrigin(0.5);
        this.enemyHpText = this.add.text(offsetX, -frameH * 0.35, "", { fontSize: "14px", color: "#fff" }).setOrigin(0.5);

        this.userMpText = this.add.text(-offsetX, -frameH * 0.25, "", { fontSize: "14px", color: "#fff" }).setOrigin(0.5);
        this.enemyMpText = this.add.text(offsetX, -frameH * 0.25, "", { fontSize: "14px", color: "#fff" }).setOrigin(0.5);

        
        this.userHpBar.fullWidth = this.userHpBar.width;
        this.userMpBar.fullWidth = this.userMpBar.width;
        this.enemyHpBar.fullWidth = this.enemyHpBar.width;
        this.enemyMpBar.fullWidth = this.enemyMpBar.width;
        
        
        
        // curse slots
        this.userCurseBoxes = [];
        this.enemyCurseBoxes = [];

        for (let i = 0; i < 4; i++) {
            const gap = 60;
            const xOffset = -offsetX + (i - 1.5) * gap;
            const y = frameH * 0.25;

            const uBox = this.add.rectangle(xOffset, y, 50, 50, 0x222222).setStrokeStyle(2, 0xffffff).setInteractive();
            const eBox = this.add.rectangle(-xOffset, y, 50, 50, 0x222222).setStrokeStyle(2, 0xffffff).setInteractive();

            const uText = this.add.text(xOffset, y, "-", { fontSize: "12px" }).setOrigin(0.5);
            const eText = this.add.text(-xOffset, y, "-", { fontSize: "12px" }).setOrigin(0.5);

            this.userCurseBoxes.push({ box: uBox, text: uText });
            this.enemyCurseBoxes.push({ box: eBox, text: eText });
        }

        this.uiRoot.add([
            frame,
            this.turnText,
            this.userNameText,
            this.enemyNameText,
            this.userSprite,
            this.enemySprite,
            this.userHpBar,
            this.userMpBar,
            this.enemyHpBar,
            this.enemyMpBar,
            this.userHpText,
            this.enemyHpText,
            this.userMpText,
            this.enemyMpText,
            ...this.userCurseBoxes.flatMap(x => [x.box, x.text]),
            ...this.enemyCurseBoxes.flatMap(x => [x.box, x.text]),
        ]);
    }

 
    createConsole() {
        const { width, height } = this.scale;

        const textarea = document.createElement("textarea");

        textarea.style.position = "absolute";
        textarea.style.left = `${width * 0.215}px`;
        textarea.style.top = `${height * 0.75}px`;
        textarea.style.width = `${width * 0.9}px`;
        textarea.style.height = `${height * 0.2}px`;

        textarea.style.background = "#000";
        textarea.style.color = "#0f0";

        textarea.readOnly = true;

        document.body.appendChild(textarea);
        this.consoleDOM = textarea;

        this.backBtn = this.add.text(width * 0.5, height * 0.7, "RETURN", {
            fontSize: "18px",
            backgroundColor: "#444"
        })
        .setOrigin(0.5)
        .setVisible(false)
        .setInteractive();

        this.backBtn.on("pointerdown", () => {
            this.scene.start("ChooseEnemyScene");
        });
    }

    createCurseInfoPanel() {
        const { width, height } = this.scale;

        this.cursePanel = this.add.container(width / 2, height / 2).setVisible(false);

        const w = width * 0.5;
        const h = height * 0.2;

        const bg = this.add.rectangle(0, 0, w, h, 0x111111).setStrokeStyle(2, 0xffffff);

        this.curseIcon = this.add.image(-w * 0.35, 0, "melee").setScale(0.2);

        this.curseName = this.add.text(-w * 0.2, -h * 0.3, "", {
            fontSize: "18px",
            color: "#fff"
        });

        this.curseDesc = this.add.text(-w * 0.2, 0, "", {
            fontSize: "14px",
            wordWrap: { width: w * 0.5 }
        }).setOrigin(0, 0.5);

        this.closeBtn = this.add.text(w * 0.45, -h * 0.4, "X", {
            fontSize: "20px",
            backgroundColor: "#222"
        })
        .setOrigin(0.5)
        .setInteractive();

        this.closeBtn.on("pointerdown", () => {
            this.cursePanel.setVisible(false);
        });

        this.cursePanel.add([
            bg,
            this.curseIcon,
            this.curseName,
            this.curseDesc,
            this.closeBtn
        ]);
    }
    

    showCurseInfo(curse) {
        this.cursePanel.setVisible(true);
        this.curseName.setText(curse.name || "");
        this.curseDesc.setText(curse.description || curse.discripe || "");

        if (curse.icon && this.textures.exists(curse.icon)) {
            this.curseIcon.setTexture(curse.icon);
        } else {
            this.curseIcon.setTexture("melee");
        }
    }

    async refreshBattleState() {
        if (this.refreshing || !this.battleId) return;
        this.refreshing = true;

        try {
            const res = await fetch(`http://127.0.0.1:8000/battle/state/${this.battleId}`);
            const data = await res.json();

            this.state = data;
            this.renderBattleState(data);

            if (data.game_over && this.refreshTimer) {
                this.refreshTimer.remove(false);
                this.refreshTimer = null;
            }
        } catch (err) {
            console.error("refreshBattleState error:", err);
        } finally {
            this.refreshing = false;
        }
    }

   
    renderBattleState(state) {
        const user = state.user_character;
        const enemy = state.enemy_character;

        if (!user || !enemy) return;

        // Turn
        this.turnText.setText(`Turn: ${state.turn ?? "-"}`);

        // 名字
        this.userNameText.setText(user.name || "User");
        this.enemyNameText.setText(enemy.name || "Enemy");

        // 角色圖
        this.userSprite.setTexture(user.attack_type || "melee");
        this.enemySprite.setTexture(enemy.attack_type || "melee");

        // HP / MP（完全相對）
        this.updateBar(this.userHpBar, this.userHpText, user.hp, user.max_hp || 100, 0xff0000);
        this.updateBar(this.userMpBar, this.userMpText, user.mp, user.max_mp || 100, 0x0088ff);

        this.updateBar(this.enemyHpBar, this.enemyHpText, enemy.hp, enemy.max_hp || 100, 0xff0000);
        this.updateBar(this.enemyMpBar, this.enemyMpText, enemy.mp, enemy.max_mp || 100, 0x0088ff);

        // Curse
        this.renderCurseSlots(this.userCurseBoxes, user.curse_list || []);
        this.renderCurseSlots(this.enemyCurseBoxes, enemy.curse_list || []);

        // Console
        const logs = state.log || [];
        this.consoleDOM.value = logs.join("\n");
        this.consoleDOM.scrollTop = this.consoleDOM.scrollHeight;

        // End button
        this.backBtn.setVisible(!!state.game_over).setInteractive({ useHandCursor: true });
    }


    updateBar(bar, textObj, value, maxValue, color) {
        const safeMax = Math.max(1, maxValue || 1);
        const safeValue = Phaser.Math.Clamp(value ?? 0, 0, safeMax);
        const ratio = safeValue / safeMax;

        const fullWidth = bar.fullWidth || bar.width;
        const newWidth = fullWidth * ratio;

        bar.setFillStyle(color);
        bar.displayWidth = newWidth;

        textObj.setText(`${safeValue}/${safeMax}`);
    }

    renderCurseSlots(slotUI, curseList) {
        slotUI.forEach((slot, i) => {
            const curse = curseList[i];
            if (!curse) {
                slot.text.setText("-");
                slot.box.setStrokeStyle(2, 0xffffff);
                return;
            }

            slot.text.setText(curse.name || "?");
            slot.box.setStrokeStyle(2, 0x888888);
        });
    }

    onShutdown() {
        if (this.consoleDOM) {
            this.consoleDOM.remove();
            this.consoleDOM = null;
        }

        if (this.refreshTimer) {
            this.refreshTimer.remove(false);
            this.refreshTimer = null;
        }
    }
}