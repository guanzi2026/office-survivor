/**
 * 全局事件总线模块
 * 用于模块间的解耦通信
 */

const EventEmitter = {
    events: {},
    
    /**
     * 订阅事件
     * @param {string} event - 事件名称
     * @param {function} callback - 回调函数
     */
    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    },
    
    /**
     * 取消订阅
     * @param {string} event - 事件名称
     * @param {function} callback - 回调函数
     */
    off(event, callback) {
        if (!this.events[event]) return;
        this.events[event] = this.events[event].filter(cb => cb !== callback);
    },
    
    /**
     * 触发事件
     * @param {string} event - 事件名称
     * @param {*} data - 传递的数据
     */
    emit(event, data) {
        if (!this.events[event]) return;
        this.events[event].forEach(callback => {
            try {
                callback(data);
            } catch (e) {
                console.error('Event callback error:', e);
            }
        });
    },
    
    /**
     * 一次性订阅（触发后自动取消）
     * @param {string} event - 事件名称
     * @param {function} callback - 回调函数
     */
    once(event, callback) {
        const onceCallback = (data) => {
            callback(data);
            this.off(event, onceCallback);
        };
        this.on(event, onceCallback);
    },
    
    /**
     * 清除所有事件监听
     */
    clear() {
        this.events = {};
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EventEmitter;
}
