// 初始数据。真实项目通常来自接口，这里先用静态数据，避免后端干扰练习。
export const seedTasks = [
  {
    id: 'task-ref',
    title: '把 ref 与 reactive 的区别讲清楚',
    category: '响应式',
    priority: 'high',
    done: false,
    createdAt: '2026-12-01T08:30:00.000Z'
  },
  {
    id: 'task-computed',
    title: '用 computed 计算计划完成率',
    category: '计算属性',
    priority: 'medium',
    done: true,
    createdAt: '2026-12-01T09:10:00.000Z'
  },
  {
    id: 'task-slots',
    title: '给任务面板补一个 footer 插槽',
    category: '组件',
    priority: 'low',
    done: false,
    createdAt: '2026-12-01T10:00:00.000Z'
  },
  {
    id: 'task-mitt',
    title: '添加任务后发一条 toast',
    category: '组件通信',
    priority: 'medium',
    done: false,
    createdAt: '2026-12-01T11:20:00.000Z'
  }
]
