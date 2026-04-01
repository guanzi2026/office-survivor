/**
 * 游戏核心模块
 * 负责游戏的初始化、主循环和生命周期管理
 */

const GameCore = {
    isRunning: false,
    startTime: 0,
    playTime: 0,
    lastTick: 0,
    stats: {
        totalClicks: 0,
        techUnlocked: 0
    },
    autoSaveTimer: null,
    
    /**
     * 初始化游戏
     */
    init() {
        // 初始化各系统
        SaveLoadSystem.init();
        ResourceManager.init();
        ButtonSystem.init();
        TechTreeSystem.init();
        Settings.init();
        MainMenu.init();
        
        // 绑定事件
        EventEmitter.on('buttonClicked', () => {
            this.stats.totalClicks++;
        });
        
        EventEmitter.on('techUnlocked', () => {
            this.stats.techUnlocked++;
        });
        
        // 隐藏加载画面
        document.getElementById('loading-screen').classList.add('hidden');
        
        // 显示主菜单
        this.showScreen('main-menu');
    },
    
    /**
     * 开始新游戏
     */
    startNewGame() {
        this.showScreen('game-ui');
        this.resetGame();
        this.startGame(true);
    },
    
    /**
     * 重置游戏状态
     */
    resetGame() {
        ResourceManager.init();
        ButtonSystem.init();
        TechTreeSystem.init();
        this.playTime = 0;
        this.stats = { totalClicks: 0, techUnlocked: 0 };
    },
    
    /**
     * 启动游戏
     * @param {boolean} isNewGame - 是否新游戏
     */
    startGame(isNewGame) {
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
            this.autoSaveTimer = null;
        }
        this.isRunning = true;
        this.startTime = Date.now();
        this.lastTick = Date.now();
        
        GameUI.init();
        
        if (!isNewGame) {
            OfflineSystem.onGameStart();
        } else {
            OfflineSystem.init();
        }
        
        // 启动游戏循环
        this.gameLoop();
        
        // 启动自动存档
        this.autoSaveTimer = setInterval(() => {
            SaveLoadSystem.autoSave();
        }, GAME_CONFIG.autoSaveInterval);
        
        // 启动事件系统
        EventSystem.init();
    },
    
    /**
     * 游戏主循环
     */
    gameLoop() {
        if (!this.isRunning) return;
        
        const now = Date.now();
        const deltaTime = now - this.lastTick;
        this.lastTick = now;
        
        // 更新游戏时间
        this.playTime += Math.floor(deltaTime / 1000);
        GameUI.updatePlayTime(this.playTime);
        
        // 更新各系统
        ResourceManager.update(deltaTime * Settings.gameSpeed);
        ButtonSystem.update(deltaTime * Settings.gameSpeed);
        EventSystem.update(deltaTime);
        
        // 更新UI
        GameUI.updateButtons();
        
        // 检查结局条件
        this.checkEndings();
        
        requestAnimationFrame(() => this.gameLoop());
    },
    
    /**
     * 检查是否触发结局
     */
    checkEndings() {
        for (const ending of GAME_CONFIG.endings) {
            if (ending.condition) {
                const value = ResourceManager.getResource(ending.condition.resource);
                if (value >= ending.condition.amount) {
                    this.triggerEnding(ending.id);
                    break;
                }
            }
        }
    },
    
    /**
     * 触发结局
     * @param {string} endingId - 结局ID
     */
    triggerEnding(endingId) {
        this.isRunning = false;
        clearInterval(this.autoSaveTimer);
        EndingUI.showEnding(endingId);
    },
    
    /**
     * 显示指定界面
     * @param {string} screenId - 界面ID
     */
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },
    
    /**
     * 返回主菜单
     */
    returnToMenu() {
        this.isRunning = false;
        clearInterval(this.autoSaveTimer);
        SaveLoadSystem.autoSave();
        this.showScreen('main-menu');
        MainMenu.showMainButtons();
    },
    
    /**
     * 重新开始游戏
     */
    restartGame() {
        this.resetGame();
        this.startGame(true);
    },
    
    /**
     * 确认返回主菜单
     */
    confirmReturnToMenu() {
        GameUI.showModal({
            title: '确认退出',
            content: '返回主菜单将自动保存当前进度，是否继续？',
            actions: [
                { text: '取消', class: 'btn-secondary', callback: () => GameUI.hideModal() },
                { text: '确认', class: 'btn-primary', callback: () => {
                    GameUI.hideModal();
                    this.returnToMenu();
                }}
            ]
        });
    },
    
    /**
     * 获取游戏时长
     * @returns {number}
     */
    getPlayTime() {
        return this.playTime;
    },
    
    /**
     * 设置游戏时长
     * @param {number} seconds - 秒数
     */
    setPlayTime(seconds) {
        this.playTime = seconds;
    },
    
    /**
     * 获取统计数据
     * @returns {object}
     */
    getStats() {
        return {
            ...this.stats,
            playTime: this.playTime
        };
    },
    
    /**
     * 加载统计数据
     * @param {object} stats - 统计数据
     */
    loadStats(stats) {
        if (!stats) return;
        if (typeof stats.playTime === 'number' && !Number.isNaN(stats.playTime)) {
            this.playTime = stats.playTime;
        }
        const { playTime: _pt, ...rest } = stats;
        this.stats = { ...this.stats, ...rest };
    }
};

// 页面加载完成后初始化
window.onload = () => {
    GameCore.init();
};

// 后台处理
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 页面隐藏时保存
        if (GameCore.isRunning) {
            SaveLoadSystem.autoSave();
        }
    } else {
        // 页面显示时计算离线收益
        if (GameCore.isRunning) {
            OfflineSystem.onGameStart();
        }
    }
});

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameCore;
}
