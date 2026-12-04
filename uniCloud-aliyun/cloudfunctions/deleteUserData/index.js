'use strict';

const db = uniCloud.database();

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

//  注销账号：删除当前用户的全部帐单与用户资料
exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}
	
	// 删除账单：分页删除，避免单次 remove 有条数上限导致删不干净
	let deletedRecords = 0
	for (let i = 0; i < 30; i++) {
		const res = await db
			.collection('records')
			.where({ openid })
			.remove()
		const count = res.deleted || 0
		deletedRecords += count
		if (count === 0) break
	}
	
	// 删除用户资料
	const userRes = await db
		.collection('users')
		.where({ openid })
		.remove()
	
	return {
		code: 0,
		msg: '注销成功',
		data: {
			records: deletedRecords,
			users: userRes.deleted || 0,
		},
	}
};
