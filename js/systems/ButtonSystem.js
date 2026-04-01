/**
 * 按钮系统模块
 * 负责点击按钮的管理、冷却、解锁等
 */

const ButtonSystem = {
    buttons: {},
    cooldowns: {},
    globalCooldownMultiplier: 1,
    
    /**
     * 初始化按钮系统
     */
    init() {
        this.globalCooldownMultiplier = 1;
        this.buttons = {};
        this.cooldowns = {};
        GAME_CONFIG.buttonTemplates.forEach(template => {
            this.createButton(template);
        });
    },
    
    /**
     * 创建按钮
     * @param {object} config - 按钮配置
     */
    createButton(config) {
        const minRank = config.minRank != null ? config.minRank : 1;
        const rankOk = RankHelper.getPlayerRankLevel() >= minRank;
        let condOk = true;
        if (config.unlockCondition) {
            const { resource, amount } = config.unlockCondition;
            condOk = ResourceManager.getResource(resource) >= amount;
        }
        this.buttons[config.id] = {
            ...config,
            minRank,
            level: 1,
            totalClicks: 0,
            unlocked: rankOk && condOk
        };
        this.cooldowns[config.id] = 0;
    },
    
    /**
     * 点击按钮
     * @param {string} id - 按钮ID
     * @returns {boolean}
     */
    clickButton(id) {
        const button = this.buttons[id];
        if (!button || !button.unlocked) return false;
        if (this.cooldowns[id] > 0) return false;
        
        // 检查精力
        if (button.energyCost > 0) {
            if (!ResourceManager.spendResource('energy', button.energyCost)) {
                GameUI.showToast('精力不足！', 'error');
                return false;
            }
        }
        
        // 发放奖励
        const multiplier = ResourceManager.getMultiplier('button_' + id) * GAME_CONFIG.globalMultiplier;
        for (const [resource, amount] of Object.entries(button.baseReward)) {
            const resMult = ResourceManager.getMultiplier(resource);
            ResourceManager.addResource(resource, amount * multiplier * resMult, 'button_click');
        }
        
        // 设置冷却
        this.cooldowns[id] = button.cooldown * this.globalCooldownMultiplier;
        button.totalClicks++;
        
        // 触发事件
        EventEmitter.emit('buttonClicked', { id, button });
        
        return true;
    },
    
    /**
     * 升级按钮
     * @param {string} id - 按钮ID
     * @returns {boolean}
     */
    upgradeButton(id) {
        const button = this.buttons[id];
        if (!button) return false;
        
        button.level++;
        // 升级效果可在此扩展
        EventEmitter.emit('buttonUpgraded', { id, button });
        return true;
    },
    
    /**
     * 检查按钮解锁状态
     */
    checkUnlocks() {
        Object.values(this.buttons).forEach(button => {
            if (button.unlocked) return;
            const minRank = button.minRank != null ? button.minRank : 1;
            const rankOk = RankHelper.getPlayerRankLevel() >= minRank;
            let condOk = true;
            if (button.unlockCondition) {
                const { resource, amount } = button.unlockCondition;
                condOk = ResourceManager.getResource(resource) >= amount;
            }
            if (rankOk && condOk) {
                button.unlocked = true;
                EventEmitter.emit('buttonUnlocked', { id: button.id, button });
            }
        });
    },
    
    /**
     * 更新按钮冷却
     * @param {number} deltaTime - 时间差（毫秒）
     */
    update(deltaTime) {
        Object.keys(this.cooldowns).forEach(id => {
            if (this.cooldowns[id] > 0) {
                this.cooldowns[id] = Math.max(0, this.cooldowns[id] - deltaTime);
            }
        });
        
        // 检查解锁
        this.checkUnlocks();
    },
    
    /**
     * 获取按钮信息
     * @param {string} id - 按钮ID
     * @returns {object}
     */
    getButton(id) {
        return this.buttons[id];
    },
    
    /**
     * 获取所有按钮
     * @returns {object}
     */
    getAllButtons() {
        return { ...this.buttons };
    },
    
    /**
     * 获取按钮冷却时间
     * @param {string} id - 按钮ID
     * @returns {number}
     */
    getCooldown(id) {
        return this.cooldowns[id] || 0;
    },
    
    /**
     * 设置全局冷却倍率
     * @param {number} multiplier - 倍率
     */
    setGlobalCooldownMultiplier(multiplier) {
        this.globalCooldownMultiplier = multiplier;
    },
    
    /**
     * 获取存档数据
     * @returns {object}
     */
    getSaveData() {
        return {
            buttons: this.buttons,
            cooldowns: this.cooldowns,
            globalCooldownMultiplier: this.globalCooldownMultiplier
        };
    },
    
    /**
     * 加载存档数据
     * @param {object} data - 存档数据
     */
    loadSaveData(data) {
        if (data.buttons) this.buttons = data.buttons;
        if (data.cooldowns) this.cooldowns = data.cooldowns;
        if (data.globalCooldownMultiplier) this.globalCooldownMultiplier = data.globalCooldownMultiplier;
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ButtonSystem;
}
