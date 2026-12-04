<template>
	<view class="allPage">
		<view class="header">
			<view class="monthBar">
				<view class="arrow" @click="changeMonth(-1)">
					<uni-icons type="left" size="16" color="#fff"></uni-icons>
				</view>
				<view class="monthText">{{ monthLabel }}</view>
				<view class="arrow" :class="{ disabled: !canGoNext }" @click="changeMonth(+1)">
					<uni-icons type="right" size="16" color="#fff"></uni-icons>
				</view>
			</view>

			<view class="totals">
				<view class="totalItem">
					<text class="label">收入</text>
					<text class="value income">￥ {{formatMoney(totals.income)}}</text>
				</view>
				<view class="totalItem">
					<text class="label">支出</text>
					<text class="value expense">￥ {{formatMoney(totals.expense)}}</text>
				</view>
				<view class="totalItem">
					<text class="label">结余</text>
					<text class="value">￥ {{formatMoney(totals.balance)}}</text>
				</view>
			</view>

			<view class="segment">
				<tab-segment v-model="typeIndex" :eventName="['全部', '收入', '支出']"></tab-segment>
			</view>
		</view>

		<view class="sheet">
			<empty-state v-if="groups.length === 0" text="这个月还没有账单" sub-text="换个筛选条件或去记一笔吧"></empty-state>

			<view class="group" v-for="group in groups" :key="group.date">
				<view class="groupHeader">
					<text class="date">{{ getDateTitle(group.date) }}</text>
					<text class="dayTotal">
						<text v-if="group.income > 0" class="income">收入 ¥{{ formatMoney(group.income) }}</text>
						<text v-if="group.expense > 0" class="expense">支出 ¥{{ formatMoney(group.expense) }}</text>
					</text>
				</view>

				<transaction-details v-for="item in group.items" :key="item._id" :item="item"
					:show-date="false"></transaction-details>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed, ref } from 'vue'
	import { onPullDownRefresh } from '@dcloudio/uni-app'
	import { formatMoney, currentMonthString, formatMonthLabel, formatDateLabel, shiftMonth } from '@/utils/format';
	import { calTotals, filterRecords, groupByDate, isToday, RecordType } from '@/utils/record'
	import { useRecordStore } from '@/stores/records';

	const recordStore = useRecordStore()

	// 当前月份
	const month = ref(currentMonthString())

	// 0 全部 1 收入 2 支出
	const typeIndex = ref(0)
	const typeFilter = computed<RecordType | 'all'>(() => {
		if (typeIndex.value === 1) return 'income'
		if (typeIndex.value === 2) return 'expense'
		return 'all'
	})
	// 转yyyy年mm月
	const monthLabel = computed(() => formatMonthLabel(month.value))
	const canGoNext = computed(() => month.value < currentMonthString())

	// 当前筛选条件下的账单
	const list = computed(() =>
		filterRecords(recordStore.list, {
			month: month.value,
			type: typeFilter.value
		})
	)

	const totals = computed(() => calTotals(list.value))

	const groups = computed(() => groupByDate(list.value))

	// 日期分组标题
	const getDateTitle = (date : string) => (isToday(date) ? '今天' : formatDateLabel(date))
	const changeMonth = (offset : number) => {
		const next = shiftMonth(month.value, offset)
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
	.allPage {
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

			.totals {
				display: flex;
				justify-content: space-between;
				margin: 30rpx 0;
				padding: 26rpx 24rpx;
				background-color: #2f7e79;
				border-radius: 28rpx;

				.totalItem {
					flex: 1;
					display: flex;
					flex-direction: column;
					align-items: center;

					.label {
						font-size: 23rpx;
						color: #cfe5e3;
					}

					.value {
						margin-top: 10rpx;
						font-size: 30rpx;
						font-weight: 600;
						color: #fff;

						&.income {
							color: #b7f0d4;
						}

						&.expense {
							color: #ffc7c1;
						}
					}
				}
			}
		}

		.sheet {
			flex: 1;
			padding: 20rpx 40rpx 40rpx;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0 0;

			.group {
				.groupHeader {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 24rpx 0 10rpx;

					.date {
						font-size: 26rpx;
						color: #666;
						font-weight: 600;
					}

					.dayTotal {
						font-size: 22rpx;
						color: #aaa;

						.income {
							color: #25a969;
							margin-right: 14rpx;
						}

						.expense {
							color: #f95b51;
						}
					}
				}
			}
		}
	}
</style>