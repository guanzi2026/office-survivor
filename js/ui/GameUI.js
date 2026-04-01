/**
 * 游戏主界面模块
 * 负责游戏内所有UI的渲染和交互
 */

const GameUI = {
    currentPanel: 'buttons',
    _lastRankLevel: null,
    
    /**
     * 初始化游戏界面
     */
    init() {
        this._lastRankLevel = null;
        this.renderResourceBar();
        this.renderButtons();
        this.renderTechTree();
        this.updateRankDisplay();
        this.bindEvents();
        if (typeof GameCore !== 'undefined') {
            this.updatePlayTime(GameCore.getPlayTime());
        }
    },
    
    /**
     * 绑定事件监听
     */
    bindEvents() {
        if (this._eventsBound) return;
        this._eventsBound = true;
        // 监听资源变化
        EventEmitter.on('resourceChanged', (data) => {
            this.updateResourceDisplay(data.type);
            if (data.type === 'reputation') {
                this.updateRankDisplay();
                this.renderButtons();
            }
        });
        
        // 监听按钮解锁
        EventEmitter.on('buttonUnlocked', (data) => {
            this.renderButtons();
            this.showToast(`解锁新工作: ${data.button.name}`, 'success');
        });
        
        // 监听科技解锁
        EventEmitter.on('techUnlocked', (data) => {
            this.renderTechTree();
            this.showToast(`解锁科技: ${data.node.name}`, 'success');
        });
    },
    
    /**
     * 渲染资源栏
     */
    renderResourceBar() {
        const container = document.getElementById('resource-bar');
        let html = '';
        
        GAME_CONFIG.resourceTypes.forEach(type => {
            html += `
                <div class="resource-item" id="resource-${type.id}">
                    <div class="resource-icon">${type.icon}</div>
                    <div class="resource-info">
                        <span class="resource-name">${type.name}</span>
                        <span class="resource-value" id="resource-value-${type.id}">0</span>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    /**
     * 更新资源显示
     * @param {string} type - 资源类型
     */
    updateResourceDisplay(type) {
        const valueEl = document.getElementById(`resource-value-${type}`);
        if (!valueEl) return;
        
        const value = ResourceManager.getResource(type);
        const max = ResourceManager.resources[type]?.max;
        
        let displayText = ResourceManager.formatNumber(value);
        if (max && max !== Infinity) {
            displayText += `/${ResourceManager.formatNumber(max)}`;
        }
        
        // 添加变化动画
        const oldValue = parseFloat(valueEl.textContent) || 0;
        valueEl.classList.remove('increase', 'decrease');
        
        if (value > oldValue) {
            valueEl.classList.add('increase');
        } else if (value < oldValue) {
            valueEl.classList.add('decrease');
        }
        
        valueEl.textContent = displayText;
        
        setTimeout(() => {
            valueEl.classList.remove('increase', 'decrease');
        }, 300);
    },
    
    /**
     * 更新职级显示
     */
    updateRankDisplay() {
        const tier = RankHelper.getPlayerTier();
        const badge = document.getElementById('rank-badge');
        const titleEl = document.getElementById('rank-title');
        const subEl = document.getElementById('rank-subtitle');
        const dutiesEl = document.getElementById('rank-duties');
        const nextEl = document.getElementById('rank-next');
        if (!badge || !tier) return;
        badge.textContent = 'Lv' + tier.level;
        if (titleEl) titleEl.textContent = tier.title;
        if (subEl) subEl.textContent = tier.subtitle;
        if (dutiesEl) dutiesEl.textContent = tier.duties;
        if (nextEl) {
            const next = RankHelper.getNextTier(tier.level);
            if (next) {
                const need = next.minReputation;
                const cur = ResourceManager.getResource('reputation');
                const left = Math.max(0, Math.ceil(need - cur));
                nextEl.textContent = left > 0
                    ? `下一职级（Lv${next.level}）还需 KPI ${left}`
                    : `已达到 Lv${next.level} 晋升条件`;
            } else {
                nextEl.textContent = '已达最高职级';
            }
        }
        if (this._lastRankLevel !== null && tier.level > this._lastRankLevel) {
            this.showToast(`晋升：Lv${tier.level} ${tier.title}`, 'success');
        }
        this._lastRankLevel = tier.level;
    },
    
    /**
     * 渲染按钮网格
     */
    renderButtons() {
        const container = document.getElementById('button-grid');
        const buttons = Object.values(ButtonSystem.getAllButtons()).sort((a, b) => {
            const ma = a.minRank != null ? a.minRank : 1;
            const mb = b.minRank != null ? b.minRank : 1;
            if (ma !== mb) return ma - mb;
            return String(a.name).localeCompare(String(b.name), 'zh-CN');
        });
        const playerRank = RankHelper.getPlayerRankLevel();
        
        let html = '';
        buttons.forEach(button => {
            const locked = !button.unlocked;
            const minR = button.minRank != null ? button.minRank : 1;
            const rankLocked = locked && playerRank < minR;
            const rewardText = Object.entries(button.baseReward)
                .map(([res, amt]) => {
                    const type = GAME_CONFIG.resourceTypes.find(t => t.id === res);
                    return `${type?.icon || ''}+${amt}`;
                })
                .join(' ');
            let rewardLine = rewardText;
            if (locked) {
                if (rankLocked) {
                    rewardLine = `需 Lv${minR}`;
                } else if (button.unlockCondition) {
                    const u = button.unlockCondition;
                    const type = GAME_CONFIG.resourceTypes.find(t => t.id === u.resource);
                    rewardLine = `需 ${type?.name || u.resource} ${u.amount}`;
                } else {
                    rewardLine = '???';
                }
            }
            
            html += `
                <div class="action-button ${locked ? 'locked' : ''}" 
                     id="button-${button.id}"
                     onclick="GameUI.onButtonClick('${button.id}', event)">
                    <div class="action-button-icon">${button.icon}</div>
                    <div class="action-button-name">${button.name}</div>
                    <div class="action-button-reward">${rewardLine}</div>
                    ${button.energyCost > 0 ? `<div class="action-button-cost">⚡${button.energyCost}</div>` : ''}
                    <div class="cooldown-overlay" id="cooldown-${button.id}"></div>
                    <div class="cooldown-text" id="cooldown-text-${button.id}"></div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    /**
     * 按钮点击处理
     * @param {string} id - 按钮ID
     * @param {Event} event - 点击事件
     */
    onButtonClick(id, event) {
        const button = ButtonSystem.getButton(id);
        if (!button || !button.unlocked) return;
        
        if (ButtonSystem.clickButton(id)) {
            this.showFloatingText(event.target.closest('.action-button'), '+收益');
        }
    },
    
    /**
     * 显示浮动文字
     * @param {HTMLElement} element - 目标元素
     * @param {string} text - 文字内容
     */
    showFloatingText(element, text) {
        const rect = element.getBoundingClientRect();
        const floatEl = document.createElement('div');
        floatEl.className = 'floating-text';
        floatEl.textContent = text;
        floatEl.style.left = `${rect.left + rect.width / 2}px`;
        floatEl.style.top = `${rect.top}px`;
        floatEl.style.color = '#27ae60';
        document.body.appendChild(floatEl);
        
        setTimeout(() => floatEl.remove(), 1000);
    },
    
    /**
     * 更新按钮冷却显示
     */
    updateButtons() {
        Object.keys(ButtonSystem.buttons).forEach(id => {
            const cooldown = ButtonSystem.getCooldown(id);
            const overlay = document.getElementById(`cooldown-${id}`);
            const text = document.getElementById(`cooldown-text-${id}`);
            const button = ButtonSystem.getButton(id);
            
            if (overlay && button) {
                if (cooldown > 0) {
                    const percent = (cooldown / button.cooldown) * 100;
                    overlay.style.height = `${percent}%`;
                    text.textContent = `${(cooldown / 1000).toFixed(1)}s`;
                } else {
                    overlay.style.height = '0%';
                    text.textContent = '';
                }
            }
        });
    },
    
    /**
     * 渲染科技树
     */
    renderTechTree() {
        const container = document.getElementById('tech-branches');
        const branches = TechTreeSystem.getAllBranches();
        
        let html = '';
        Object.values(branches).forEach(branch => {
            html += `
                <div class="tech-branch">
                    <div class="tech-branch-title">${branch.name}</div>
                    <div class="tech-nodes">
            `;
            
            Object.values(branch.nodes).forEach(node => {
                const unlocked = TechTreeSystem.isUnlocked(node.id);
                const available = TechTreeSystem.checkTechUnlock(node.id);
                const costText = Object.entries(node.cost)
                    .map(([res, amt]) => {
                        const type = GAME_CONFIG.resourceTypes.find(t => t.id === res);
                        return `${type?.icon || ''}${amt}`;
                    })
                    .join(' ');
                
                html += `
                    <div class="tech-node ${unlocked ? 'unlocked' : available ? 'available' : 'locked'}"
                         onclick="GameUI.onTechClick('${node.id}')">
                        <div class="tech-node-name">${node.name}</div>
                        <div class="tech-node-desc">${node.desc}</div>
                        ${!unlocked ? `<div class="tech-node-cost">${costText}</div>` : '<div class="tech-node-cost">✓ 已解锁</div>'}
                    </div>
                `;
            });
            
            html += '</div></div>';
        });
        
        container.innerHTML = html;
    },
    
    /**
     * 科技点击处理
     * @param {string} id - 科技ID
     */
    onTechClick(id) {
        if (TechTreeSystem.isUnlocked(id)) {
            this.showToast('该科技已解锁', 'success');
            return;
        }
        
        if (!TechTreeSystem.checkTechUnlock(id)) {
            this.showToast('前置条件未满足或资源不足', 'error');
            return;
        }
        
        // 查找科技信息
        let node = null;
        for (const branch of Object.values(TechTreeSystem.getAllBranches())) {
            if (branch.nodes[id]) {
                node = branch.nodes[id];
                break;
            }
        }
        
        if (node) {
            const costText = Object.entries(node.cost)
                .map(([res, amt]) => {
                    const type = GAME_CONFIG.resourceTypes.find(t => t.id === res);
                    return `${type?.name || res}: ${amt}`;
                })
                .join(', ');
            
            this.showModal({
                title: '解锁科技',
                content: `
                    <p><strong>${node.name}</strong></p>
                    <p>${node.desc}</p>
                    <p>消耗: ${costText}</p>
                `,
                actions: [
                    { text: '取消', class: 'btn-secondary', callback: () => this.hideModal() },
                    { text: '解锁', class: 'btn-primary', callback: () => {
                        if (TechTreeSystem.unlockTech(id)) {
                            this.hideModal();
                        } else {
                            this.showToast('解锁失败', 'error');
                        }
                    }}
                ]
            });
        }
    },
    
    /**
     * 切换面板
     * @param {string} panel - 面板名称
     */
    switchPanel(panel) {
        this.currentPanel = panel;
        
        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach((el, index) => {
            el.classList.toggle('active', 
                (panel === 'buttons' && index === 0) ||
                (panel === 'tech' && index === 1) ||
                (panel === 'settings' && index === 2) ||
                (panel === 'rewards' && index === 3)
            );
        });
        
        // 显示对应面板
        document.getElementById('panel-buttons').classList.toggle('active', panel === 'buttons');
        document.getElementById('panel-tech').classList.toggle('active', panel === 'tech');
        document.getElementById('panel-settings').classList.toggle('active', panel === 'settings');
    },
    
    /**
     * 显示弹窗
     * @param {object} options - 弹窗配置
     */
    showModal({ title, content, actions }) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-content').innerHTML = content;
        
        const actionsContainer = document.getElementById('modal-actions');
        actionsContainer.innerHTML = '';
        
        actions.forEach(action => {
            const btn = document.createElement('button');
            btn.className = `btn ${action.class}`;
            btn.textContent = action.text;
            btn.onclick = action.callback;
            actionsContainer.appendChild(btn);
        });
        
        document.getElementById('modal-overlay').classList.add('active');
    },
    
    /**
     * 隐藏弹窗
     */
    hideModal() {
        document.getElementById('modal-overlay').classList.remove('active');
    },
    
    /**
     * 显示提示消息
     * @param {string} message - 消息内容
     * @param {string} type - 类型（success/error）
     */
    showToast(message, type = '') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    },
    
    /**
     * 更新游戏时长显示
     * @param {number} seconds - 秒数
     */
    updatePlayTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        document.getElementById('game-playtime').textContent = 
            `游戏时长: ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameUI;
}
