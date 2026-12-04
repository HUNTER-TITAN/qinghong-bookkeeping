<template>
	<!-- 编辑账单 -->
	<view class="editLayout">
		<record-form v-if="recordId" :record-id="recordId" @saved="onSaved"></record-form>
		<!-- <view class="saveBtn">保存</view> -->
	</view>
</template>

<script setup lang="ts">
	import { ref } from 'vue';
	import { onLoad } from '@dcloudio/uni-app'
	
	const recordId = ref('')
	onLoad((options?: Record<string, string>) => {
		recordId.value = options?.id || ''
		if (!recordId.value) {
			uni.showToast({
				title: '缺少账单id',
				icon: 'none'
			})
		}
	})
	
	const onSaved = () => {
		uni.navigateBack({
			delta: 1,
			fail: () => {
				uni.switchTab({
					url: '/pages/index/index'
				})
			}
		})
	}
</script>

<style lang="scss">
	.editLayout {
		min-height: 100vh;
		background: #fff;
		padding-bottom: 40rpx;
	}
</style>