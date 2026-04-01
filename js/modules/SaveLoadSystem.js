/**
 * 存档系统模块
 * 负责游戏的保存、读取、删除等操作
 */

const SaveLoadSystem = {
    SAVE_KEY_PREFIX: 'survivor_save_',
    AUTO_SAVE_SLOT: 0,
    MAX_SLOTS: 3,
    
    /**
     * 初始化存档系统
     */
    init() {
        // 初始化存档槽
        for (let i = 0; i <= this.MAX_SLOTS; i++) {
            if (!localStorage.getItem(this.getSaveKey(i))) {
                localStorage.setItem(this.getSaveKey(i), JSON.stringify(null));
            }
        }
    },
    
    /**
     * 获取存档键名
     * @param {number} slot - 存档位
     * @returns {string}
     */
    getSaveKey(slot) {
        return this.SAVE_KEY_PREFIX + slot;
    },
    
    /**
     * 保存游戏
     * @param {number} slot - 存档位（null表示自动存档）
     * @returns {boolean}
     */
    saveGame(slot = null) {
        if (slot === null) slot = this.AUTO_SAVE_SLOT;
        
        const saveData = {
            version: GAME_CONFIG.version,
            timestamp: Date.now(),
            playTime: GameCore.getPlayTime(),
            resources: ResourceManager.getSaveData(),
            buttons: ButtonSystem.getSaveData(),
            techTree: TechTreeSystem.getSaveData(),
            offline: OfflineSystem.getSaveData(),
            settings: Settings.getSaveData(),
            stats: GameCore.getStats()
        };
        
        try {
            localStorage.setItem(this.getSaveKey(slot), JSON.stringify(saveData));
            if (slot !== this.AUTO_SAVE_SLOT) {
                GameUI.showToast('存档成功！', 'success');
            }
            return true;
        } catch (e) {
            console.error('Save failed:', e);
            GameUI.showToast('存档失败！', 'error');
            return false;
        }
    },
    
    /**
     * 读取游戏
     * @param {number} slot - 存档位
     * @returns {boolean}
     */
    loadGame(slot) {
        this._lastLoadVersionMismatch = false;
        try {
            const saveData = JSON.parse(localStorage.getItem(this.getSaveKey(slot)));
            if (!saveData) return false;

            // 版本升级后科技节点 ID 与效果已重组，旧存档的科技解锁需清空以免错配
            if (saveData.version !== GAME_CONFIG.version) {
                this._lastLoadVersionMismatch = true;
                if (saveData.techTree && Array.isArray(saveData.techTree.unlockedTechs)) {
                    saveData.techTree.unlockedTechs = [];
                }
            }
            
            // 加载各模块数据
            if (saveData.resources) ResourceManager.loadSaveData(saveData.resources);
            if (saveData.buttons) ButtonSystem.loadSaveData(saveData.buttons);
            if (saveData.techTree) TechTreeSystem.loadSaveData(saveData.techTree);
            if (saveData.offline) OfflineSystem.loadSaveData(saveData.offline);
            if (saveData.settings) Settings.loadSaveData(saveData.settings);
            if (saveData.stats) GameCore.loadStats(saveData.stats);
            // playTime 可能为 0，不能用 if(saveData.playTime)；并与 stats 内嵌字段对齐
            let loadedPlayTime = saveData.playTime;
            if (loadedPlayTime === undefined || loadedPlayTime === null) {
                loadedPlayTime = saveData.stats && saveData.stats.playTime;
            }
            if (loadedPlayTime !== undefined && loadedPlayTime !== null) {
                GameCore.setPlayTime(Number(loadedPlayTime));
            }
            
            return true;
        } catch (e) {
            console.error('Load failed:', e);
            return false;
        }
    },
    
    /**
     * 删除存档
     * @param {number} slot - 存档位
     * @returns {boolean}
     */
    deleteSave(slot) {
        try {
            localStorage.setItem(this.getSaveKey(slot), JSON.stringify(null));
            return true;
        } catch (e) {
            console.error('Delete failed:', e);
            return false;
        }
    },
    
    /**
     * 获取存档信息
     * @param {number} slot - 存档位
     * @returns {object|null}
     */
    getSaveInfo(slot) {
        try {
            const saveData = JSON.parse(localStorage.getItem(this.getSaveKey(slot)));
            if (!saveData) return null;
            
            return {
                slot,
                timestamp: saveData.timestamp,
                playTime: saveData.playTime,
                version: saveData.version,
                resources: saveData.resources?.resources || {},
                techProgress: saveData.techTree?.unlockedTechs?.length || 0
            };
        } catch (e) {
            return null;
        }
    },
    
    /**
     * 获取所有存档信息
     * @returns {array}
     */
    getAllSaveInfo() {
        const saves = [];
        for (let i = 0; i <= this.MAX_SLOTS; i++) {
            saves.push(this.getSaveInfo(i));
        }
        return saves;
    },
    
    /**
     * 自动存档
     */
    autoSave() {
        this.saveGame(this.AUTO_SAVE_SLOT);
    },
    
    /**
     * 手动存档（寻找空槽位或覆盖最早的存档）
     */
    saveGameWithSlot() {
        let targetSlot = null;
        
        // 寻找空槽位
        for (let i = 1; i <= this.MAX_SLOTS; i++) {
            if (!this.getSaveInfo(i)) {
                targetSlot = i;
                break;
            }
        }
        
        // 没有空槽位，覆盖最早的存档
        if (targetSlot === null) {
            let oldestSlot = 1;
            let oldestTime = Infinity;
            for (let i = 1; i <= this.MAX_SLOTS; i++) {
                const info = this.getSaveInfo(i);
                if (info && info.timestamp < oldestTime) {
                    oldestTime = info.timestamp;
                    oldestSlot = i;
                }
            }
            targetSlot = oldestSlot;
        }
        
        this.saveGame(targetSlot);
    },
    
    /**
     * 格式化游戏时长
     * @param {number} seconds - 秒数
     * @returns {string}
     */
    formatPlayTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (hours > 0) {
            return `${hours}小时${mins}分`;
        } else if (mins > 0) {
            return `${mins}分${secs}秒`;
        } else {
            return `${secs}秒`;
        }
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SaveLoadSystem;
}
