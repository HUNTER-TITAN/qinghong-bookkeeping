<template>
	<view class="walletPage">
		<view class="header">
			<view class="totalBalance">
				<view class="title">总资产</view>
				<view class="totalAmount">¥{{ formatMoney(recordStore.totalAssets) }}</view>
				<view class="accountCount">{{ userStore.info.accounts.length }} 个账户</view>
			</view>

			<view class="options">
				<view class="optionItem" @click="toAddAccount">
					<view class="optionIcon">
						<uni-icons type="plus" size="24" color="#438883"></uni-icons>
					</view>
					<text>添加账户</text>
				</view>
				<view class="optionItem" @click="toAllAccounts">
					<view class="optionIcon">
						<uni-icons type="wallet" size="24" color="#438883"></uni-icons>
					</view>
					<text>查看账户</text>
				</view>
				<view class="optionItem" @click="toAllRecords">
					<view class="optionIcon">
						<uni-icons type="list" size="24" color="#438883"></uni-icons>
					</view>
					<text>查看账单</text>
				</view>
			</view>
		</view>

		<view class="sheet">
			<view class="segment">
				<tab-segment v-model="typeIndex" :eventName="['支出', '收入']"></tab-segment>
			</view>

			<view class="detailTitle">
				<text>
					本月总{{ typeIndex === 0 ? '支出' : '收入' }}：
					<text :class="['totalValue', typeIndex === 0 ? 'expense' : 'income']">
						¥{{ formatMoney(showAmount) }}
					</text>
				</text>
				<text class="count">共 {{ currentList.length }} 笔</text>
			</view>

			<empty-state
				v-if="currentList.length === 0"
				:text="`本月还没有${typeIndex === 0 ? '支出' : '收入'}记录`"
			></empty-state>

			<transaction-details
				v-for="item in currentList"
				:key="item._id"
				:item="item"
			></transaction-details>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { formatMoney, currentMonthString } from '@/utils/format'
import { filterRecords, sumAmount } from '@/utils/record'
import { useUserStore } from '@/stores/users'
import { useRecordStore } from '@/stores/records'

const userStore = useUserStore()
const recordStore = useRecordStore()

const typeIndex = ref(0)

const thisMonth = computed(() => filterRecords(recordStore.list, { month: currentMonthString() }))

const currentList = computed(() =>
	thisMonth.value.filter(item => item.type === (typeIndex.value === 0 ? 'expense' : 'income'))
)

const showAmount = computed(() => sumAmount(currentList.value))

const toAddAccount = () => {
	uni.navigateTo({ url: '/pages/addAccount/addAccount' })
}

const toAllAccounts = () => {
	uni.navigateTo({ url: '/pages/allAccounts/allAccounts' })
}

const toAllRecords = () => {
	uni.navigateTo({ url: '/pages/allRecords/allRecords' })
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
.walletPage {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background-color: #388b85;

	.header {
		padding: 50rpx 40rpx 40rpx;

		.totalBalance {
			display: flex;
			flex-direction: column;
			align-items: center;
			color: #fff;

			.title {
				font-size: 28rpx;
				color: #d0e6e4;
			}

			.totalAmount {
				margin-top: 16rpx;
				font-size: 58rpx;
				font-weight: 600;
			}

			.accountCount {
				margin-top: 10rpx;
				font-size: 23rpx;
				color: #cfe5e3;
			}
		}

		.options {
			display: flex;
			justify-content: space-around;
			margin-top: 46rpx;

			.optionItem {
				display: flex;
				flex-direction: column;
				align-items: center;
				font-size: 24rpx;
				color: #e5f2f0;

				.optionIcon {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 88rpx;
					height: 88rpx;
					border-radius: 50%;
					background-color: rgba(255, 255, 255, 0.92);
					margin-bottom: 14rpx;
				}
			}
		}
	}

	.sheet {
		flex: 1;
		padding: 34rpx 40rpx 40rpx;
		background-color: #fff;
		border-radius: 40rpx 40rpx 0 0;

		.segment {
			margin-top: 6rpx;
		}

		.detailTitle {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin: 34rpx 0 10rpx;
			font-size: 29rpx;
			color: #444;

			.totalValue {
				font-weight: 600;

				&.expense {
					color: #f93f35;
				}

				&.income {
					color: #25a969;
				}
			}

			.count {
				font-size: 23rpx;
				color: #999;
			}
		}
	}
}
</style>
