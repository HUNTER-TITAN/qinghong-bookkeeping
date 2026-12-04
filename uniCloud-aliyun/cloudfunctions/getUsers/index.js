'use strict';
const db = uniCloud.database()

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

const createAccountId = () => `acc_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

// 新用户默认数据
const createDefaultUser = openid => ({
	openid,
	nickname: '记账用户',
	avatar: '',
	backgroundImg: '',
	accounts: [
		{
			id: createAccountId(),
			name: '现金',
			type: 'cash',
			balance: 0,
		},
	],
	createTime: Date.now(),
})

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份，请在小程序内打开或检查云函数配置' }
	}

	const res = await db
		.collection('users')
		.where({ openid })
		.limit(1)
		.get()

	let user = res.data && res.data[0]

	// 第一次进入：自动创建用户
	if (!user) {
		const doc = createDefaultUser(openid)
		const addRes = await db.collection('users').add(doc)
		user = { _id: addRes.id, ...doc }
	} else if (!Array.isArray(user.accounts)) {
		// 兼容老数据：accounts 字段是后来加的，老用户没有这个字段，补一个空数组
		await db.collection('users').doc(user._id).update({ accounts: [] })
		user.accounts = []
	}

	return {
		code: 0,
		msg: 'ok',
		data: user,
	}
}