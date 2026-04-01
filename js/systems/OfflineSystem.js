/**
 * 离线收益系统模块
 * 负责计算和管理离线期间的收益
 */

const OfflineSystem = {
    lastOnlineTime: 0,
    offlineEarnings: {},
    offlineTime: 0,
    
    /**
     * 初始化离线系统
     */
    init() {
        this.lastOnlineTime = Date.now();
        this.offlineEarnings = {};
        this.offlineTime = 0;
    },
    
    /**
     * 游戏启动时调用，计算离线收益
     */
    onGameStart() {
        const now = Date.now();
        const offlineTime = now - this.lastOnlineTime;
        const maxOfflineMs = GAME_CONFIG.maxOfflineHours * 60 * 60 * 1000;
        
        if (offlineTime > 60000 && offlineTime <= maxOfflineMs) {
            // 计算离线收益
            this.calculateOfflineEarnings(offlineTime);
            if (Object.keys(this.offlineEarnings).length > 0) {
                this.showClaimModal();
            }
        }
        
        this.lastOnlineTime = now;
    },
    
    /**
     * 计算离线收益
     * @param {number} offlineTime - 离线时间（毫秒）
     */
    calculateOfflineEarnings(offlineTime) {
        this.offlineEarnings = {};
        const offlineSeconds = offlineTime / 1000;
        
        GAME_CONFIG.resourceTypes.forEach(type => {
            const passive = ResourceManager.getPassiveIncome(type.id);
            if (passive > 0) {
                const earnings = passive * offlineSeconds * Settings.offlineMultiplier;
                if (earnings > 0) {
                    this.offlineEarnings[type.id] = earnings;
                }
            }
        });
        
        this.offlineTime = offlineTime;
    },
    
    /**
     * 领取离线收益
     */
    claimOfflineEarnings() {
        for (const [resource, amount] of Object.entries(this.offlineEarnings)) {
            ResourceManager.addResource(resource, amount, 'offline');
        }
        
        const totalEarnings = Object.values(this.offlineEarnings).reduce((a, b) => a + b, 0);
        this.offlineEarnings = {};
        
        GameUI.hideModal();
        
        if (totalEarnings > 0) {
            GameUI.showToast('领取了离线收益！', 'success');
        }
    },
    
    /**
     * 显示领取弹窗
     */
    showClaimModal() {
        const hours = Math.floor(this.offlineTime / (60 * 60 * 1000));
        const mins = Math.floor((this.offlineTime % (60 * 60 * 1000)) / (60 * 1000));
        
        let earningsHtml = '';
        for (const [resource, amount] of Object.entries(this.offlineEarnings)) {
            const type = GAME_CONFIG.resourceTypes.find(t => t.id === resource);
            earningsHtml += `
                <div class="earning-item">
                    <span>${type?.icon || ''} ${type?.name || resource}</span>
                    <span>+${ResourceManager.formatNumber(amount)}</span>
                </div>
            `;
        }
        
        GameUI.showModal({
            title: '离线收益',
            content: `
                <div class="offline-rewards">
                    <div class="offline-time">离线 ${hours}小时${mins}分</div>
                    <div class="offline-earnings">
                        ${earningsHtml}
                    </div>
                </div>
            `,
            actions: [
                { text: '领取', class: 'btn-primary', callback: () => this.claimOfflineEarnings() }
            ]
        });
    },
    
    /**
     * 获取存档数据
     * @returns {object}
     */
    getSaveData() {
        return {
            lastOnlineTime: this.lastOnlineTime
        };
    },
    
    /**
     * 加载存档数据
     * @param {object} data - 存档数据
     */
    loadSaveData(data) {
        if (data.lastOnlineTime) {
            this.lastOnlineTime = data.lastOnlineTime;
        }
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OfflineSystem;
}
