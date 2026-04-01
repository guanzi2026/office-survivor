/**
 * 资源管理器模块
 * 负责所有资源的数值管理、计算和存储
 */

const ResourceManager = {
    resources: {},
    passiveIncome: {},
    multipliers: {},
    
    /**
     * 初始化资源系统
     */
    init() {
        GAME_CONFIG.resourceTypes.forEach(type => {
            this.resources[type.id] = {
                current: type.initial,
                max: type.max || Infinity,
                totalEarned: 0,
                totalSpent: 0
            };
            this.passiveIncome[type.id] = 0;
            this.multipliers[type.id] = 1;
        });
    },
    
    /**
     * 添加资源
     * @param {string} type - 资源类型ID
     * @param {number} amount - 数量（可为负）
     * @param {string} source - 来源标识
     * @returns {boolean} 是否成功
     */
    addResource(type, amount, source = 'unknown') {
        if (!this.resources[type]) return false;
        
        const resource = this.resources[type];
        const oldValue = resource.current;
        
        resource.current = Math.min(resource.current + amount, resource.max);
        if (amount > 0) {
            resource.totalEarned += amount;
        } else {
            resource.totalSpent += Math.abs(amount);
        }
        
        EventEmitter.emit('resourceChanged', {
            type,
            oldValue,
            newValue: resource.current,
            change: amount,
            source
        });
        
        return true;
    },
    
    /**
     * 消耗资源
     * @param {string} type - 资源类型ID
     * @param {number} amount - 数量
     * @returns {boolean} 是否成功
     */
    spendResource(type, amount) {
        if (!this.checkEnough(type, amount)) return false;
        return this.addResource(type, -amount, 'spend');
    },
    
    /**
     * 获取资源当前值
     * @param {string} type - 资源类型ID
     * @returns {number} 当前值
     */
    getResource(type) {
        return this.resources[type]?.current || 0;
    },
    
    /**
     * 检查资源是否足够
     * @param {string} type - 资源类型ID
     * @param {number} amount - 需要数量
     * @returns {boolean}
     */
    checkEnough(type, amount) {
        return this.getResource(type) >= amount;
    },
    
    /**
     * 检查多种资源是否都足够
     * @param {object} costs - {资源类型: 数量}
     * @returns {boolean}
     */
    checkMultipleResources(costs) {
        for (const [type, amount] of Object.entries(costs)) {
            if (!this.checkEnough(type, amount)) return false;
        }
        return true;
    },
    
    /**
     * 消耗多种资源
     * @param {object} costs - {资源类型: 数量}
     * @returns {boolean} 是否成功
     */
    spendMultipleResources(costs) {
        if (!this.checkMultipleResources(costs)) return false;
        for (const [type, amount] of Object.entries(costs)) {
            this.spendResource(type, amount);
        }
        return true;
    },
    
    /**
     * 设置被动收入
     * @param {string} type - 资源类型ID
     * @param {number} amount - 每秒收入
     */
    setPassiveIncome(type, amount) {
        this.passiveIncome[type] = amount;
    },
    
    /**
     * 增加被动收入
     * @param {string} type - 资源类型ID
     * @param {number} amount - 增加量
     */
    addPassiveIncome(type, amount) {
        this.passiveIncome[type] = (this.passiveIncome[type] || 0) + amount;
    },
    
    /**
     * 获取被动收入
     * @param {string} type - 资源类型ID
     * @returns {number}
     */
    getPassiveIncome(type) {
        return this.passiveIncome[type] || 0;
    },
    
    /**
     * 设置资源倍率
     * @param {string} type - 资源类型ID
     * @param {number} multiplier - 倍率
     */
    setMultiplier(type, multiplier) {
        this.multipliers[type] = multiplier;
    },
    
    /**
     * 获取资源倍率
     * @param {string} type - 资源类型ID
     * @returns {number}
     */
    getMultiplier(type) {
        return this.multipliers[type] || 1;
    },
    
    /**
     * 更新资源（每帧调用）
     * @param {number} deltaTime - 时间差（毫秒）
     */
    update(deltaTime) {
        // 更新被动收入
        Object.keys(this.passiveIncome).forEach(type => {
            const income = this.passiveIncome[type] * deltaTime / 1000;
            if (income > 0) {
                this.addResource(type, income, 'passive');
            }
        });
        
        // 精力恢复
        const energyResource = this.resources['energy'];
        if (energyResource && energyResource.current < energyResource.max) {
            const recovery = 1 * deltaTime / 1000; // 每秒恢复1点
            this.addResource('energy', recovery, 'recovery');
        }
    },
    
    /**
     * 获取所有资源数据
     * @returns {object}
     */
    getAllResources() {
        return { ...this.resources };
    },
    
    /**
     * 设置资源数据（用于读档）
     * @param {object} data - 资源数据
     */
    setResources(data) {
        this.resources = { ...this.resources, ...data };
    },
    
    /**
     * 获取存档数据
     * @returns {object}
     */
    getSaveData() {
        return {
            resources: this.resources,
            passiveIncome: this.passiveIncome,
            multipliers: this.multipliers
        };
    },
    
    /**
     * 加载存档数据
     * @param {object} data - 存档数据
     */
    loadSaveData(data) {
        if (data.resources) this.resources = data.resources;
        if (data.passiveIncome) this.passiveIncome = data.passiveIncome;
        if (data.multipliers) this.multipliers = data.multipliers;
    },

    /**
     * 读档后重算科技前：清空倍率、被动与精力上限加成，避免与存档字段重复叠加
     */
    resetTechDerivedState() {
        GAME_CONFIG.resourceTypes.forEach(type => {
            this.multipliers[type.id] = 1;
            this.passiveIncome[type.id] = 0;
        });
        const energyType = GAME_CONFIG.resourceTypes.find(t => t.id === 'energy');
        const baseMax = energyType?.max != null ? energyType.max : 100;
        if (this.resources.energy) {
            this.resources.energy.max = baseMax;
            if (this.resources.energy.current > this.resources.energy.max) {
                this.resources.energy.current = this.resources.energy.max;
            }
        }
    },
    
    /**
     * 格式化数字（大数简化）
     * @param {number} num - 数字
     * @returns {string}
     */
    formatNumber(num) {
        if (num < 10000) return Math.floor(num).toString();
        if (num < 100000000) return (num / 10000).toFixed(1) + '万';
        if (num < 1000000000000) return (num / 100000000).toFixed(1) + '亿';
        return (num / 1000000000000).toFixed(1) + '万亿';
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ResourceManager;
}
