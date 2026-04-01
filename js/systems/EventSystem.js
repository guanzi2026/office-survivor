/**
 * 随机事件系统模块
 * 负责随机事件的触发和处理
 */

const EventSystem = {
    lastEventTime: 0,
    eventCooldown: 60000, // 1分钟冷却
    
    /**
     * 初始化事件系统
     */
    init() {
        this.lastEventTime = Date.now();
    },
    
    /**
     * 更新事件系统
     * @param {number} deltaTime - 时间差（毫秒）
     */
    update(deltaTime) {
        const now = Date.now();
        if (now - this.lastEventTime < this.eventCooldown) return;
        
        // 随机触发（每帧约0.1%概率）
        if (Math.random() < 0.001) {
            this.triggerRandomEvent();
            this.lastEventTime = now;
        }
    },
    
    /**
     * 触发随机事件
     */
    triggerRandomEvent() {
        const availableEvents = GAME_CONFIG.randomEvents.filter(e => {
            return Math.random() < e.probability;
        });
        
        if (availableEvents.length === 0) return;
        
        const event = availableEvents[Math.floor(Math.random() * availableEvents.length)];
        this.showEventModal(event);
    },
    
    /**
     * 显示事件弹窗
     * @param {object} event - 事件配置
     */
    showEventModal(event) {
        if (event.type === 'choice') {
            // 选择事件
            let choicesHtml = '';
            event.choices.forEach((choice, index) => {
                choicesHtml += `
                    <div class="event-choice" onclick="EventSystem.handleEventChoice('${event.id}', ${index})">
                        <div class="choice-text">${choice.text}</div>
                        <div class="choice-effect">${choice.desc}</div>
                    </div>
                `;
            });
            
            document.getElementById('event-icon').textContent = event.icon;
            document.getElementById('event-title').textContent = event.title;
            document.getElementById('event-desc').textContent = event.desc;
            document.getElementById('event-choices').innerHTML = choicesHtml;
            document.getElementById('event-modal-overlay').classList.add('active');
        } else {
            // 自动应用效果的事件
            if (event.effect) {
                for (const [resource, amount] of Object.entries(event.effect)) {
                    ResourceManager.addResource(resource, amount, 'event');
                }
            }
            
            const toastType = event.type === 'positive' ? 'success' : 'error';
            GameUI.showToast(`${event.title}: ${event.desc}`, toastType);
        }
        
        EventEmitter.emit('eventTriggered', { event });
    },
    
    /**
     * 处理事件选择
     * @param {string} eventId - 事件ID
     * @param {number} choiceIndex - 选项索引
     */
    handleEventChoice(eventId, choiceIndex) {
        const event = GAME_CONFIG.randomEvents.find(e => e.id === eventId);
        if (!event || !event.choices[choiceIndex]) return;
        
        const choice = event.choices[choiceIndex];
        if (choice.effect) {
            for (const [resource, amount] of Object.entries(choice.effect)) {
                ResourceManager.addResource(resource, amount, 'event_choice');
            }
        }
        
        document.getElementById('event-modal-overlay').classList.remove('active');
        GameUI.showToast(`选择了: ${choice.text}`, 'success');
        
        EventEmitter.emit('eventChoiceMade', { event, choice });
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EventSystem;
}
