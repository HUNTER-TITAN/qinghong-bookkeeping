<template>
	<view class="statPage">
		<!-- 顶部：月份切换 + 收支切换 + 合计 -->
		<view class="header">
			<view class="monthBar">
				<view class="arrow" @click="changeMonth(-1)">
					<uni-icons type="left" size="16" color="#fff"></uni-icons>
				</view>
				<text class="monthText">{{ monthLabel }}</text>
				<view class="arrow" :class="{ disabled: !canGoNext }" @click="changeMonth(1)">
					<uni-icons type="right" size="16" color="#fff"></uni-icons>
				</view>
			</view>

			<view class="summary">
				<tab-segment v-model="typeIndex" :eventName="['支出', '收入']"></tab-segment>

				<view class="total">
					<text class="symbol">¥</text>{{ formatMoney(currentTotal) }}
				</view>
				<view class="sub">共 {{ currentList.length }} 笔</view>
			</view>
		</view>

		<!-- 白色面板：概览 + 分类排行 -->
		<view class="sheet">
			<view class="overview">
				<view class="overviewItem">
					<view class="label">本月收入</view>
					<view class="value income">¥{{ formatMoney(totals.income) }}</view>
				</view>
				<view class="overviewItem">
					<view class="label">本月支出</view>
					<view class="value expense">¥{{ formatMoney(totals.expense) }}</view>
				</view>
				<view class="overviewItem">
					<view class="label">本月结余</view>
					<view class="value">¥{{ formatMoney(totals.balance) }}</view>
				</view>
			</view>

			<view class="rankTitle">
				<text>分类排行</text>
				<text class="tip">按金额从高到低</text>
			</view>

			<empty-state v-if="ranking.length === 0" :text="`本月还没有${type === 'income' ? '收入' : '支出'}记录`"></empty-state>

			<view class="rank" v-for="item in ranking" :key="item.category">
				<view class="rankIcon">
					<image :src="item.iconSrc" mode="aspectFit"></image>
				</view>

				<view class="rankMain">
					<view class="rankRow">
						<text class="name">{{ item.label }}</text>
						<text class="amount">¥{{ formatMoney(item.amount) }}</text>
					</view>
					<view class="bar">
						<view class="barInner" :class="type === 'income' ? 'income' : 'expense'"
							:style="{ width: item.percent + '%' }"></view>
					</view>
					<view class="rankRow sub">
						<text>{{ item.count }} 笔</text>
						<text>{{ item.percent }}%</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed, ref } from 'vue'
	import { onPullDownRefresh } from '@dcloudio/uni-app'
	import { formatMoney, currentMonthString, formatMonthLabel, shiftMonth } from '@/utils/format'
	import { calTotals, filterRecords, groupByCategory, type RecordType } from '@/utils/record'
	import { resolveCategory } from '@/utils/category'
	import { useRecordStore } from '@/stores/records'

	const recordStore = useRecordStore()
	const month = ref(currentMonthString())
	// 0 = 支出，1 = 收入
	const typeIndex = ref(0)
	const type = computed<RecordType>(() => (typeIndex.value === 0 ? 'expense' : 'income'))

	const monthLabel = computed(() => formatMonthLabel(month.value))
	const canGoNext = computed(() => month.value < currentMonthString())

	// 本月全部账单
	const monthRecords = computed(() => filterRecords(recordStore.list, { month: month.value }))
	// 本月收入/支出/结余
	const totals = computed(() => calTotals(monthRecords.value))
	// 当前类型（支出/收入）的账单
	const currentList = computed(() => monthRecords.value.filter(item => item.type === type.value))
	const currentTotal = computed(() => (type.value === 'income' ? totals.value.income : totals.value.expense))

	// 分类排行数据
	const ranking = computed(() =>
		groupByCategory(currentList.value).map(row => {
			const category = resolveCategory(row.category, type.value)
			return {
				...row,
				label: category.label,
				iconSrc: category.iconSrc,
			}
		})
	)

	// 切换月份，offset = -1 上个月，1 下个月
	const changeMonth = (offset : number) => {
		const next = shiftMonth(month.value, offset)
		// 不允许翻到未来
		if (offset > 0 && next > currentMonthString()) return
		month.value = next
	}

	onPullDownRefresh(async () => {
		try {
			await recordStore.fetchRecords()
		} finally {
			uni.stopPullDownRefresh()
		}
	})
</script>

<style lang="scss" scoped>
	.statPage {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #388b85;

		.header {
			padding: 40rpx 40rpx 40rpx;

			.monthBar {
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 10rpx;

				.arrow {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 56rpx;
					height: 56rpx;
					border-radius: 50%;
					background-color: rgba(255, 255, 255, 0.15);

					&.disabled {
						opacity: 0.3;
					}
				}

				.monthText {
					width: 240rpx;
					text-align: center;
					font-size: 30rpx;
					color: #fff;
				}
			}

			.summary {
				margin-top: 30rpx;
				padding: 28rpx 30rpx 32rpx;
				background-color: #2f7e79;
				border-radius: 32rpx;

				.total {
					margin-top: 26rpx;
					text-align: center;
					font-size: 62rpx;
					font-weight: 600;
					color: #fff;

					.symbol {
						font-size: 34rpx;
						margin-right: 6rpx;
					}
				}

				.sub {
					text-align: center;
					font-size: 24rpx;
					color: #cfe5e3;
					margin-top: 6rpx;
				}
			}
		}

		.sheet {
			flex: 1;
			padding: 34rpx 40rpx 40rpx;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0 0;

			.overview {
				display: flex;
				justify-content: space-between;

				.overviewItem {
					flex: 1;
					text-align: center;

					.label {
						font-size: 24rpx;
						color: #999;
					}

					.value {
						margin-top: 12rpx;
						font-size: 30rpx;
						font-weight: 600;
						color: #333;

						&.income {
							color: #25a969;
						}

						&.expense {
							color: #f95b51;
						}
					}
				}
			}

			.rankTitle {
				display: flex;
				justify-content: space-between;
				align-items: baseline;
				margin: 50rpx 0 20rpx;
				padding-top: 30rpx;
				border-top: 1rpx solid #f2f2f2;

				text {
					font-size: 31rpx;
					font-weight: 600;
					color: #222;
				}

				.tip {
					font-size: 22rpx;
					font-weight: normal;
					color: #bbb;
				}
			}

			.rank {
				display: flex;
				align-items: center;
				padding: 20rpx 0;

				.rankIcon {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 76rpx;
					height: 76rpx;
					border-radius: 50%;
					background-color: #f5f9fa;
					flex-shrink: 0;

					image {
						width: 46rpx;
						height: 46rpx;
					}
				}

				.rankMain {
					flex: 1;
					margin-left: 20rpx;

					.rankRow {
						display: flex;
						justify-content: space-between;
						align-items: center;

						.name {
							font-size: 28rpx;
							color: #333;
						}

						.amount {
							font-size: 28rpx;
							color: #333;
							font-weight: 600;
						}

						&.sub {
							margin-top: 8rpx;
							font-size: 22rpx;
							color: #aaa;
						}
					}

					.bar {
						margin: 12rpx 0 4rpx;
						height: 10rpx;
						border-radius: 5rpx;
						background-color: #f2f4f4;
						overflow: hidden;

						.barInner {
							height: 100%;
							border-radius: 5rpx;
							transition: width 0.3s ease;

							&.expense {
								background: linear-gradient(90deg, #ffb4ae, #f95b51);
							}

							&.income {
								background: linear-gradient(90deg, #a9e2c5, #25a969);
							}
						}
					}
				}
			}
		}
	}
</style>