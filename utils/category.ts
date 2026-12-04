/**
 * 记账分类配置
 * label：页面展示中文
 * value：数据库存储字段、图标文件名（全部小写）
 * type：expense支出 / income收入
 * iconSrc：static内图标路径，直接给image组件使用
 */

export type RecordType = 'income' | 'expense'

export interface CategoryItem {
  label: string
  value: string
  type: RecordType
  iconSrc: string
}

// 完整分类列表
export const recordCategoryList: CategoryItem[] = [
  // 支出
  { label: '餐饮', value: 'food', type: 'expense', iconSrc: '/static/iconfont/expense/food.png' },
  { label: '生活用品', value: 'dailyGoods', type: 'expense', iconSrc: '/static/iconfont/expense/dailyGoods.png' },
  { label: '教育', value: 'education', type: 'expense', iconSrc: '/static/iconfont/expense/education.png' },
  { label: '交通', value: 'traffic', type: 'expense', iconSrc: '/static/iconfont/expense/traffic.png' },
  { label: '服装', value: 'clothes', type: 'expense', iconSrc: '/static/iconfont/expense/clothes.png' },
  { label: '话费', value: 'phoneBill', type: 'expense', iconSrc: '/static/iconfont/expense/phoneBill.png' },
  { label: '数码产品', value: 'electronics', type: 'expense', iconSrc: '/static/iconfont/expense/electronics.png' },
  { label: '医疗', value: 'medical', type: 'expense', iconSrc: '/static/iconfont/expense/medical.png' },  
  { label: '房租', value: 'rent', type: 'expense', iconSrc: '/static/iconfont/expense/rent.png' },
  { label: '水电费', value: 'utility', type: 'expense', iconSrc: '/static/iconfont/expense/utility.png' },
  { label: '电影', value: 'movie', type: 'expense', iconSrc: '/static/iconfont/expense/movie.png' },
  { label: '公益', value: 'charity', type: 'expense', iconSrc: '/static/iconfont/expense/charity.png' },
  { label: '会员', value: 'vip', type: 'expense', iconSrc: '/static/iconfont/expense/vip.png' },
  { label: '旅行', value: 'travel', type: 'expense', iconSrc: '/static/iconfont/expense/travel.png' },
  { label: '母婴', value: 'baby', type: 'expense', iconSrc: '/static/iconfont/expense/baby.png' },
  { label: '酒店', value: 'hotel', type: 'expense', iconSrc: '/static/iconfont/expense/hotel.png' },
  { label: '理财', value: 'finance', type: 'expense', iconSrc: '/static/iconfont/expense/finance.png' },
  { label: '家具', value: 'furniture', type: 'expense', iconSrc: '/static/iconfont/expense/furniture.png' },
  { label: '送礼', value: 'gift', type: 'expense', iconSrc: '/static/iconfont/expense/gift.png' },
  { label: '宠物', value: 'pet', type: 'expense', iconSrc: '/static/iconfont/expense/pet.png' },
  { label: '运动', value: 'sports', type: 'expense', iconSrc: '/static/iconfont/expense/sports.png' },
  { label: '转账', value: 'transfer', type: 'expense', iconSrc: '/static/iconfont/expense/transfer.png' },
  { label: '其他', value: 'other', type: 'expense', iconSrc: '/static/iconfont/expense/other.png' },


  // 收入
  { label: '工资', value: 'salary', type: 'income', iconSrc: '/static/iconfont/income/salary.png' },
  { label: '奖金', value: 'bonus', type: 'income', iconSrc: '/static/iconfont/income/bonus.png' },
  { label: '红包', value: 'redpacket', type: 'income', iconSrc: '/static/iconfont/income/redpacket.png' },
  { label: '理财', value: 'finance', type: 'income', iconSrc: '/static/iconfont/income/finance.png' },
  { label: '转账', value: 'transfer', type: 'income', iconSrc: '/static/iconfont/income/transfer.png' },
  { label: '生活费', value: 'living', type: 'income', iconSrc: '/static/iconfont/income/living.png' },
  { label: '报销', value: 'reimbursement', type: 'income', iconSrc: '/static/iconfont/income/reimbursement.png' },
  { label: '其他', value: 'other', type: 'income', iconSrc: '/static/iconfont/income/other.png' },
]

// 找不到分类时的兜底
const FALLBACK_CATEGORY: Record<RecordType, CategoryItem> = {
	expense: {label:'其他', value: 'other', type: 'expense', iconSrc: '/static/iconfont/expense/other.png'},
	income: { label: '其他', value: 'other', type: 'income', iconSrc: '/static/iconfont/income/other.png' },
}

/**
 * 根据value反向获取分类对象（数据库拿value，页面要显示名称、图标时用）
 * @param val 数据库存的value字段，例如 "food"
 * @param type 收入/支出
 */
export function getCategoryByValue(val: string, type?: RecordType): CategoryItem | undefined{
  return recordCategoryList.find(item => item.value === val && (type? item.type === type : true))
}


/** 
 * @param valueOrLabel 数据库里的category， 可能是value 也可能是中文
 * @param type 记录类型，用于区分重名分类
 */

export function resolveCategory(valueOrLabel: string | undefined, type: RecordType = 'expense'): CategoryItem {
	const key = (valueOrLabel || '').trim()
	if (!key) return FALLBACK_CATEGORY[type]

	return (
		recordCategoryList.find(item => item.type === type && (item.value === key || item.label === key)) ||
		recordCategoryList.find(item => item.value === key || item.label === key) ||
		FALLBACK_CATEGORY[type]
	)
}

/** 获取某个类型下的全部分类 */
export function getCategoryList(type: RecordType): CategoryItem[] {
	return recordCategoryList.filter(item => item.type === type)
}

/**
 * 获取全部支出分类
 */
export function getExpenseCategory() {
  return recordCategoryList.filter(i => i.type === 'expense')
}

/**
 * 获取全部收入分类
 */
export function getIncomeCategory() {
  return recordCategoryList.filter(i => i.type === 'income')
}