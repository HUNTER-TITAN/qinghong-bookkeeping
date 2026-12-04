<template>
	<view class="tabSegment">
		<!-- 滑动滑块 -->
		<view class="slider" :style="sliderStyle"></view>
		<view class="tab-item" v-for="item,index in items" :key="item" :class="{active: tabIndex === index}"
			@click="switchTab(index)">
			{{item}}
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed } from 'vue'

	const props = withDefaults(
		defineProps<{
			//事件名，默认为两个 
			eventName ?: string[]
		}>(),
		{
			// 引用类型默认值必须用函数返回，不能直接写数组
			eventName: () => ['收入', '支出']
		}
	)
	// 当前选中的下标，默认为0
	const tabIndex = defineModel<number>({ default: 0 })

	const items = computed(() => props.eventName && props.eventName.length ? props.eventName : ['收入', '支出'])

	// 滑块偏移位置
	const sliderStyle = computed(() => ({
		width: `calc((100% - 16rpx) / ${items.value.length})`,
		transform: `translateX(${tabIndex.value * 100}%)`,
	}))

	const switchTab = (index : number) => {
		tabIndex.value = index
	}
</script>

<style lang="scss" scoped>
	.tabSegment {
		position: relative;
		display: flex;
		width: 100%;
		height: 90rpx;
		background-color: #f5f6f6;
		border-radius: 999rpx;
		padding: 8rpx;
		box-sizing: border-box;
		overflow: hidden;

		.slider {
			position: absolute;
			top: 8rpx;
			left: 8rpx;
			height: calc(100% - 16rpx);
			background-color: #ffffff;
			border-radius: 999rpx;
			box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.06);
			//核心滑动过渡动画
			transition: transform 0.3s ease;
		}

		.tab-item {
			flex: 1;
			z-index: 2; //文字浮在滑块上方
			display: flex;
			justify-content: center;
			align-items: center;
			font-size: 27rpx;
			color: #666666;
			transition: color 0.2s ease;

			&.active {
				color: #2f7e79;
				font-weight: 600;
			}
		}
	}
</style>