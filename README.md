# 青虹记账

个人开发的记账小程序。uni-app + Vue3 + TypeScript，数据存 uniCloud。

**在线体验**：https://static-mp-f23d7576-9c03-4efb-ad69-19a54ca605d8.next.bspapp.com

可手机浏览器打开，第一次进来是空账号，记两笔就能看到效果。

## 能做什么

- 记账：金额、收支类型、分类、去向/来源、日期、账户、备注
- 首页：总资产、本月收支、最近账单，下拉刷新
- 统计：按月切换、收支切换、分类排行
- 账单：按月份和收支筛选，按日期分组，组头有当天小计
- 账户：现金、微信、支付宝、银行卡可以分开记，每个账户余额单独算
- 我的：昵称、头像、背景图、注销

## 技术栈

uni-app（Vue3 + `<script setup>` + TypeScript）、Pinia、uniCloud（9 个云函数 + 云数据库 + 云存储）。

## 三个踩过的坑

**记满 100 条，旧账单「消失」了**
uniCloud 的 `get()` 一次最多返回 100 条。一开始直接 `get()`，数据一多首页就只剩最近的几十条，以为数据丢了。后来改成 `skip + limit` 循环拉，上限放到 5000，排序用 `date desc, createTime desc`。

**头像过两个小时就裂了**
原来把 `getTempFileURL` 拿到的临时链接直接存进了数据库。临时链接大概两小时过期，第二天打开头像全挂。改成库里只存 `fileID`，用的时候再换临时链接。

**本地代码没问题，云端保存却报错**
保存账单报 `Identifier 'data' has already been declared`。本地文件里只有一处 `const data`，语法检查也过了，查了半天没头绪。最后才想到是云端跑的旧版云函数——本地改了没上传。重新上传就好了。现在「改完云函数必须上传」这条写进了文档，因为真的会忘。

## 怎么跑起来

1. 用 HBuilderX 打开项目根目录
2. 右键 `uniCloud-aliyun` → 关联云服务空间（没有就去 <https://unicloud.dcloud.net.cn> 免费建一个阿里云空间）
3. 右键 `uniCloud-aliyun/cloudfunctions` → 上传所有云函数
4. 右键 `uniCloud-aliyun/database` → 上传所有 DB Schema
5. 运行到浏览器，或者运行到微信开发者工具

改完云函数记得重新上传，不然云端还是旧代码。

## 数据怎么存

只存原始数据：每个账户的初始余额，加上每一笔账单。收入、支出、结余、账户余额、总资产都是读的时候用 Pinia 的 getter 实时算出来的，不写库。

好处是不会出现「统计页和账单列表对不上」这种事；代价是数据多了会慢，个人记账几千条完全够用。

## 项目结构

```
├── pages/              12 个页面：首页、统计、钱包、账单、记账、账户、我的…
├── components/         6 个复用组件（记账表单、分段切换、账单行、空状态…）
├── stores/             Pinia：records / users
├── utils/              分类、金额日期格式化、账户、云函数封装、图片上传
└── uniCloud-aliyun/
    ├── cloudfunctions/ 9 个云函数
    └── database/       users / records 的 schema
```

测试脚本在 `scripts/`，Node 22.6 以上可以直接跑，不依赖任何第三方包。

## 还没做的

- **没有账号体系**。openid 目前是前端生成的，所以 H5 和微信小程序是两个账号，数据不互通。接 uni-id 才能统一，这是下一步。
- 统计在前端算，几千条没问题，上万条要改成云函数聚合。
- 没有图表，统计页的分类排行是 CSS 进度条。

## 联系我
在线体验：https://static-mp-f23d7576-9c03-4efb-ad69-19a54ca605d8.next.bspapp.com
GitHub：https://github.com/HUNTER-TITAN
邮箱：13352717386@163.com