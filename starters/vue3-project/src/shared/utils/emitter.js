import mitt from 'mitt'

// 一个应用只创建一个 emitter。
// 组件只 import 这个模块，不需要在 app.use 里注入。
const emitter = mitt()

export default emitter
