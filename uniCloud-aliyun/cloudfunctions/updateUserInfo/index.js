'use strict';

const db = uniCloud.database()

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
	
	const updateData = {}
	
	if (event.nickname !== undefined) {
		const nickname = String(event.nickname).trim()
		if (!nickname) {
			return { code: -1, msg: '昵称不能为空' }
		}
		if (nickname.length > 20) {
			return { code: -1, msg: '昵称最多 20 个字' }
		}
		updateData.nickname = nickname
	}
	
	if (event.avatar !== undefined) {
		const avatar = String(event.avatar).trim()
		if (avatar.length > 500) {
			return { code: -1, msg: '头像地址过长' }
		}
		updateData.avatar = avatar
	}
	
	if (event.backgroundImg !== undefined) {
		const backgroundImg = String(event.backgroundImg).trim()
		if (backgroundImg.length > 500) {
			return { code: -1, msg: '背景图地址过长' }
		}
		updateData.backgroundImg = backgroundImg
	}
	
	if (Object.keys(updateData).length === 0) {
		return { code: -1, msg: '没有需要修改的内容' }
	}
	
	const res = await db
		.collection('users')
		.where({ openid })
		.update(updateData)
	
	if (!res.updated) {
		return { code: -1, msg: '用户不存在' }
	}
	
	// 返回更新后的完整用户信息，前端直接覆盖本地状态即可
	const userRes = await db
		.collection('users')
		.where({ openid })
		.limit(1)
		.get()
	
	return {
		code: 0,
		msg: '更新成功',
		data: userRes.data && userRes.data[0],
	}
};
