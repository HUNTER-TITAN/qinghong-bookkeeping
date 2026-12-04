<template>
	<view class="userPage" :style="bgStyle">
		<!-- 用户信息 -->
		<view class="changeBg" @click="changeBackground">
			<uni-icons type="image" color="#fff" size="20"></uni-icons>
		</view>

		<view class="userInfo">
			<view class="avatar" @click="onAvatarAction">
				<image :src="userStore.info.avatar" mode="aspectFill"></image>
			</view>
			<view class="username">{{ userStore.info.nickname}}</view>
			<!-- 微信号 -->
			<view class="userId" @click="copyOpenid">{{ openidLabel }}</view>
		</view>

		<!-- 操作 -->
		<!-- 个人资料 消息中心 导出记录 联系客服 关于我们 -->
		<view class="action">
			<user-action v-for="item in actionItems" :icon-type="item.iconType" :event="item.event"
				@click="toPages(item.page)" :key="item.page"></user-action>
			<user-action icon-type="trash" event="注销账号" @click="confirmDeleteUser"></user-action>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { onPullDownRefresh } from '@dcloudio/uni-app'
	import { computed } from 'vue'
	import { useUserStore } from '@/stores/users'
	import { useRecordStore } from '@/stores/records'
	import { uploadImage } from '@/utils/upload'

	const userStore = useUserStore()
	const recordStore = useRecordStore()

	const bgStyle = computed(() => {
		const backgroundImg = userStore.info.backgroundImg
		if (backgroundImg) {
			return {
				backgroundImage: `url(${backgroundImg})`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				backgroundRepeat: 'no-repeat',
			}
		}
		return { backgroundColor: '#388B85' }
	})

	// openid 太长，只显示后 8 位
	const openidLabel = computed(() => {
		const openid = userStore.info.openid || ''
		if (!openid) return '本地体验账号'
		if (openid.indexOf('local_') === 0) return '本地体验账号'
		return `ID：${openid.slice(-8)}`
	})

	const actionItems = [
		{ iconType: 'person', event: '个人资料', page: '/pages/profile/profile' },
		{ iconType: 'chatboxes', event: '消息中心', page: '/pages/about/about' },
		{ iconType: 'staff', event: '联系客服', page: '/pages/about/about' },
		{ iconType: 'info', event: '关于我们', page: '/pages/about/about' },
	]

	const toPages = (page : string) => {
		uni.navigateTo({ url: page })
	}

	// 点击用户标识复制 openid，方便排查数据问题
	const copyOpenid = () => {
		const openid = userStore.info.openid
		if (!openid) return
		uni.setClipboardData({
			data: openid,
			success: () => uni.showToast({ title: '已复制用户标识', icon: 'none' }),
		})
	}

	// 换背景图：上传到云存储拿 fileID → 保存到 users 表
	const changeBackground = async () => {
		try {
			const fileID = await uploadImage('background')
			await userStore.updateProfile({ backgroundImg: fileID })
			uni.showToast({ title: '背景修改成功', icon: 'success' })
		} catch (err) {
			console.error('更换背景失败', err)
			// 用户点了取消选择时也会走到这里，不弹出报错
			if (err && (err as any).errMsg && String((err as any).errMsg).indexOf('cancel') > -1) return
			uni.showToast({ title: '背景修改失败', icon: 'none' })
		}
	}

	// 换头像
	const changeAvatar = async () => {
		try {
			const fileID = await uploadImage('avatar')
			await userStore.updateProfile({ avatar: fileID })
			uni.showToast({ title: '头像修改成功', icon: 'success' })
		} catch (err) {
			console.error('更换头像失败', err)
			if (err && (err as any).errMsg && String((err as any).errMsg).indexOf('cancel') > -1) return
			uni.showToast({ title: '头像修改失败', icon: 'none' })
		}
	}

	// 点头像：查看大图 / 更换头像
	const onAvatarAction = () => {
		uni.showActionSheet({
			itemList: ['查看大图', '更换头像'],
			success: res => {
				if (res.tapIndex === 0) {
					uni.previewImage({ urls: [userStore.info.avatar] })
				} else {
					changeAvatar()
				}
			},
		})
	}

	// 注销账号：删除云端全部数据，二次确认
	const confirmDeleteUser = () => {
		uni.showModal({
			title: '注销账号',
			content: '注销会永久删除你的全部账单和账户信息，且无法恢复。确定继续吗？',
			confirmText: '确定注销',
			confirmColor: '#F95B51',
			success: async res => {
				if (!res.confirm) return
				uni.showLoading({ title: '处理中...', mask: true })
				try {
					await userStore.deleteUserData()
					recordStore.resetRecord()
					await recordStore.fetchRecords()
					uni.hideLoading()
					uni.showToast({ title: '已注销', icon: 'success' })
					setTimeout(() => {
						uni.reLaunch({ url: '/pages/index/index' })
					}, 800)
				} catch (err) {
					uni.hideLoading()
					console.error('注销失败', err)
					uni.showToast({ title: (err as Error).message || '注销失败', icon: 'none' })
				}
			},
		})
	}

	onPullDownRefresh(async () => {
		try {
			await Promise.all([userStore.fetchUserInfo(), recordStore.fetchRecords()])
		} finally {
			uni.stopPullDownRefresh()
		}
	})
</script>

<style lang="scss" scoped>
	.userPage {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		padding: 180rpx 40rpx 60rpx;
		box-sizing: border-box;
		background-color: #388b85;

		.changeBg {
			position: absolute;
			right: 30rpx;
			top: 30rpx;
			z-index: 9;
			width: 64rpx;
			height: 64rpx;
			background-color: rgba(0, 0, 0, 0.35);
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.userInfo {
			display: flex;
			flex-direction: column;
			align-items: center;

			.avatar {
				width: 200rpx;
				height: 200rpx;
				border-radius: 50%;
				overflow: hidden;
				border: 6rpx solid rgba(255, 255, 255, 0.6);

				image {
					width: 100%;
					height: 100%;
				}
			}

			.username {
				margin-top: 24rpx;
				font-size: 38rpx;
				font-weight: 600;
				color: #fff;
				text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
			}

			.userId {
				margin-top: 12rpx;
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.85);
			}
		}

		.action {
			margin-top: 80rpx;
			padding: 10rpx 30rpx;
			background-color: rgba(255, 255, 255, 0.96);
			border-radius: 30rpx;
		}
	}
</style>