'use strict';
// 编辑账单
const db = uniCloud.database();

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

const isDateString = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
const cutText = (value, maxLength) => String(value === undefined || value === null ? '' : value).trim().slice(0, maxLength)

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}
	
	const { id, type, amount, category, date, fromto, account, remark } = event
	if (!id) {
		return { code: -1, msg: '缺少账单 id' }
	}
	
	const updateData = {}
	
	if (type !== undefined) {
		if (type !== 'income' && type !== 'expense') {
			return { code: -1, msg: '收支类型不正确' }
		}
		updateData.type = type
	}
	
	if (amount !== undefined) {
		const num = Number(amount)
		if (!Number.isFinite(num) || num <= 0) {
			return { code: -1, msg: '金额必须大于 0' }
		}
		updateData.amount = Math.round(num * 100) / 100
	}
	
	if (category !== undefined) {
		if (!category) return { code: -1, msg: '请选择分类' }
		updateData.category = cutText(category, 20)
	}
	
	if (date !== undefined) {
		if (!isDateString(date)) {
			return { code: -1, msg: '日期格式必须是 YYYY-MM-DD' }
		}
		updateData.date = date
	}
	
	if (fromto !== undefined) updateData.fromto = cutText(fromto, 30)
	if (account !== undefined) updateData.account = cutText(account, 20)
	if (remark !== undefined) updateData.remark = cutText(remark, 60)
	
	if (Object.keys(updateData).length === 0) {
		return { code: -1, msg: '没有需要修改的内容' }
	}
	
	// 记录修改时间（也保证即使内容没变，updated 也不会是 0）
	updateData.updateTime = Date.now()
	
	const res = await db
		.collection('records')
		.where({ _id: id, openid })
		.update(updateData)
	
	if (!res.updated) {
		return { code: -1, msg: '账单不存在或无权修改' }
	}
	
	return {
		code: 0,
		msg: '修改成功',
		data: { _id: id, ...updateData },
	}
};
