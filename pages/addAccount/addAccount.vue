<template>
	<view class="accountPage">
		<view class="card">
			<!-- 账户名称 -->
			<view class="row">
				<text class="label">账户名称</text>
				<input class="input" type="text" v-model="form.name" placeholder="如：招商银行卡"
					placeholder-class="placeholder" maxlength="12" />
			</view>

			<!-- 账户类型 -->
			<view class="row">
				<text class="label">账户类型</text>
				<picker class="picker" mode="selector" :range="typeLabels" :value="typeIndex" @change="onTypeChange">
					<view class="pickerValue">
						<view class="dot" :style="{ backgroundColor: currentType.color }"></view>
						<text>{{ currentType.label }}</text>
						<uni-icons type="right" size="14" color="#c0c0c0"></uni-icons>
					</view>
				</picker>
			</view>

			<!-- 初始余额 -->
			<view class="row last">
				<text class="label">初始余额</text>
				<input class="input" type="digit" v-model="form.balanceText" placeholder="0.00"
					placeholder-class="placeholder" @blur="onBalanceBlur" />
			</view>
		</view>

		<view class="tip">
			初始余额 = 你开始用这个小程序记账之前，这个账户里本来就有的钱。
			之后每一笔收支都会自动在它的基础上加减。
		</view>

		<view class="saveBtn" :class="{ disabled: saving }" @click="save">保存账户</view>
	</view>
</template>

<script setup lang="ts">
	import { computed, reactive, ref } from 'vue'
	import { ACCOUNT_TYPES, getAccountType } from '@/utils/account'
	import { limitAmountInput, parseAmount } from '@/utils/format'
	import { useUserStore } from '@/stores/users'
	import { toastError } from '@/utils/cloud'

	const userStore = useUserStore()

	const form = reactive({
		name: '',
		type: 'cash',
		balanceText: '',
	})
	const saving = ref(false)

	const typeLabels = ACCOUNT_TYPES.map(item => item.label)
	const typeIndex = computed(() => {
		const index = ACCOUNT_TYPES.findIndex(item => item.value === form.type)
		return index === -1 ? 0 : index
	})
	const currentType = computed(() => getAccountType(form.type))

	const onTypeChange = (event : any) => {
		form.type = ACCOUNT_TYPES[Number(event.detail.value)].value
	}

	const onBalanceBlur = () => {
		form.balanceText = limitAmountInput(form.balanceText)
	}

	const save = async () => {
		if (saving.value) return

		const name = form.name.trim()
		if (!name) {
			uni.showToast({ title: '请填写账户名称', icon: 'none' })
			return
		}
		if (userStore.accountNames.includes(name)) {
			uni.showToast({ title: '账户名称已存在', icon: 'none' })
			return
		}
		if (userStore.info.accounts.length >= 20) {
			uni.showToast({ title: '最多添加 20 个账户', icon: 'none' })
			return
		}

		saving.value = true
		try {
			await userStore.addAccount({
				// id 由云函数 saveAccount 统一生成，前端只负责传业务字段
				name,
				type: form.type,
				balance: parseAmount(form.balanceText),
			})
			uni.showToast({ title: '添加成功', icon: 'success' })
			setTimeout(() => {
				uni.navigateBack({
					delta: 1,
					fail: () => uni.switchTab({ url: '/pages/wallet/wallet' }),
				})
			}, 600)
		} catch (err) {
			toastError(err, '添加失败')
		} finally {
			saving.value = false
		}
	}
</script>

<style lang="scss" scoped>
	.accountPage {
		min-height: 100vh;
		padding: 40rpx;
		box-sizing: border-box;
		background-color: #f7f9f9;

		.card {
			background-color: #fff;
			border-radius: 30rpx;
			padding: 0 30rpx;
			box-shadow: 0 8rpx 30rpx rgba(69, 80, 69, 0.08);

			.row {
				display: flex;
				justify-content: space-between;
				align-items: center;
				height: 110rpx;
				border-bottom: 1rpx solid #f2f2f2;

				&.last {
					border-bottom: none;
				}

				.label {
					font-size: 29rpx;
					color: #333;
					flex-shrink: 0;
				}

				.input {
					flex: 1;
					margin-left: 30rpx;
					text-align: right;
					font-size: 29rpx;
				}

				.picker {
					flex: 1;

					.pickerValue {
						display: flex;
						align-items: center;
						justify-content: flex-end;
						font-size: 29rpx;
						color: #333;

						.dot {
							width: 16rpx;
							height: 16rpx;
							border-radius: 50%;
							margin-right: 12rpx;
						}

						text {
							margin-right: 8rpx;
						}
					}
				}
			}
		}

		.tip {
			margin-top: 24rpx;
			padding: 0 10rpx;
			font-size: 23rpx;
			line-height: 1.6;
			color: #999;
		}

		.saveBtn {
			margin-top: 60rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			height: 96rpx;
			border-radius: 48rpx;
			background-color: #438883;
			color: #fff;
			font-size: 32rpx;
			font-weight: 600;

			&.disabled {
				opacity: 0.6;
			}
		}
	}

	.placeholder {
		color: #c4c4c4;
	}
</style>