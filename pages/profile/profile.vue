<template>
	<view class="profilePage">
		<view class="options">
			<!-- 头像 -->
			<view class="infoItems">
				<view class="left">头像</view>
				<view class="right avatar" @click="onAvatarAction">
					<image :src="userStore.info.avatar" mode="aspectFill"></image>
				</view>
			</view>

			<!-- 昵称 -->
			<view class="infoItems">
				<view class="left">昵称</view>
				<view class="right">
					<input class="nicknameInput" type="nickname" v-model="nickname" maxlength="20" placeholder="请输入昵称"
						placeholder-class="placeholder" />
				</view>
			</view>

			<view class="infoItems">
				<view class="left">用户标识</view>
				<view class="right text">{{ openidLabel }}</view>
			</view>

			<!-- 注销账号 -->
			<view class="infoItems danger" @click="confirmDeleteUser">
				<view class="left">注销账号</view>
				<view class="right">
					<uni-icons type="right" size="18" color="#F95B51"></uni-icons>
				</view>
			</view>
		</view>

		<view class="saveBtn">
			<button class="btn" :loading="saving" :disabled="saving" @click="saveProfile">保存</button>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { ref, computed, watch, useSSRContext } from 'vue'
	import { useUserStore } from '@/stores/users'
	import { useRecordStore } from '@/stores/records'
	import { uploadImage } from '@/utils/upload'
	import { toastError } from '@/utils/cloud'

	const userStore = useUserStore()
	const recordStore = useRecordStore()

	const nickname = ref(userStore.info.nickname)
	const saving = ref(false)

	watch(
		() => userStore.info.nickname,
		value => {
			nickname.value = value
		}
	)

	const openidLabel = computed(() => {
		const openid = userStore.info.openid || ''
		if (!openid) return '本地体验账号'
		if (openid.indexOf('local_') === 0) return '本地体验账号'
		return `ID：${openid.slice(-8)}`
	})


	// 查看大图更换头像
	const onAvatarAction = () => {
		uni.showActionSheet({
			itemList: ['查看大图', '更换头像'],
			success: res => {
				if (res.tapIndex === 0) {
					uni.previewImage({
						urls: [userStore.info.avatar]
					})
				} else {
					changeAvatar()
				}
			}
		})
	}

	const changeAvatar = async () => {
		try {
			const fileID = await uploadImage('avatar')
			await userStore.updateProfile({ avatar: fileID })
			uni.showToast({
				title: '头像已更新',
				icon: 'success'
			})
		} catch (err) {
			console.error('头像更新失败', err)
			// 用户取消上传头像
			if (err && (err as any).errMsg && String((err as any).errMsg).indexOf('cancel') > -1) return
			uni.showToast({
				title: '头像更新失败',
				icon: 'none',
			})
		}
	}

	const saveProfile = async () => {
		const value = nickname.value.trim()
		if (!value) {
			uni.showToast({
				title: '昵称不能为空',
				icon: 'none'
			})
			return
		}
		if (value === userStore.info.nickname) {
			uni.showToast({
				title: '昵称没有变化',
				icon: 'none'
			})
			return
		}

		saving.value = true
		try {
			await userStore.updateProfile({ nickname: value })
			uni.showToast({
				title: '保存成功',
				icon: 'success'
			})
		} catch (err) {
			toastError(err, '保存失败')
		} finally {
			saving.value = false
		}
	}

	// 注销账号
	const confirmDeleteUser = () => {
		uni.showModal({
			title: '注销账号',
			content: '注销会永久删除全部账单和账户信息，无法恢复。确定继续吗？',
			confirmText: '确定注销',
			confirmColor: '#F95B51',
			success: async res => {
				// 取消
				if (!res.confirm) return
				// 确认
				uni.showLoading({
					title: '处理中',
					mask: true
				})
				try {
					await userStore.deleteUserData()
					recordStore.resetRecord()
					await recordStore.fetchRecords()
					uni.hideLoading()
					uni.showToast({
						title: '已注销',
						icon: 'success'
					})
					setTimeout(() => {
						uni.reLaunch({
							url: '/pages/index/index'
						})
					}, 800)
				} catch (err) {
					uni.hideLoading()
					toastError(err, '注销失败')
				}
			}
		})
	}
</script>

<style lang="scss" scoped>
	.profilePage {
		min-height: 100vh;
		padding: 30rpx 40rpx;
		box-sizing: border-box;
		background-color: #fff;

		.options {
			.infoItems {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 24rpx 10rpx;
				border-bottom: 1rpx solid #f2f2f2;

				&:last-child {
					border-bottom: none;
				}

				&.danger .left {
					color: #f95b51;
				}

				.left {
					font-size: 29rpx;
					color: #333;
				}

				.right {
					font-size: 28rpx;
					color: #888;
					display: flex;
					align-items: center;

					&.text {
						max-width: 400rpx;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
					}

					.nicknameInput {
						text-align: right;
						font-size: 29rpx;
						color: #333;
						width: 340rpx;
						height: 40rpx;
					}
				}

				// 头像那一行：右侧是圆形图片
				.avatar {
					width: 100rpx;
					height: 100rpx;
					border-radius: 50%;
					overflow: hidden;

					image {
						width: 100%;
						height: 100%;
					}
				}
			}
		}

		.saveBtn {
			display: flex;
			justify-content: center;
			margin: 60rpx 0;

			.btn {
				width: 100%;
				height: 92rpx;
				line-height: 92rpx;
				border-radius: 46rpx;
				background-color: #2f7e79;
				color: #fff;
				font-size: 32rpx;
			}
		}
	}

	.placeholder {
		color: #c4c4c4;
	}
</style>