<template>
	<view class="aboutPage">
		<view class="brandArea">
			<view class="logo">
				<text>青</text>
			</view>
			<view class="appName">青虹记账</view>
			<view class="appDesc">简单、清爽的个人记账小程序</view>
		</view>

		<!-- 功能简介 -->
		<view class="section">
			<view class="sectionTitle">功能简介</view>
			<view class="featureList">
				<view class="featureItem">记录日常收支</view>
				<view class="featureItem">按天查看账单</view>
				<view class="featureItem">分类统计排行</view>
				<view class="featureItem">多账户记账</view>
				<view class="featureItem">账单编辑删除</view>
				<view class="featureItem">自定义头像背景</view>
			</view>
		</view>

		<view class="section">
			<view class="sectionTitle">关于开发者</view>
			<view class="devInfo">
				<text>独立开发者，热爱前端与设计。</text>
				<text>本小程序为个人学习作品，使用 uni-app + Vue3 + uniCloud 开发。</text>
				<text>UI 设计参考：平平无奇涵 - 记账APP界面设计 [即时设计]</text>
				<text>遵循 CC BY 4.0 协议：https://creativecommons.org/licenses/by/4.0/</text>
			</view>
		</view>

		<view class="footer">
			<text>© 2026 青虹记账 · v1.0.0</text>
			<text>Made with ❤️</text>
		</view>
	</view>
</template>

<script setup lang="ts">

</script>

<style lang="scss" scoped>
.aboutPage {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	padding: 40rpx;
	box-sizing: border-box;
	background-color: #f8f9fa;

	.brandArea {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 60rpx 20rpx 40rpx;
		background-color: #fff;
		border-radius: 32rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);

		.logo {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 150rpx;
			height: 150rpx;
			border-radius: 50%;
			background: linear-gradient(135deg, #4aa39c, #2f7e79);
			box-shadow: 0 10rpx 24rpx rgba(56, 139, 133, 0.3);

			text {
				font-size: 68rpx;
				font-weight: 600;
				color: #fff;
			}
		}

		.appName {
			margin-top: 24rpx;
			font-size: 42rpx;
			font-weight: 600;
			color: #222;
		}

		.appDesc {
			margin-top: 12rpx;
			font-size: 26rpx;
			color: #999;
		}
	}

	.section {
		margin-top: 24rpx;
		padding: 32rpx;
		background-color: #fff;
		border-radius: 24rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);

		.sectionTitle {
			margin-bottom: 24rpx;
			font-size: 32rpx;
			font-weight: 600;
			color: #222;
		}
	}

	.featureList {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16rpx;

		.featureItem {
			padding: 20rpx;
			background-color: #f5f7fa;
			border-radius: 16rpx;
			text-align: center;
			font-size: 26rpx;
			color: #444;
		}
	}

	.devInfo {
		display: flex;
		flex-direction: column;
		gap: 12rpx;
		font-size: 27rpx;
		line-height: 1.7;
		color: #666;
	}

	.footer {
		display: flex;
		flex-direction: column;
		gap: 8rpx;
		margin-top: auto;
		padding: 50rpx 0 30rpx;
		text-align: center;
		font-size: 23rpx;
		color: #bbb;
	}
}
</style>
