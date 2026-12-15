/* 
	账单 record
 */

// AccountItem RecordType 只导入类型，不导入代码，编译后消失
import type { AccountItem } from "./account"
import { isInMonth, parseDate } from './format'
import type { RecordType } from './category'

// 转发RecordType 收入 | 支出
export type { RecordType }

export interface RecordItem {
	_id : string
	openid ?: string
	type : RecordType
	// 金额，两位小数
	amount : number
	category : string
	iconType ?: string
	fromto : string
	account : string
	date : string
	remark : string
	// 创建时间戳
	createTime : number
	// 最后更新时间戳 编辑过才有 
	updateTime ?: number
}

// omit<T,K> 从T里去掉K这几个字段，剩下的全保留 
export type RecordPayload = Omit<RecordItem, '_id' | 'openid' | 'createTime' | 'updateTime'>

export interface RecordQuery {
	// 指定月份，不传表示不限 YYYY-MM
	month ?: string
	type ?: RecordType | 'all'
	// 关键词：备注/去向/账户/分类中文名
	keyword ?: string
}

// 同一日期的账单分组，账单列表页按天分组展示用
export interface RecordDateGroup {
	date : string
	income : number
	expense : number
	items : RecordItem[]
}

// 按时间排序，先比日期，再比创建时间
export const sortRecords = (list : RecordItem[]) : RecordItem[] => {
	return [...list].sort((a, b) => {
		if (a.date !== b.date) return a.date < b.date ? 1 : -1  // 倒序，最新的在上面
		return (b.createTime || 0) - (a.createTime || 0)  // 同天的，倒序
	})
}

// 求和
export const sumAmount = (list : RecordItem[]) : number => {
	const total = list.reduce((sum, item) => sum += Number(item.amount || 0), 0)
	// 强行保留两位小数
	return Math.round(total * 100) / 100
}

// 收入、支出、结余（balance
export const calTotals = (list : RecordItem[]) => {
	const income = sumAmount(list.filter(item => item.type === 'income'))
	const expense = sumAmount(list.filter(item => item.type === 'expense'))
	return { income, expense, balance: Math.round((income - expense) * 100) / 100 } // 四舍五入
}

/** 
 * @param list 原始账单
 * @param query 月份/类型/关键词
 */

export const filterRecords = (list : RecordItem[], query : RecordQuery = {}) : RecordItem[] => {
	const { month, type = 'all', keyword } = query
	const kw = (keyword || '').trim().toLowerCase()

	return sortRecords(
		list.filter(item => {
			if (month && !isInMonth(item.date, month)) return false  // 传了月份且不在这个月份中
			if (type != 'all' && item.type !== type) return false
			if (kw) {
				const text = `${item.remark || ''}${item.fromto || ''}${item.account || ''}`.toLowerCase()
				if (!text.includes(kw)) return false
			}
			return true
		})
	)
}

/** 按日期分组，返回结果本身也是倒序（最近的日期在前） */
export const groupByDate = (list : RecordItem[]) : RecordDateGroup[] => {
	const map = new Map<string, RecordDateGroup>()

	sortRecords(list).forEach(item => {
		const date = item.date || '未知日期'
		let group = map.get(date)
		if (!group) {
			group = { date, income: 0, expense: 0, items: [] }
			map.set(date, group)
		}
		group.items.push(item)
		if (item.type === 'income') group.income += Number(item.amount || 0)
		else group.expense += Number(item.amount || 0)
	})

	return Array.from(map.values()).map(group => ({
		...group,
		income: Math.round(group.income * 100) / 100,
		expense: Math.round(group.expense * 100) / 100,
	}))
}

// 计算某个账户当前余额
export const calAccountBalance = (account : AccountItem, list : RecordItem[]) : number => {
	const related = list.filter(item => item.account === account.name)
	const { income, expense } = calTotals(related)
	return Math.round((Number(account.balance || 0) + income - expense) * 100) / 100
}

// 返回按金额从大到小排序的数组，并带上占比
export const groupByCategory = (list : RecordItem[]) => {
	const map = new Map<string, { category : string, amount : number, count : number }>()
	list.forEach(item => {
		const key = item.category || 'other'
		const current = map.get(key) || { category: key, amount: 0, count: 0 }
		current.amount += Number(item.amount || 0)
		current.count += 1
		map.set(key, current)
	})

	const total = sumAmount(list)
	return Array.from(map.values())
		.map(item => ({
			...item,
			amount: Math.round(item.amount * 100) / 100,
			percent: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0
		}))
		.sort((a,b) => b.amount - a.amount)
}

/** 判断某一天是不是今天，用于日期分组标题显示「今天」 */
export const isToday = (dateStr: string): boolean => {
	const date = parseDate(dateStr)
	if (!date) return false
	const now = new Date()
	return (
		date.getFullYear() === now.getFullYear() &&
		date.getMonth() === now.getMonth() &&
		date.getDate() === now.getDate()
	)
}