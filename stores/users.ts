import { defineStore } from 'pinia'
import { callCloud } from '@/utils/cloud'
import { resolveImageUrls } from '@/utils/upload'
import type { AccountItem } from '@/utils/account'

/* user信息 */

export interface UserInfo {
	_id ?: string
	// 微信
	openid : string
	nickname : string
	avatar : string
	// 个人主页背景图
	backgroundImg : string
	accounts : AccountItem[]
}

const DEFAULT_AVATAR = '/static/images/默认头像.png'

const DEFAULT_USER : UserInfo = {
	openid: '',
	nickname: '记账用户',
	avatar: DEFAULT_AVATAR,
	backgroundImg: '',
	accounts: []
}

// 清洗云端返回的用户数据
const normalizeUser = (data : Partial<UserInfo>) : UserInfo => ({
	...DEFAULT_USER,
	...data,
	nickname: data.nickname || DEFAULT_USER.nickname,
	avatar: data.avatar || DEFAULT_AVATAR,
	backgroundImg: data.backgroundImg || '',
	accounts: Array.isArray(data.accounts) ? data.accounts : [],
})

// 图片链接转为临时链接
const withResolvedImages = async (user : UserInfo) : Promise<UserInfo> => {
	try {
		const [avatar, backgroundImg] = await resolveImageUrls([user.avatar, user.backgroundImg])
		return {
			...user,
			avatar: avatar || DEFAULT_AVATAR,
			backgroundImg
		}
	} catch (err) {
		console.warn('头像/背景图地址解析失败', err)
		return user
	}
}

export const useUserStore = defineStore('user', {
	state: () => ({
		info: { ...DEFAULT_USER } as UserInfo,
		// 是否已经成功拉到用户数据
		isLoggedIn: false,
		// 防止重复请求
		loading: false,
	}),

	getters: {
		// 账户名换列表
		accountNames: (state) : string[] => state.info.accounts.map(item => item.name),
		// 默认账户：新账单默认选中第一个账户
		defaultAccount: (state) : string => state.info.accounts[0]?.name || ''
	},

	actions: {
		// 获取用户信息（从云函数）
		async fetchUserInfo() {
			if (this.loading) return this.info
			this.loading = true
			try {
				const data = await callCloud<Partial<UserInfo> | null>('getUsers')
				if (data && data.openid) {
					this.info = await withResolvedImages(normalizeUser(data))
					this.isLoggedIn = true
				}
				return this.info
			} finally {
				this.loading = false
			}
		},

		// 更新用户信息（昵称、头像、背景）
		async updateProfile(payload : Partial<Pick<UserInfo, 'nickname' | 'avatar' | 'backgroundImg'>>) {
			const data = await callCloud<Partial<UserInfo>>('updateUserInfo', payload)
			if (data && data.openid) {
				this.info = await withResolvedImages(normalizeUser(data))
			} else {
				this.info = { ...this.info, ...payload }
			}
			return this.info
		},

		/**
		 * 账户相关操作：新增/修改/删除 云函数 saveAccount
		 * @param action add | update | delete
		 * @param account delete → id
		 */

		async saveAccount(action: 'add' | 'update' | 'delete', account: Partial<AccountItem>) {
			const accounts = await callCloud<AccountItem[]>('saveAccount', { action, account })
			this.info.accounts = Array.isArray(accounts) ? accounts : []
			return this.info.accounts
		},

		// 新增
		async addAccount(account: Omit<AccountItem, 'id'>) {
			return this.saveAccount('add', account)
		},
		
		// 修改
		async updateAccount(id: string, payload: Partial<Omit<AccountItem, 'id'>>) {
			return this.saveAccount('update', { id, ...payload })
		},
		
		// 删除
		async removeAccount(id: string) {
			return this.saveAccount('delete', { id })
		},
		
		// 清空本地
		resetUser() {
			this.info = { ...DEFAULT_USER, accounts: [] }
			this.isLoggedIn = false
		},
		
		// 注销账号 删除records+user，删完重新生成一个全新的默认用户
		async deleteUserData() {
			await callCloud('deleteUserData')
			this.resetUser()
			await this.fetchUserInfo()
		}
	}
})