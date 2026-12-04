<template>
	<view class="emptyState">
		<view class="icon">
			<uni-icons :type="icon" size="34" color="#c8c8c8"></uni-icons>
		</view>
		<view class="text">
			{{text}}
		</view>
		<view class="subText" v-if="subText">
			{{subText}}
		</view>
	</view>
</template>

<script setup lang="ts">
	// 无记录时占位组件 可重复利用
	withDefaults(
		defineProps<{
			text ?: string
			subText ?: string
			icon ?: string
		}>(),
		{
			text: '暂无数据',
			subText: '',
			icon: 'list',
		}
	)
</script>

<style lang="scss" scoped>
	.emptyState {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 80rpx 0;

		.icon {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 110rpx;
			height: 110rpx;
			border-radius: 50%;
			background-color: #f5f6f6;
		}

		.text {
			margin-top: 24rpx;
			font-size: 27rpx;
			color: #999;
		}

		.subText {
			margin-top: 10rpx;
			font-size: 23rpx;
			color: #bbb;
		}
	}
</style>