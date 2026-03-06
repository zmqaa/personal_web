// 导航菜单项配置
export const navigationItems = [
  { 
    label: 'Dashboard', 
    href: '/', 
    description: '数据总览'
  },
  { 
    label: '动漫追番', 
    href: '/anime', 
    description: '追番管理'
  },
  { 
    label: '服务订阅', 
    href: '/memberships', 
    description: '订阅管理'
  },
  { 
    label: '购物记录', 
    href: '/shopping', 
    description: '待购物品'
  },
  { 
    label: '资产盘点', 
    href: '/inventory', 
    description: '个人资产管理与分析'
  },
  { 
    label: '计划灵感', 
    href: '/roadmap', 
    description: '未来规划'
  },
  { 
    label: '财务控制', 
    href: '/finance', 
    description: '生活状态管理'
  },
  { 
    label: 'AI 聊天', 
    href: '/chat', 
    description: '日常随笔与陪伴'
  },
];

export const config = {
  appName: 'VIOLET',
  version: 'v0.3.0',
  startDate: 'Since 2026',
};
