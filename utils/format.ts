// 金额、日期格式化工具

/**
 * 金额展示：1234.5 -> "1,234.50"
 * @param value 数字或数字字符串，null / undefined / NaN 一律返回 "0.00"
 */
export const formatMoney = (value?: number | string | null): string => {
	const num = Number(value)
	// Number(undefined) 是 NaN，Number('') 是 0，这两种情况都要兜底
	if (!Number.isFinite(num)) return '0.00'

	const fixed = Math.abs(num).toFixed(2)
	// -0.001 经过 toFixed 会变成 "-0.00"，这里统一显示为 0.00
	if (Number(fixed) === 0) return '0.00'

	const [intPart, decPart] = fixed.split('.')
	// \B(?=(\d{3})+(?!\d)) 表示「后面还有 3 的倍数个数字，且后面不再有数字」的位置，即千分位
	const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	return `${num < 0 ? '-' : ''}${grouped}.${decPart}`
}

/**
 * 把用户输入 / 数据库里的值转成金额数字，保留两位小数
 * 非法输入统一返回 0，避免出现 NaN 污染统计数据
 */
export const parseAmount = (value?: number | string | null): number => {
	if (value === null || value === undefined) return 0
	// 去掉千分位逗号、人民币符号、空格等用户可能输入的内容
	const text = String(value).replace(/[,，¥￥\s]/g, '').trim()
	if (!text) return 0
	const num = Number(text)
	if (!Number.isFinite(num)) return 0
	// 浮点数直接相加会出现 0.1 + 0.2 = 0.30000000000000004，统一四舍五入到分
	return Math.round(num * 100) / 100
}

/**
 * 输入框实时清洗金额：只允许数字和一个小数点，小数最多两位
 * 用法：<input :value="form.amount" @input="form.amount = limitAmountInput($event.detail.value)" />
 */
export const limitAmountInput = (input?: string | number): string => {
	let text = String(input ?? '').replace(/[^\d.]/g, '')
	// 以小数点开头时补一个 0，变成 0.xxx
	text = text.replace(/^\./, '0.')
	// 整数部分最多 9 位，防止输入过长溢出（最大 999,999,999）
	text = text.replace(/^(\d{9})\d+/, '$1')

	const firstDot = text.indexOf('.')
	if (firstDot !== -1) {
		// 只保留第一个小数点，并截断到两位小数
		const intPart = text.slice(0, firstDot)
		const decPart = text.slice(firstDot + 1).replace(/\./g, '').slice(0, 2)
		text = `${intPart}.${decPart}`
	}
	return text
}

/**
 * 数字转两位小数的字符串，用于编辑账单时回填输入框
 * 空值 / 0 返回空字符串，让 placeholder 显示出来
 */
export const toAmountString = (value?: number | string | null): string => {
	const num = Number(value)
	if (!Number.isFinite(num) || num === 0) return ''
	return num.toFixed(2)
}

/**
 * YYYY-MM-DD 转 Date
 * 不用 new Date('2026-09-01')：iOS 对带中划线的日期字符串解析不一致，会得到 Invalid Date
 */
export const parseDate = (dateStr?: string): Date | null => {
	if (!dateStr) return null
	const parts = dateStr.split('-').map(Number)
	if (parts.length < 3 || parts.some(n => Number.isNaN(n))) return null
	return new Date(parts[0], parts[1] - 1, parts[2])
}

/** 今天，格式 YYYY-MM-DD */
export const todayString = (): string => {
	const now = new Date()
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')
	return `${now.getFullYear()}-${month}-${day}`
}

/** 当前月份，格式 YYYY-MM */
export const currentMonthString = (): string => {
	const now = new Date()
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** YYYY-MM-DD 或 YYYY-MM 是否属于指定月份 */
export const isInMonth = (dateStr: string, yearMonth: string): boolean => {
	return typeof dateStr === 'string' && dateStr.startsWith(yearMonth)
}

/** YYYY-MM 转「2026年9月」 */
export const formatMonthLabel = (yearMonth?: string): string => {
	if (!yearMonth) return ''
	const parts = yearMonth.split('-')
	if (parts.length < 2) return yearMonth
	return `${parts[0]}年${Number(parts[1])}月`
}

/** 月份偏移，返回 YYYY-MM（offset 为 -1 表示上个月，1 表示下个月） */
export const shiftMonth = (yearMonth: string, offset: number): string => {
	const parts = yearMonth.split('-').map(Number)
	if (parts.length < 2 || parts.some(n => Number.isNaN(n))) return currentMonthString()
	// 以「当月 1 号」为基准做偏移，避免 31 号在下个月不存在导致跨月错误
	const date = new Date(parts[0], parts[1] - 1 + offset, 1)
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** YYYY-MM-DD 转「09月12日 周五」 */
export const formatDateLabel = (dateStr?: string): string => {
	const date = parseDate(dateStr)
	if (!date) return dateStr || ''
	const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${month}月${day}日 ${week}`
}

/** 时间戳转「2026-09-12 18:30」，用于「记录时间」展示 */
export const formatDateTime = (timestamp?: number): string => {
	const num = Number(timestamp)
	if (!Number.isFinite(num) || num <= 0) return '-'
	const date = new Date(num)
	const pad = (n: number) => String(n).padStart(2, '0')
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
