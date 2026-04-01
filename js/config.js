/**
 * 游戏配置文件
 * 所有可自定义的内容都在这里配置
 */

const GAME_CONFIG = {
    // 游戏基本信息
    name: '社畜生存者',
    version: '1.1.0',
    globalMultiplier: 1,
    
    // 存档设置
    autoSaveInterval: 60000, // 1分钟
    maxOfflineHours: 8,
    maxSaveSlots: 3,
    
    // 资源类型配置
    resourceTypes: [
        { id: 'money', name: '金钱', icon: '💰', initial: 0 },
        { id: 'energy', name: '精力', icon: '⚡', initial: 100, max: 100 },
        { id: 'reputation', name: 'KPI', icon: '📊', initial: 0 },
        { id: 'skill', name: '技能', icon: '📚', initial: 0 }
    ],

    /**
     * 职级（按 KPI 晋升）；minReputation 为达到该职级所需最低 KPI
     */
    rankTiers: [
        { level: 1, minReputation: 0, title: '基层实习生', subtitle: '营业厅新手', duties: '充话费、办卡、引导 WiFi、打杂、背话术' },
        { level: 2, minReputation: 15, title: '营业厅营业员', subtitle: '正式基层', duties: '办套餐、装宽带登记、处理简单投诉、做台账' },
        { level: 3, minReputation: 45, title: '网格经理', subtitle: '片区组长', duties: '小区摆摊、扫楼、拉宽带、对接物业、冲小 KPI' },
        { level: 4, minReputation: 120, title: '区县部门主管', subtitle: '区 / 县公司中层', duties: '管小团队、盯日周数据、应付检查、协调装维' },
        { level: 5, minReputation: 350, title: '区县公司总经理', subtitle: '第一个关键节点', duties: '全区 / 县业务总负责、扛 KPI、对接政府、管全部门' },
        { level: 6, minReputation: 1000, title: '市公司部门经理', subtitle: '市场 / 政企 / 网络部', duties: '全市条线管理、定政策、下指标、督区县、写材料' },
        { level: 7, minReputation: 3500, title: '市公司总经理', subtitle: '第二个关键节点', duties: '全市经营总负责人、向省公司汇报、管全市人事预算' },
        { level: 8, minReputation: 12000, title: '省公司部门总经理', subtitle: '省市场 / 政企 / 云网', duties: '全省业务规划、资源分配、督各市、对接集团' },
        { level: 9, minReputation: 40000, title: '省公司董事长 / 总经理', subtitle: '第三个关键节点', duties: '全省一把手、战略、对外、集团考核、全省人事' },
        { level: 10, minReputation: 120000, title: '中国电信集团董事长 / 总经理', subtitle: '终极', duties: '全国战略、集团决策、副部级、对外合作、国家层面' }
    ],
    
    // 按钮配置（工作/点击内容，minRank 为所需职级）
    buttonTemplates: [
        { id: 'btn_lv1_phone', name: '充话费', icon: '📱', baseReward: { money: 8, reputation: 1 }, cooldown: 2000, energyCost: 4, minRank: 1, unlockCondition: null },
        { id: 'btn_lv1_misc', name: '办卡 · 打杂', icon: '📇', baseReward: { money: 6, skill: 1 }, cooldown: 2200, energyCost: 5, minRank: 1, unlockCondition: null },
        { id: 'btn_lv1_wifi', name: '引导 WiFi · 背话术', icon: '📶', baseReward: { reputation: 2, skill: 1 }, cooldown: 2500, energyCost: 4, minRank: 1, unlockCondition: null },
        { id: 'btn_lv2_plan', name: '办套餐', icon: '📋', baseReward: { money: 18, reputation: 2 }, cooldown: 2800, energyCost: 6, minRank: 2, unlockCondition: null },
        { id: 'btn_lv2_broadband', name: '装宽带登记', icon: '🛜', baseReward: { money: 14, skill: 2 }, cooldown: 3000, energyCost: 7, minRank: 2, unlockCondition: null },
        { id: 'btn_lv2_desk', name: '简单投诉 · 台账', icon: '📝', baseReward: { reputation: 4, money: 10 }, cooldown: 3200, energyCost: 7, minRank: 2, unlockCondition: null },
        { id: 'btn_lv3_stall', name: '小区摆摊', icon: '🏕️', baseReward: { money: 28, reputation: 5 }, cooldown: 3500, energyCost: 9, minRank: 3, unlockCondition: null },
        { id: 'btn_lv3_sweep', name: '扫楼 · 拉宽带', icon: '🏢', baseReward: { money: 24, skill: 3 }, cooldown: 3600, energyCost: 9, minRank: 3, unlockCondition: null },
        { id: 'btn_lv3_prop', name: '对接物业 · 冲 KPI', icon: '🤝', baseReward: { reputation: 6, money: 16 }, cooldown: 3800, energyCost: 10, minRank: 3, unlockCondition: null },
        { id: 'btn_lv4_team', name: '管小团队', icon: '👥', baseReward: { reputation: 10, money: 35 }, cooldown: 4000, energyCost: 11, minRank: 4, unlockCondition: null },
        { id: 'btn_lv4_data', name: '盯日周数据', icon: '📈', baseReward: { money: 40, skill: 5 }, cooldown: 4200, energyCost: 11, minRank: 4, unlockCondition: null },
        { id: 'btn_lv4_ops', name: '应付检查 · 协调装维', icon: '🔧', baseReward: { reputation: 8, money: 32 }, cooldown: 4400, energyCost: 12, minRank: 4, unlockCondition: null },
        { id: 'btn_lv5_kpi', name: '全区业务 · 扛 KPI', icon: '🎯', baseReward: { money: 80, reputation: 15 }, cooldown: 4800, energyCost: 14, minRank: 5, unlockCondition: null },
        { id: 'btn_lv5_gov', name: '对接政府', icon: '🏛️', baseReward: { reputation: 20, money: 60 }, cooldown: 5000, energyCost: 14, minRank: 5, unlockCondition: null },
        { id: 'btn_lv6_policy', name: '定政策 · 下指标', icon: '📜', baseReward: { money: 120, reputation: 18 }, cooldown: 5200, energyCost: 15, minRank: 6, unlockCondition: null },
        { id: 'btn_lv6_county', name: '督区县 · 写材料', icon: '✍️', baseReward: { skill: 12, reputation: 16 }, cooldown: 5400, energyCost: 16, minRank: 6, unlockCondition: null },
        { id: 'btn_lv7_city', name: '全市经营决策', icon: '🏙️', baseReward: { money: 220, reputation: 28 }, cooldown: 5600, energyCost: 17, minRank: 7, unlockCondition: null },
        { id: 'btn_lv7_budget', name: '管全市人事预算', icon: '💼', baseReward: { money: 180, skill: 20 }, cooldown: 5800, energyCost: 17, minRank: 7, unlockCondition: null },
        { id: 'btn_lv8_plan', name: '全省业务规划', icon: '🗺️', baseReward: { money: 400, reputation: 40 }, cooldown: 6000, energyCost: 18, minRank: 8, unlockCondition: null },
        { id: 'btn_lv8_group', name: '督市 · 对接集团', icon: '🏢', baseReward: { reputation: 45, skill: 25 }, cooldown: 6200, energyCost: 18, minRank: 8, unlockCondition: null },
        { id: 'btn_lv9_strat', name: '全省战略 · 对外', icon: '🌐', baseReward: { money: 900, reputation: 80 }, cooldown: 6500, energyCost: 19, minRank: 9, unlockCondition: null },
        { id: 'btn_lv9_hr', name: '集团考核 · 全省人事', icon: '⚖️', baseReward: { reputation: 100, money: 700 }, cooldown: 6600, energyCost: 19, minRank: 9, unlockCondition: null },
        { id: 'btn_lv10_nation', name: '全国战略 · 集团决策', icon: '🇨🇳', baseReward: { money: 2500, reputation: 200 }, cooldown: 7000, energyCost: 20, minRank: 10, unlockCondition: null },
        { id: 'btn_lv10_coop', name: '对外合作 · 国家层面', icon: '🤝', baseReward: { reputation: 250, skill: 80 }, cooldown: 7200, energyCost: 20, minRank: 10, unlockCondition: null }
    ],
    
    // 科技树配置（费用偏低、节点更多，曲线更平滑）
    techBranches: [
        {
            id: 'branch_efficiency',
            name: '一线效率',
            nodes: [
                {
                    id: 'tech_1',
                    name: '营业厅熟练工',
                    desc: '「充话费」收益+22%',
                    cost: { money: 18 },
                    effect: { type: 'multiplier', target: 'button_btn_lv1_phone', value: 1.22 },
                    prerequisites: []
                },
                {
                    id: 'tech_2',
                    name: '办卡话术',
                    desc: '「办卡 · 打杂」收益+22%',
                    cost: { money: 32, skill: 3 },
                    effect: { type: 'multiplier', target: 'button_btn_lv1_misc', value: 1.22 },
                    prerequisites: ['tech_1']
                },
                {
                    id: 'tech_3',
                    name: '话术与引流',
                    desc: '「引导 WiFi · 背话术」收益+22%',
                    cost: { money: 48, skill: 6 },
                    effect: { type: 'multiplier', target: 'button_btn_lv1_wifi', value: 1.22 },
                    prerequisites: ['tech_2']
                },
                {
                    id: 'tech_4',
                    name: '时间管理',
                    desc: '所有工作冷却-12%',
                    cost: { money: 72, skill: 10 },
                    effect: { type: 'globalCooldown', value: 0.88 },
                    prerequisites: ['tech_3']
                },
                {
                    id: 'tech_5',
                    name: '套餐熟练度',
                    desc: '「办套餐」收益+20%',
                    cost: { money: 95, reputation: 12 },
                    effect: { type: 'multiplier', target: 'button_btn_lv2_plan', value: 1.2 },
                    prerequisites: ['tech_4']
                },
                {
                    id: 'tech_6',
                    name: '装机登记提速',
                    desc: '「装宽带登记」收益+20%',
                    cost: { money: 118, skill: 14 },
                    effect: { type: 'multiplier', target: 'button_btn_lv2_broadband', value: 1.2 },
                    prerequisites: ['tech_5']
                }
            ]
        },
        {
            id: 'branch_passive',
            name: '被动收入',
            nodes: [
                {
                    id: 'tech_7',
                    name: '理财习惯',
                    desc: '每秒 +0.35 金钱',
                    cost: { money: 52 },
                    effect: { type: 'passive', resource: 'money', value: 0.35 },
                    prerequisites: []
                },
                {
                    id: 'tech_8',
                    name: '副业渠道',
                    desc: '每秒 +0.45 金钱',
                    cost: { money: 88, skill: 8 },
                    effect: { type: 'passive', resource: 'money', value: 0.45 },
                    prerequisites: ['tech_7']
                },
                {
                    id: 'tech_9',
                    name: '资产滚雪球',
                    desc: '每秒 +0.55 金钱',
                    cost: { money: 135, skill: 18 },
                    effect: { type: 'passive', resource: 'money', value: 0.55 },
                    prerequisites: ['tech_8']
                },
                {
                    id: 'tech_10',
                    name: '知识变现',
                    desc: '每秒 +0.35 技能',
                    cost: { money: 155, skill: 28 },
                    effect: { type: 'passive', resource: 'skill', value: 0.35 },
                    prerequisites: ['tech_9']
                },
                {
                    id: 'tech_11',
                    name: '绩效沉淀',
                    desc: '每秒 +0.12 KPI',
                    cost: { money: 175, reputation: 25 },
                    effect: { type: 'passive', resource: 'reputation', value: 0.12 },
                    prerequisites: ['tech_10']
                }
            ]
        },
        {
            id: 'branch_digital',
            name: '渠道与数字化',
            nodes: [
                {
                    id: 'tech_12',
                    name: '摆摊曝光',
                    desc: '「小区摆摊」收益+18%',
                    cost: { money: 128, skill: 20 },
                    effect: { type: 'multiplier', target: 'button_btn_lv3_stall', value: 1.18 },
                    prerequisites: []
                },
                {
                    id: 'tech_13',
                    name: '扫楼攻坚',
                    desc: '「扫楼 · 拉宽带」收益+18%',
                    cost: { money: 148, reputation: 32 },
                    effect: { type: 'multiplier', target: 'button_btn_lv3_sweep', value: 1.18 },
                    prerequisites: ['tech_12']
                },
                {
                    id: 'tech_14',
                    name: '数据看板',
                    desc: '「盯日周数据」收益+15%',
                    cost: { money: 185, skill: 32 },
                    effect: { type: 'multiplier', target: 'button_btn_lv4_data', value: 1.15 },
                    prerequisites: ['tech_13']
                },
                {
                    id: 'tech_15',
                    name: '中层统筹',
                    desc: '「全区业务 · 扛 KPI」收益+12%',
                    cost: { money: 220, reputation: 48 },
                    effect: { type: 'multiplier', target: 'button_btn_lv5_kpi', value: 1.12 },
                    prerequisites: ['tech_14']
                }
            ]
        },
        {
            id: 'branch_special',
            name: '精力与 KPI',
            nodes: [
                {
                    id: 'tech_16',
                    name: '精力管理',
                    desc: '精力上限 +40',
                    cost: { skill: 12 },
                    effect: { type: 'maxEnergy', value: 40 },
                    prerequisites: []
                },
                {
                    id: 'tech_17',
                    name: '咖啡续命',
                    desc: '精力上限 +25',
                    cost: { money: 95 },
                    effect: { type: 'maxEnergy', value: 25 },
                    prerequisites: ['tech_16']
                },
                {
                    id: 'tech_18',
                    name: '绩效导向',
                    desc: 'KPI 获取 +35%',
                    cost: { reputation: 18, money: 85 },
                    effect: { type: 'multiplier', target: 'reputation', value: 1.35 },
                    prerequisites: []
                },
                {
                    id: 'tech_19',
                    name: '材料与汇报',
                    desc: '「督区县 · 写材料」收益+15%',
                    cost: { money: 210, skill: 38 },
                    effect: { type: 'multiplier', target: 'button_btn_lv6_county', value: 1.15 },
                    prerequisites: ['tech_18']
                },
                {
                    id: 'tech_20',
                    name: '全省视野',
                    desc: '「全省业务规划」收益+12%',
                    cost: { money: 280, reputation: 72 },
                    effect: { type: 'multiplier', target: 'button_btn_lv8_plan', value: 1.12 },
                    prerequisites: ['tech_19']
                }
            ]
        }
    ],
    
    // 随机事件配置
    randomEvents: [
        {
            id: 'event_1',
            type: 'positive',
            title: '意外奖金',
            desc: '老板心情好，给你发了奖金！',
            icon: '🎉',
            probability: 0.1,
            effect: { money: 100 }
        },
        {
            id: 'event_2',
            type: 'positive',
            title: '技术突破',
            desc: '你解决了一个难题，技能大增！',
            icon: '💡',
            probability: 0.08,
            effect: { skill: 20 }
        },
        {
            id: 'event_3',
            type: 'negative',
            title: '系统崩溃',
            desc: '生产环境出问题了，加班修复！',
            icon: '💥',
            probability: 0.05,
            effect: { energy: -30 }
        },
        {
            id: 'event_4',
            type: 'negative',
            title: '被老板骂',
            desc: '项目延期，老板很生气！',
            icon: '😤',
            probability: 0.06,
            effect: { reputation: -10, energy: -10 }
        },
        {
            id: 'event_5',
            type: 'choice',
            title: '加班选择',
            desc: '项目紧急，是否选择加班？',
            icon: '🤔',
            probability: 0.08,
            choices: [
                { text: '接受加班', effect: { money: 100, energy: -40 }, desc: '获得金钱，大量消耗精力' },
                { text: '拒绝加班', effect: { reputation: -10 }, desc: 'KPI 下滑' }
            ]
        },
        {
            id: 'event_6',
            type: 'choice',
            title: '培训机会',
            desc: '公司提供免费培训，是否参加？',
            icon: '📚',
            probability: 0.07,
            choices: [
                { text: '参加培训', effect: { skill: 30, energy: -20 }, desc: '获得技能，消耗精力' },
                { text: '在家休息', effect: { energy: 30 }, desc: '恢复精力' }
            ]
        }
    ],
    
    // 结局配置
    endings: [
        {
            id: 'ending_rich',
            title: '财富自由',
            desc: '你通过不懈努力，终于实现了财富自由，可以提前退休了！',
            icon: '💎',
            condition: { resource: 'money', amount: 10000 },
            evaluation: '你是真正的社畜之王！'
        },
        {
            id: 'ending_expert',
            title: '技术大神',
            desc: '你的技术能力达到了巅峰，成为业界公认的技术大神！',
            icon: '👨‍💻',
            condition: { resource: 'skill', amount: 1000 },
            evaluation: '代码改变世界！'
        },
        {
            id: 'ending_social',
            title: '绩效之星',
            desc: '你的 KPI 与业绩持续领跑，成为标杆！',
            icon: '🤝',
            condition: { resource: 'reputation', amount: 500 },
            evaluation: '指标就是话语权！'
        }
    ]
};

/**
 * 职级计算（依赖 ResourceManager，仅运行时调用）
 */
const RankHelper = {
    getTierByReputation(rep) {
        const tiers = GAME_CONFIG.rankTiers;
        let best = tiers[0];
        for (const t of tiers) {
            if (rep >= t.minReputation) best = t;
        }
        return best;
    },
    getPlayerTier() {
        if (typeof ResourceManager === 'undefined') return GAME_CONFIG.rankTiers[0];
        return this.getTierByReputation(ResourceManager.getResource('reputation'));
    },
    getPlayerRankLevel() {
        return this.getPlayerTier().level;
    },
    getNextTier(currentLevel) {
        return GAME_CONFIG.rankTiers.find(t => t.level === currentLevel + 1) || null;
    }
};

// 导出配置（如果在模块环境中使用）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GAME_CONFIG;
}
