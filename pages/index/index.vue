<template>
	<view class="indexPage">
		<view class="header">
			<common-title :nickname="userStore.info.nickname"></common-title>
			<!-- 余额卡 显示余额、收入和支出 -->
			<view class="balanceCard" @click="toWallet">
				<view class="totalBalance">
					<view class="totalTitle">总资产</view>
					<view class="totalAmount">￥{{ formatMoney(recordStore.totalAssets) }}</view>
				</view>

				<!-- 收入和支出 -->
				<view class="detail">
					<view class="item">
						<view class="title">
							<view class="icons"><text class="icon">↑</text></view>
							<text>本月收入</text>
						</view>
						<view class="amount">¥{{ formatMoney(monthTotals.income) }}</view>
					</view>
					<view class="item">
						<view class="title">
							<view class="icons"><text class="icon">↓</text></view>
							<text>本月支出</text>
						</view>
						<view class="amount">¥{{ formatMoney(monthTotals.expense) }}</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 交易记录 放在余额卡片下面 绿色背景之外 只显示本月的交易记录 -->
		<view class="sheet">
			<view class="transTitle">
				<view class="left">本月交易记录</view>
				<view class="right" @click="toAllRecords">
					<text>全部账单</text>
					<uni-icons type="right" size="12" color="#999"></uni-icons>
				</view>
			</view>

			<empty-state v-if="monthRecords.length === 0" text="本月还没有记账" sub-text="点击底部 记账 记录本月第一笔"></empty-state>
			<transaction-details v-for="item in monthRecords" :item="item" :key="item._id"></transaction-details>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed } from 'vue'
	import { onPullDownRefresh } from '@dcloudio/uni-app'
	import { formatMoney, currentMonthString } from '@/utils/format.ts'
	import { calTotals, filterRecords } from '@/utils/record'
	import { useUserStore } from '@/stores/users'
	import { useRecordStore } from '@/stores/records'

	const userStore = useUserStore()
	const recordStore = useRecordStore()

	// 本月账单，按日期倒序
	const monthRecords = computed(() => filterRecords(recordStore.list, { month: currentMonthString() }))

	// 本月 支出 / 收入
	const monthTotals = computed(() => calTotals(monthRecords.value))

	const toWallet = () => {
		uni.switchTab({
			url: '/pages/wallet/wallet'
		})
	}

	const toAllRecords = () => {
		uni.navigateTo({
			url: '/pages/allRecords/allRecords'
		})
	}

	onPullDownRefresh(async () => {
		try {
			await Promise.all([userStore.fetchUserInfo(), recordStore.fetchRecords()])
		} catch (err) {
			console.error('刷新失败', err)
		} finally {
			uni.stopPullDownRefresh()
		}
	})
</script>

<style lang="scss" scoped>
	.indexPage {
		display: flex;
		flex-direction: column; // 从上往下排列
		min-height: 100vh;
		background-color: #388b85;

		.header {
			padding: 30rpx 40rpx 0;
		}

		.balanceCard {
			margin-top: 30rpx;
			padding: 36rpx; // 卡片内边距，控制文字距离边框
			display: flex;
			flex-direction: column;
			background-color: #2F7E79;
			border-radius: 40rpx;
			color: #fff;
			box-shadow: 0 8rpx 24rpx rgba(31, 86, 82, 0.45);

			.totalBalance {
				.totalTitle {
					font-size: 28rpx;
					color: #D0E6E4;
				}

				.totalAmount {
					margin-top: 16rpx;
					font-size: 58rpx;
					font-weight: 600;
				}
			}

			.detail {
				display: flex;
				justify-content: space-between;
				margin-top: 40rpx;

				.item {
					flex: 1;

					.title {
						display: flex;
						align-items: center;
						font-size: 26rpx;
						color: #D0E6E4;

						.icons {
							display: flex;
							align-items: center;
							justify-content: center;
							width: 32rpx;
							height: 32rpx;
							background: #4E918D;
							border-radius: 16rpx;

							.icon {
								// display: flex;
								// align-items: center;
								// justify-content: center;
								font-size: 22rpx;
								color: #fff;
							}
						}

						text {
							margin-left: 10rpx;
						}
					}

					.amount {
						font-size: 34rpx;
						margin-top: 12rpx;
						font-weight: 600;
					}
				}
			}
		}

		.sheet {
			flex: 1;
			margin-top: 30rpx;
			padding: 34rpx 40rpx 40rpx;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0 0;
			box-sizing: border-box;

			.transTitle {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 12rpx;

				.left {
					font-size: 32rpx;
					font-weight: 600;
					color: #222
				}

				.right {
					display: flex;
					align-items: center;
					font-size: 25rpx;
					color: #999;

					text {
						margin-right: 6rpx;
					}
				}
			}
		}
	}
</style>