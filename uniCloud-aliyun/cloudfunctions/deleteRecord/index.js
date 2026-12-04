'use strict';

// 删除账单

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
		.remove()
		
	if (!res.deleted) {
		return { code: -1, msg: '账单不存在或无权删除' }
	}
	
	return {
		code: 0,
		msg: '删除成功',
		data: { deleted: res.deleted },
	}
};
