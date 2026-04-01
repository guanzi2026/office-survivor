/**
 * 科技树系统模块
 * 负责科技节点的管理、解锁、效果应用
 */

const TechTreeSystem = {
    branches: {},
    unlockedTechs: new Set(),
    
    /**
     * 初始化科技树
     */
    init() {
        this.unlockedTechs = new Set();
        GAME_CONFIG.techBranches.forEach(branch => {
            this.branches[branch.id] = {
                ...branch,
                nodes: {}
            };
            branch.nodes.forEach(node => {
                this.branches[branch.id].nodes[node.id] = { ...node };
            });
        });
    },
    
    /**
     * 检查科技是否可以解锁
     * @param {string} id - 科技ID
     * @returns {boolean}
     */
    checkTechUnlock(id) {
        for (const branch of Object.values(this.branches)) {
            const node = branch.nodes[id];
            if (!node) continue;
            
            if (this.unlockedTechs.has(id)) return false;
            
            // 检查前置条件
            if (node.prerequisites && node.prerequisites.length > 0) {
                for (const pre of node.prerequisites) {
                    if (!this.unlockedTechs.has(pre)) return false;
                }
            }
            
            // 检查资源
            return ResourceManager.checkMultipleResources(node.cost);
        }
        return false;
    },
    
    /**
     * 解锁科技
     * @param {string} id - 科技ID
     * @returns {boolean}
     */
    unlockTech(id) {
        if (!this.checkTechUnlock(id)) return false;
        
        for (const branch of Object.values(this.branches)) {
            const node = branch.nodes[id];
            if (!node) continue;
            
            // 扣除资源
            ResourceManager.spendMultipleResources(node.cost);
            
            // 解锁
            this.unlockedTechs.add(id);
            
            // 应用效果
            this.applyTechEffect(node.effect);
            
            EventEmitter.emit('techUnlocked', { id, node });
            return true;
        }
        return false;
    },
    
    /**
     * 应用科技效果
     * @param {object} effect - 效果配置
     */
    applyTechEffect(effect) {
        if (!effect) return;
        
        switch (effect.type) {
            case 'multiplier':
                ResourceManager.setMultiplier(effect.target, effect.value);
                break;
            case 'passive':
                ResourceManager.addPassiveIncome(effect.resource, effect.value);
                break;
            case 'maxEnergy':
                const energyRes = ResourceManager.resources['energy'];
                if (energyRes) {
                    energyRes.max += effect.value;
                }
                break;
            case 'energyRecovery':
                // 精力恢复倍率，可在ResourceManager中实现
                break;
            case 'globalCooldown':
                ButtonSystem.setGlobalCooldownMultiplier(effect.value);
                break;
        }
    },
    
    /**
     * 获取科技进度
     * @returns {object}
     */
    getTechProgress() {
        let total = 0;
        let unlocked = 0;
        for (const branch of Object.values(this.branches)) {
            total += Object.keys(branch.nodes).length;
        }
        unlocked = this.unlockedTechs.size;
        return { 
            total, 
            unlocked, 
            percentage: total > 0 ? (unlocked / total * 100) : 0 
        };
    },
    
    /**
     * 获取存档数据
     * @returns {object}
     */
    getSaveData() {
        return {
            unlockedTechs: Array.from(this.unlockedTechs)
        };
    },
    
    /**
     * 加载存档数据
     * @param {object} data - 存档数据
     */
    loadSaveData(data) {
        if (data.unlockedTechs) {
            this.unlockedTechs = new Set(data.unlockedTechs);
            if (typeof ResourceManager.resetTechDerivedState === 'function') {
                ResourceManager.resetTechDerivedState();
            }
            ButtonSystem.setGlobalCooldownMultiplier(1);
            // 重新应用所有科技效果（避免与存档内倍率/被动重复叠加）
            this.unlockedTechs.forEach(id => {
                for (const branch of Object.values(this.branches)) {
                    const node = branch.nodes[id];
                    if (node) {
                        this.applyTechEffect(node.effect);
                        break;
                    }
                }
            });
        }
    },
    
    /**
     * 获取所有科技分支
     * @returns {object}
     */
    getAllBranches() {
        return { ...this.branches };
    },
    
    /**
     * 检查科技是否已解锁
     * @param {string} id - 科技ID
     * @returns {boolean}
     */
    isUnlocked(id) {
        return this.unlockedTechs.has(id);
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TechTreeSystem;
}
