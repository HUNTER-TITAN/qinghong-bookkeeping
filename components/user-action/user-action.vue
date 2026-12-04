<template>
	<view class="userAction" @click="handleClick">
		<view class="left">
			<view class="icons">
				<uni-icons :type="iconType" color="#2F7E79" size="22"></uni-icons>
			</view>
			<view class="event">
				{{event}}
			</view>
		</view>
		<view class="right">
			<uni-icons type="right" color="#2F7E79" size="20"></uni-icons>
		</view>
	</view>
</template>

<script lang="ts" setup>
	defineProps({
		iconType:{
			type: String,
			default: 'gear-filled'
		},
		event:{
			type: String,
			default: '个人资料'
		}
	})
	
	// 定义向外抛出的click事件
	const emit = defineEmits(['click'])
		
	const handleClick = () => {
		emit('click')
	}
</script>

<style lang="scss" scoped>
	.userAction{
		width: 100%;
		height: 90rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		
		.left{
			display: flex;
			font-size: 29rpx;
			.event{
				margin-left: 40rpx;
			}
		}
		.right{
			
		}
	}
</style>