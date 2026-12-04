<template>
	<view class="transDetail" hover-class="transDetailHover" :hover-stay-time="80" @click="toRecordDetail">
		<view class="left">
			<view class="icon">
				<image :src="category.iconSrc" mode="aspectFill"></image>
			</view>
			<view class="message">
				<view class="event">{{ category.label }}</view>
				<view class="time">{{ subTitle }}</view>
			</view>
		</view>

		<view class="right">
			<text :class="['amount', item.type === 'income' ? 'income' : 'expense']">
				{{ item.type === 'income' ? '+' : '-' }}{{ formatMoney(item.amount) }}
			</text>
		</view>
	</view>
</template>

<script lang="ts" setup>
	import { computed } from 'vue'
	import { formatMoney, formatDateLabel } from '@/utils/format'
	import { resolveCategory } from '@/utils/category'
	import type { RecordItem } from '@/utils/record'

	// 账单展示行 首页、钱包、账单列表，点击进入账单详情
	const props = withDefaults(
		defineProps<{
			item : RecordItem
			// 是否显示日期
			showDate ?: boolean
		}>(),
		{
			showDate: true
		}
	)

	// 分类信息，名称+图标 找不到时为其他（other）
	const category = computed(() => resolveCategory(props.item.category || props.item.iconType, props.item.type))

	// 副标题 显示日期/去向/账户/备注
	const subTitle = computed(() => {
		if (props.showDate) return formatDateLabel(props.item.date)
		return props.item.fromto || props.item.account || props.item.remark || '无备注'
	})

	// 跳转到账详情页
	const toRecordDetail = () => {
		uni.navigateTo({
			url: `/pages/transactionDetails/transactionDetails?id=${props.item._id}`
		})
	}
</script>

<style lang="scss" scoped>
	.transDetail {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		height: 100rpx;
		margin: 8rpx 0;
		border-radius: 20rpx;

		.left {
			display: flex;
			align-items: center;

			.icon {
				display: flex;
				align-items: center;
				justify-content: center;
				width: 76rpx;
				height: 76rpx;
				background-color: #f5f9fa;
				border-radius: 50%;

				image {
					width: 48rpx;
					height: 48rpx;
				}
			}

			.message {
				margin-left: 18rpx;
				display: flex;
				flex-direction: column;

				.event {
					font-size: 30rpx;
					color: #222;
				}

				.time {
					font-size: 23rpx;
					color: #999;
					margin-top: 8rpx;
				}
			}
		}

		.right {
			font-size: 32rpx;
			font-weight: 600;

			.income {
				color: #25a969;
			}

			.expense {
				color: #f95b51;
			}
		}
	}

	.transDetailHover {
		background-color: #f7f7f7;
	}
</style>