# getters 与 helpers

对应线上知识卡：[PINIA-4.2 getters 与 helpers](https://cordis.234.wiki/cards/7cd67ef1-dd60-4db6-a38d-a7ad6857b956)

## 本练习练什么

实现只依赖 state、访问其他 getter、返回函数接收参数的 getter，并用 `mapState`、`mapActions` 在 Options API 中访问。

## 涉及文件

- `src/stores/orders.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia getters-and-helpers
```

## TODO 位置

`src/stores/orders.js`：补全 `totalAmount`、`paidOrders`、`paidAmount`、`byStatus` 四个 getter。

## 完成标准（可观察结果）

- 页面初始显示总额 230、已支付 180、已支付 2 笔、待支付 1 笔。
- 点击“新增待支付订单（+10）”后总额变为 240、待支付变为 2 笔；新增已支付订单（+20）后已支付金额变为 200。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
