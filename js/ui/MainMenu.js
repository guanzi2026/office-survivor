/**
 * 主菜单界面模块
 * 负责主菜单的显示和存档管理
 */

const MainMenu = {
    /**
     * 初始化主菜单
     */
    init() {
        this.renderSaveSlots();
    },
    
    /**
     * 显示主按钮
     */
    showMainButtons() {
        document.getElementById('menu-main-buttons').classList.remove('hidden');
        document.getElementById('save-slots-container').classList.add('hidden');
        document.getElementById('menu-back-button').classList.add('hidden');
    },
    
    /**
     * 显示读取菜单
     */
    showLoadMenu() {
        this.renderSaveSlots();
        document.getElementById('menu-main-buttons').classList.add('hidden');
        document.getElementById('save-slots-container').classList.remove('hidden');
        document.getElementById('menu-back-button').classList.remove('hidden');
    },
    
    /**
     * 显示设置提示
     */
    showSettings() {
        GameUI.showToast('设置可在游戏内调整', 'success');
    },
    
    /**
     * 渲染存档列表
     */
    renderSaveSlots() {
        const container = document.getElementById('save-slots-container');
        const saves = SaveLoadSystem.getAllSaveInfo();
        
        let html = '';
        saves.forEach((save, index) => {
            const slotName = index === 0 ? '自动存档' : `存档 ${index}`;
            
            if (!save) {
                html += `
                    <div class="save-slot empty" onclick="MainMenu.onEmptySlotClick(${index})">
                        <div class="save-slot-header">
                            <span class="save-slot-name">${slotName}</span>
                        </div>
                        <div class="save-slot-info">空存档位</div>
                    </div>
                `;
            } else {
                const date = new Date(save.timestamp);
                const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
                const playTime = SaveLoadSystem.formatPlayTime(save.playTime);
                
                html += `
                    <div class="save-slot save-slot-has-data" role="button" tabindex="0" onclick="MainMenu.enterLoadedGame(${index})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();MainMenu.enterLoadedGame(${index});}">
                        <div class="save-slot-header">
                            <span class="save-slot-name">${slotName}</span>
                            <span class="save-slot-time">${dateStr}</span>
                        </div>
                        <div class="save-slot-info">
                            <span>⏱️ ${playTime}</span>
                            <span>💰 ${ResourceManager.formatNumber(save.resources?.money?.current || 0)}</span>
                            <span>🔬 ${save.techProgress}科技</span>
                        </div>
                        ${index > 0 ? `<div class="save-slot-actions">
                            <button type="button" class="btn btn-danger" onclick="event.stopPropagation(); MainMenu.deleteSave(${index})">删除</button>
                        </div>` : ''}
                    </div>
                `;
            }
        });
        
        container.innerHTML = html;
    },
    
    /**
     * 点击空存档槽
     * @param {number} slot - 存档位
     */
    onEmptySlotClick(slot) {
        if (slot === 0) return; // 自动存档不能手动创建
        
        GameUI.showModal({
            title: '确认存档',
            content: `将当前进度保存到存档 ${slot}？`,
            actions: [
                { text: '取消', class: 'btn-secondary', callback: () => GameUI.hideModal() },
                { text: '确认', class: 'btn-primary', callback: () => {
                    SaveLoadSystem.saveGame(slot);
                    MainMenu.renderSaveSlots();
                    GameUI.hideModal();
                }}
            ]
        });
    },
    
    /**
     * 读档并进入游戏（须先切换到游戏界面，否则主菜单仍显示、逻辑在后台跑）
     * @param {number} slot - 存档位
     * @returns {boolean}
     */
    enterLoadedGame(slot) {
        if (!SaveLoadSystem.loadGame(slot)) {
            GameUI.showToast('存档读取失败！', 'error');
            return false;
        }
        GameCore.showScreen('game-ui');
        GameCore.startGame(false);
        if (SaveLoadSystem._lastLoadVersionMismatch) {
            GameUI.showToast('存档读取成功！版本已更新，科技树需重新解锁（资源与 KPI 保留）。', 'success');
        } else {
            GameUI.showToast('存档读取成功！', 'success');
        }
        return true;
    },
    
    /**
     * 删除存档
     * @param {number} slot - 存档位
     */
    deleteSave(slot) {
        GameUI.showModal({
            title: '确认删除',
            content: `确定要删除存档 ${slot} 吗？此操作不可恢复。`,
            actions: [
                { text: '取消', class: 'btn-secondary', callback: () => GameUI.hideModal() },
                { text: '删除', class: 'btn-danger', callback: () => {
                    SaveLoadSystem.deleteSave(slot);
                    MainMenu.renderSaveSlots();
                    GameUI.hideModal();
                    GameUI.showToast('存档已删除', 'success');
                }}
            ]
        });
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainMenu;
}
