/**
 * 设置系统模块
 * 负责游戏设置的存储和切换
 */

const Settings = {
    soundEnabled: false,
    gameSpeed: 1,
    offlineEnabled: true,
    offlineMultiplier: 1,
    
    /**
     * 初始化设置
     */
    init() {
        this.updateUI();
    },
    
    /**
     * 切换音效
     */
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.updateUI();
        EventEmitter.emit('settingChanged', { setting: 'sound', value: this.soundEnabled });
    },
    
    /**
     * 改变游戏速度
     * @param {number} value - 速度值
     */
    changeSpeed(value) {
        this.gameSpeed = parseFloat(value);
        GAME_CONFIG.globalMultiplier = this.gameSpeed;
        
        const indicator = document.getElementById('game-speed-indicator');
        if (indicator) {
            indicator.textContent = this.gameSpeed.toFixed(1) + 'x';
        }
        
        this.updateUI();
        EventEmitter.emit('settingChanged', { setting: 'speed', value: this.gameSpeed });
    },
    
    /**
     * 切换离线收益
     */
    toggleOffline() {
        this.offlineEnabled = !this.offlineEnabled;
        this.offlineMultiplier = this.offlineEnabled ? 1 : 0;
        this.updateUI();
        EventEmitter.emit('settingChanged', { setting: 'offline', value: this.offlineEnabled });
    },
    
    /**
     * 更新UI显示
     */
    updateUI() {
        const soundToggle = document.getElementById('sound-toggle');
        const offlineToggle = document.getElementById('offline-toggle');
        const speedSlider = document.getElementById('speed-slider');
        const speedValue = document.getElementById('speed-value');
        
        if (soundToggle) {
            soundToggle.classList.toggle('active', this.soundEnabled);
        }
        if (offlineToggle) {
            offlineToggle.classList.toggle('active', this.offlineEnabled);
        }
        if (speedSlider) {
            speedSlider.value = this.gameSpeed;
        }
        if (speedValue) {
            speedValue.textContent = this.gameSpeed.toFixed(1) + 'x';
        }
    },
    
    /**
     * 获取存档数据
     * @returns {object}
     */
    getSaveData() {
        return {
            soundEnabled: this.soundEnabled,
            gameSpeed: this.gameSpeed,
            offlineEnabled: this.offlineEnabled
        };
    },
    
    /**
     * 加载存档数据
     * @param {object} data - 存档数据
     */
    loadSaveData(data) {
        if (data.soundEnabled !== undefined) this.soundEnabled = data.soundEnabled;
        if (data.gameSpeed !== undefined) {
            this.gameSpeed = data.gameSpeed;
            GAME_CONFIG.globalMultiplier = this.gameSpeed;
        }
        if (data.offlineEnabled !== undefined) this.offlineEnabled = data.offlineEnabled;
        this.offlineMultiplier = this.offlineEnabled ? 1 : 0;
        this.updateUI();
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Settings;
}
