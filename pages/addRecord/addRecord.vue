<template>
	<!-- 新增账单 -->
	<view class="addLayout">
		<record-form :key="formKey" @saved="onSaved"></record-form>
	</view>

</template>

<script setup lang="ts">
	import { ref } from 'vue'
	import { onShow } from '@dcloudio/uni-app'

	// fromkey: tabbar 页面切走再切回来页面不会销毁 上次填的内容还在
	const formKey = ref(0)
	let shouldReset = false

	const onSaved = () => {
		shouldReset = true
		uni.switchTab({
			url: '/pages/index/index'
		})	}
	
	onShow(() => {
		if (shouldReset) {
			shouldReset = false
			formKey.value += 1  // 让表单组件重建，相当于清空
		}
	})
</script>

<style lang="scss" scoped>
	.addLayout {
		min-height: 100vh;
		background: #fff;
		padding-bottom: 40rpx;
	}
</style>