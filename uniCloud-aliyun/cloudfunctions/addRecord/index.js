'use strict';
const db = uniCloud.database();
// 新增账单

const resolveOpenid = (event = {}, context = {}) => {
	if (context && context.OPENID) return context.OPENID
	if (event && typeof event.openid === 'string' && event.openid) return event.openid
	return ''
}

// 日期格式校验
const isDateString = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

// 字符串字段裁剪： 转字符串 + 去首尾空格 + 限制长度
const cutText = (value, maxLength) => String(value === undefined || value === null ? '' : value).trim().slice(0, maxLength)

exports.main = async (event, context) => {
	const openid = resolveOpenid(event, context)
	if (!openid) {
		return { code: -1, msg: '未获取到用户身份' }
	}
	
	const { type, iconType, amount, category, fromto, date, remark, account } = event;

	// 表单内容 基础校验
	const num = Number(amount)
	if (!Number.isFinite(num) || num <= 0) {
		return { code: -1, msg: '金额必须大于 0' }
	}
	if (num > 999999999) {
		return { code: -1, msg: '金额超出可记录范围' }
	}
	
	if (!category || typeof category !== 'string') {
		return { code: -1, msg: '请选择分类' }
	}
	
	if (!isDateString(date)) {
		return { code: -1, msg: '日期格式必须是 YYYY-MM-DD' }
	}
	
	const data = {
		openid,
		type,
		// 统一保留两位小数，避免 0.1 + 0.2 这种浮点误差写进数据库
		amount: Math.round(num * 100) / 100,
		category: cutText(category, 20),
		fromto: cutText(fromto, 30),
		account: cutText(account, 20),
		date,
		remark: cutText(remark, 60),
		createTime: Date.now(),
	}
	
	const res = await db.collection('records').add(data)

	// 返回带 _id 的完整记录，前端可以直接 unshift 到列表里，不用重新请求
	return {
		code: 0,
		msg: '新增成功',
		data: {
			_id: res.id,
			...data,
		},
	}
};
