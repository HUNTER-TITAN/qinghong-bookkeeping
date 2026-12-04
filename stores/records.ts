import { defineStore } from 'pinia'
import { callCloud } from '@/utils/cloud'
import { useUserStore } from './users'
import { calTotals, sortRecords, type RecordItem, type RecordPayload } from '@/utils/record'

export const useRecordStore = defineStore('record', {
	state: () => ({
		list: [] as RecordItem[],
		loading: false
	}),
	
	getters: {
		// 按创建时间倒序
		sortedList: (state) : RecordItem[] => sortRecords(state.list),

		// 累计收入
		totalIncome: (state) : number => calTotals(state.list).income,

		// 累计支出
		totalExpense: (state) : number => calTotals(state.list).expense,

		// 结余
		balance(): number{
			return calTotals(this.list).balance
		},

		// 总资产 = 各账户初始余额之和 + 全部收支结余
		totalAssets(): number {
			const userStore = useUserStore()
			const initial = userStore.info.accounts.reduce((sum, item) => sum + Number(item.balance || 0), 0)
			return Math.round((initial + this.balance) * 100) / 100

		}

	},
	actions: {
		// 获取账单列表
		async fetchRecords() {
			if (this.loading) return this.list
			this.loading = true
			try {
				const data = await callCloud<RecordItem[]>('getRecords')
				this.list = Array.isArray(data) ? data : []
				return this.list
			} finally {
				this.loading = false
			}
		},

		// 新增账单 新增插到列表最前面
		async addRecord(payload: RecordPayload) {
			const record = await callCloud<RecordItem>('addRecord', payload)
			this.list.unshift(record)
			return record
		},
		
		// 编辑账单 成功后同步更新本地 partial → 把所有字段都转为可有可无 :？
		async updateRecord(id: string, payload: Partial<RecordPayload>) {
			const record = await callCloud<RecordItem>('editRecord', { id, ...payload})
			const index = this.list.findIndex(item => item._id === id)
			if (index !== -1) {
				this.list[index] = { ...this.list[index], ...payload, ...(record || {})}
			}
			return record
		},
		
		
		// 删除账单
		async deleteRecord(id: string) {
			await callCloud('deleteRecord', { recordId: id })
			this.list = this.list.filter(item => item._id !== id)
		},
		
		// 清空内存数据 （注销账号
		resetRecord() {
			this.list = []
		}
	}
})