// 云函数调用统一封装

const OPENID_STORAGE_KEY = 'qh_openid'

// 云函数统一返回结构
export interface CloudResult<T = unknown> {
	code: number
	msg?: string
	data?: T
}

// 取本地openid
export const getLocalOpenid = (): string => {
	let openid = ''
	try {
		openid = uni.getStorageSync(OPENID_STORAGE_KEY) || ''
	} catch (err) {
		// 某些平台（如小程序隐私协议未同意时）读缓存会失败，忽略即可
		console.warn('读取本地 openid 失败', err)
	}

	if (!openid) {
		openid = `local_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
		try {
			uni.setStorageSync(OPENID_STORAGE_KEY, openid)
		} catch (err) {
			console.warn('缓存本地 openid 失败', err)
		}
	}
	return openid
}

/**
 * 调用云函数
 * @param name 云函数名
 * @param data 参数
 * @returns 云函数返回的 data 字段
 * @throws code !== 0 时抛出 Error(msg)
 */

export const callCloud = async <T = unknown>(name: string, data: Record<string, unknown> = {}): Promise<T> => {
	const res = (await uniCloud.callFunction({
		name,
		data: {
			openid: getLocalOpenid(),
			...data,
		},
	})) as {result?: CloudResult<T>}
	
	const result = res && res.result
	if (!result) {
		throw new Error('云函数没有返回数据，请检查云函数是否已上传部署')
	}
	if (result.code !== 0) {
		throw new Error(result.msg || '请求失败')
	}
	return result.data as T // as断言
}


/** 统一 toast 错误提示：优先显示云函数返回的 msg */
export const toastError = (err: unknown, fallback = '操作失败'): void => {
	const message = err instanceof Error ? err.message : fallback
	console.error(fallback, err)
	uni.showToast({
		title: message || fallback,
		icon: 'none',
		duration: 2000,
	})
}