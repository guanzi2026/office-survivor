/**
 * 结局界面模块
 * 负责游戏结局的展示
 */

const EndingUI = {
    /**
     * 显示结局
     * @param {string} endingId - 结局ID
     */
    showEnding(endingId) {
        const ending = GAME_CONFIG.endings.find(e => e.id === endingId);
        if (!ending) return;
        
        document.getElementById('ending-icon').textContent = ending.icon;
        document.getElementById('ending-title').textContent = ending.title;
        document.getElementById('ending-desc').textContent = ending.desc;
        
        // 统计信息
        const stats = GameCore.getStats();
        const resources = ResourceManager.getAllResources();
        
        document.getElementById('ending-stats').innerHTML = `
            <div class="ending-stat">
                <span>游戏时长</span>
                <span>${SaveLoadSystem.formatPlayTime(stats.playTime)}</span>
            </div>
            <div class="ending-stat">
                <span>总点击次数</span>
                <span>${stats.totalClicks}</span>
            </div>
            <div class="ending-stat">
                <span>解锁科技</span>
                <span>${stats.techUnlocked}</span>
            </div>
            <div class="ending-stat">
                <span>获得金钱</span>
                <span>${ResourceManager.formatNumber(resources.money?.totalEarned || 0)}</span>
            </div>
            <div class="ending-stat">
                <span>评价</span>
                <span>${ending.evaluation}</span>
            </div>
        `;
        
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('ending-ui').classList.add('active');
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EndingUI;
}
