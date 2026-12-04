'use strict';
const db = uniCloud.database()

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

const PAGE_SIZE = 100
const MAX_RECORDS = 5000 // 安全上限，防止异常情况下死循环

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}
	
	const collection = db.collection('records').where({ openid })
	const list = []
	let skip = 0
	
	// 循环拉取，直到某一页不满 PAGE_SIZE 条
	while (skip < MAX_RECORDS) {
		// 每次重新拼查询条件，避免复用同一个查询对象导致条件叠加
		const res = await collection
			.orderBy('date', 'desc')
			.orderBy('createTime', 'desc')
			.skip(skip)
			.limit(PAGE_SIZE)
			.get()
	
		const data = res.data || []
		list.push(...data)
	
		if (data.length < PAGE_SIZE) break
		skip += PAGE_SIZE
	}
	
	return {
		code: 0,
		msg: 'ok',
		data: list,
	}
};
