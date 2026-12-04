'use strict';
/* 
	账户 增删改
	一次调用只操作一个账户 add | update | delete
 */

const db = uniCloud.database()

// 允许的账户类型
const ACCOUNT_TYPES = ['cash', 'wechat', 'alipay', 'bank', 'credit', 'other']
const MAX_ACCOUNTS = 20

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

const createAccountId = () => `acc_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

/** 把任意输入清洗成合法的余额数字（保留两位小数，非数字按 0 处理） */
const toBalance = value => {
	const num = Number(value)
	if (!Number.isFinite(num)) return 0
	return Math.round(num * 100) / 100
}

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}

	const action = event.action
	const input = event.account || {}

	// 先查出用户和现有账户
	const userRes = await db
		.collection('users')
		.where({ openid })
		.limit(1)
		.get()

	const user = userRes.data && userRes.data[0]
	if (!user) {
		return { code: -1, msg: '用户不存在，请重新进入小程序' }
	}

	const accounts = Array.isArray(user.accounts) ? user.accounts : []

	if (action === 'add') {
		const name = String(input.name || '').trim()
		if (!name) return { code: -1, msg: '请填写账户名称' }
		if (name.length > 12) return { code: -1, msg: '账户名称最多 12 个字' }
		if (accounts.length >= MAX_ACCOUNTS) return { code: -1, msg: `最多添加 ${MAX_ACCOUNTS} 个账户` }
		if (accounts.some(item => item.name === name)) return { code: -1, msg: '账户名称已存在' }

		accounts.push({
			id: createAccountId(),
			name,
			type: ACCOUNT_TYPES.includes(input.type) ? input.type : 'other',
			balance: toBalance(input.balance),
		})
	} else if (action === 'update') {
		const index = accounts.findIndex(item => item.id === input.id)
		if (index === -1) return { code: -1, msg: '账户不存在' }

		const name = String(input.name || accounts[index].name).trim()
		if (!name) return { code: -1, msg: '账户名称不能为空' }
		// 改名时不能和别的账户重名
		if (accounts.some((item, i) => i !== index && item.name === name)) {
			return { code: -1, msg: '账户名称已存在' }
		}

		accounts[index] = {
			...accounts[index],
			name,
			type: ACCOUNT_TYPES.includes(input.type) ? input.type : accounts[index].type,
			balance: input.balance === undefined ? accounts[index].balance : toBalance(input.balance),
		}
	} else if (action === 'delete') {
		if (!input.id) return { code: -1, msg: '缺少账户 id' }
		const nextAccounts = accounts.filter(item => item.id !== input.id)
		if (nextAccounts.length === accounts.length) {
			return { code: -1, msg: '账户不存在' }
		}
		accounts.length = 0
		accounts.push(...nextAccounts)
	} else {
		return { code: -1, msg: '不支持的操作类型' }
	}

	await db
		.collection('users')
		.doc(user._id)
		.update({
			accounts,
			updateTime: Date.now(),
		})

	return {
		code: 0,
		msg: '操作成功',
		data: accounts,
	}
}
