/**
 * 账户 相关配置
 * 存在 users 的 accounts 中
 * 账户的结构为： {id: '唯一id', name: '现金'，type: 'cash'， balance: 0 }
 * balance 为初始余额 账户当前余额 = balance + 该账户的收入 - 该账户的支出
  */

export interface AccountItem {
	id : string
	// 账户名称
	name : string
	// 账户类型
	type : string
	balance : number
}

export interface AccountTypeOption {
	value : string
	label : string
	color : string
}

export const ACCOUNT_TYPES : AccountTypeOption[] = [
	{ value: 'cash', label: '现金', color: '#F0A64A' },
	{ value: 'wechat', label: '微信', color: '#25A969' },
	{ value: 'alipay', label: '支付宝', color: '#3D8BFD' },
	{ value: 'bank', label: '银行卡', color: '#7A6CF0' },
	{ value: 'credit', label: '信用卡', color: '#F95B51' },
	{ value: 'other', label: '其他', color: '#8F908F' },
]

// 根据账户类型 value 获取,找不到就返回 其他
export const getAccountType = (value?: string): AccountTypeOption => {
	return ACCOUNT_TYPES.find(item => item.value === value) || ACCOUNT_TYPES[ACCOUNT_TYPES.length - 1]
}

// 生成账户id 时间戳转36进制
 export const createAccountId = (): string => {
	 return `acc_${Date.now().toString(36)}${Math.random().toString(36).slice(2,8)}`
 }
 
 // 账户列表里圆形头像显示的文字 取名称的第一个字
 export const getAccountBadge = (name?: string) : string => {
	 const text = (name || '').trim()
	 return text ? text.slice(0,1) : '账'
 }