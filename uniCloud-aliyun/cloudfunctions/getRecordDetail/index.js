'use strict';

// 查询单条账单详情 
const db = uniCloud.database();

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}
	
	const recordId = event.recordId || event.id
	if (!recordId) {
		return { code: -1, msg: '缺少账单 id' }
	}
	
	const res = await db
		.collection('records')
		.where({ _id: recordId, openid })
		.limit(1)
		.get()
	
	const record = res.data && res.data[0]
	if (!record) {
		return { code: -1, msg: '账单不存在或无权查看' }
	}
	
	return {
		code: 0,
		msg: 'ok',
		data: record,
	}
};