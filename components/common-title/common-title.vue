<template>
	<view class="commonTitle">
		<!-- </view> -->
		<view class="hello" v-if="!title">
			<view class="left">
				<view class="greeting">
					{{greeting}},
				</view>
				<view class="username">
					{{nickname}}
				</view>
			</view>
			<view class="right" @click="onBellClick">
				<uni-icons v-if="showBell" type="notification" size="30" color="#fff"></uni-icons>
			</view>
		</view>

		<view class="titleBar" v-else>
			<view class="back" v-if="showBack" @click="goBack">
				<uni-icons type="left" size="22" color="#fff"></uni-icons>
			</view>
			<text class="titleText">{{ title }}</text>
			<!-- 右侧占位，让标题在视觉上居中 -->
			<view class="placeholder"></view>
		</view>
	</view>
</template>

<script lang="ts" setup>
	import { computed } from 'vue'
	const props = withDefaults(
		defineProps<{
			nickname ?: string
			title ?: string
			showBack ?: boolean
			showBell ?: boolean
		}>(),
		{
			nickname: '记账用户',
			title: '',
			showBack: false,
			showBell: true
		}
	)


	const greeting = computed(() => {
		const hour = new Date().getHours()
		if (hour >= 6 && hour < 11) return '早上好'
		if (hour >= 11 && hour < 13) return '中午好'
		if (hour >= 13 && hour < 18) return '下午好'
		if (hour >= 18 && hour < 23) return '晚上好'
		return '夜深了'
	})

	/** 返回上一页；如果是直接进入的页面（没有上一页），就回首页 */
	const goBack = () => {
		uni.navigateBack({
			delta: 1,
			fail: () => {
				uni.switchTab({ url: '/pages/index/index' })
			},
		})
	}

	// 消息功能未完善，占位
	const onBellClick = () => {
		uni.showToast({ title: '暂无新消息', icon: 'none' })
	}
</script>

<style lang="scss" scoped>
	.commonTitle {
		width: 100%;
		height: 87rpx;
		color: #fff;

		.hello {
			display: flex;
			width: 100%;
			justify-content: space-between;
			align-items: center;

			.left {
				display: flex;
				flex-direction: column;

				.greeting {
					font-size: 26rpx;
					opacity: 0.9;
				}

				.username {
					font-size: 35rpx;
					font-weight: 600;
				}
			}

			.right {
				display: flex;
				align-items: center;
				justify-content: flex-end;
				width: 60rpx;
			}
		}

		.titleBar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 87rpx;

			.titleText {
				font-size: 34rpx;
				font-weight: 600;
			}

			// 返回按钮和右侧占位宽度一致，保证标题居中
			.back,
			.placeholder {
				width: 60rpx;
				height: 60rpx;
				display: flex;
				align-items: center;
			}
		}
	}
</style>