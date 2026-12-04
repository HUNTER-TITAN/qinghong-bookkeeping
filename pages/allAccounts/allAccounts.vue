<template>
	<view class="accountsPage">
		<view class="header">
			<view class="title">我的账户</view>
			<view class="summary">
				<text>共 {{ accounts.length }} 个账户</text>
				<text class="dot">·</text>
				<text>总资产 ¥{{ formatMoney(totalAssets) }}</text>
			</view>
		</view>

		<view class="sheet">
			<view class="accountItem" v-for="account in accounts" :key="account.id" hover-class="itemHover"
				:hover-stay-time="80" @click="openDetail(account)">
				<view class="badge" :style="{ backgroundColor: getAccountType(account.type).color }">
					{{ getAccountBadge(account.name) }}
				</view>
				<view class="info">
					<view class="name">{{ account.name }}</view>
					<view class="type">{{ getAccountType(account.type).label }}</view>
				</view>
				<view class="balance">
					<view class="amount">¥{{ formatMoney(calAccountBalance(account, recordStore.list)) }}</view>
					<view class="label">当前余额</view>
				</view>
				<uni-icons type="right" size="16" color="#c8c8c8"></uni-icons>
			</view>

			<empty-state v-if="accounts.length === 0" icon="wallet" text="还没有账户"
				sub-text="添加一个现金或银行卡账户，开始记账吧"></empty-state>

			<view class="addBtn" @click="toAddAccount">
				<uni-icons type="plus" size="18" color="#fff"></uni-icons>
				<text>添加账户</text>
			</view>

		</view>

		<view class="mask" v-if="activeAccount" @click="closeDetail" @touchmove.stop.prevent>
			<view class="card" @click.stop>
				<!-- 查看模式 -->
				<template v-if="!editing">
					<view class="cardTop">
						<view class="badge big" :style="{ backgroundColor: getAccountType(activeAccount.type).color }">
							{{ getAccountBadge(activeAccount.name) }}
						</view>
						<view class="cardName">{{ activeAccount.name }}</view>
						<view class="cardType">{{ getAccountType(activeAccount.type).label }}</view>
					</view>

					<view class="cardBalance">
						<view class="label">当前余额</view>
						<view class="value">¥{{ formatMoney(activeStats.balance) }}</view>
					</view>

					<view class="cardStats">
						<view class="stat">
							<view class="v income">¥{{ formatMoney(activeStats.income) }}</view>
							<view class="k">累计收入</view>
						</view>
						<view class="stat">
							<view class="v expense">¥{{ formatMoney(activeStats.expense) }}</view>
							<view class="k">累计支出</view>
						</view>
						<view class="stat">
							<view class="v">{{ activeStats.count }}</view>
							<view class="k">账单笔数</view>
						</view>
					</view>

					<view class="cardRow">
						<text class="k">初始余额</text>
						<text class="v">¥{{ formatMoney(activeAccount.balance) }}</text>
					</view>

					<view class="cardActions">
						<view class="btn ghost" @click="startEdit">修改</view>
						<view class="btn danger" @click="removeActive">删除</view>
					</view>

					<view class="closeTip">点击空白处关闭</view>
				</template>

				<!-- 编辑模式：不跳页，直接在卡片里改 -->
				<template v-else>
					<view class="editTitle">修改账户</view>

					<view class="formRow">
						<text class="k">账户名称</text>
						<input class="v" type="text" v-model="form.name" maxlength="12" placeholder="请输入账户名称"
							placeholder-class="placeholder" />
					</view>

					<view class="formRow">
						<text class="k">账户类型</text>
						<picker class="picker" mode="selector" :range="typeLabels" :value="typeIndex"
							@change="onTypeChange">
							<view class="pickerValue">
								<view class="dot" :style="{ backgroundColor: getAccountType(form.type).color }"></view>
								<text>{{ typeLabels[typeIndex] }}</text>
								<uni-icons type="right" size="14" color="#c0c0c0"></uni-icons>
							</view>
						</picker>
					</view>

					<view class="formRow last">
						<text class="k">初始余额</text>
						<input class="v" type="digit" v-model="form.balanceText" placeholder="0.00"
							placeholder-class="placeholder" @blur="onBalanceBlur" />
					</view>

					<view class="editTip">改名后，这个账户下的历史账单会自动更新成新名字。</view>

					<view class="cardActions">
						<view class="btn ghost" @click="cancelEdit">取消</view>
						<view class="btn primary" :class="{ disabled: saving }" @click="saveEdit">
							{{ saving ? '保存中...' : '保存' }}
						</view>
					</view>
				</template>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed, reactive, ref } from 'vue'
	import { onPullDownRefresh } from '@dcloudio/uni-app'
	import { formatMoney, limitAmountInput, parseAmount } from '@/utils/format'
	import { calAccountBalance, calTotals } from '@/utils/record'
	import { ACCOUNT_TYPES, getAccountBadge, getAccountType, type AccountItem } from '@/utils/account'
	import { useUserStore } from '@/stores/users'
	import { useRecordStore } from '@/stores/records'
	import { toastError } from '@/utils/cloud'

	const userStore = useUserStore()
	const recordStore = useRecordStore()

	const accounts = computed<AccountItem[]>(() => userStore.info.accounts)
	const totalAssets = computed(() => recordStore.totalAssets)

	const activeId = ref('')
	// 当前打开的账户对象（账户被删/改名后会跟着变）
	const activeAccount = computed<AccountItem | null>(
		() => accounts.value.find(item => item.id === activeId.value) || null
	)

	// 是否处于编辑模式
	const editing = ref(false)
	const saving = ref(false)

	/** 编辑表单 */
	const form = reactive({
		name: '',
		type: 'cash',
		balanceText: '',
	})

	const typeLabels = ACCOUNT_TYPES.map(item => item.label)
	const typeIndex = computed(() => {
		const index = ACCOUNT_TYPES.findIndex(item => item.value === form.type)
		return index === -1 ? 0 : index
	})

	// 当前账户的统计
	const activeStats = computed(() => {
		const account = activeAccount.value
		if (!account) return { balance: 0, income: 0, expense: 0, count: 0 }

		const list = recordStore.list.filter(item => item.account === account.name)
		const totals = calTotals(list)
		return {
			balance: calAccountBalance(account, recordStore.list),
			income: totals.income,
			expense: totals.expense,
			count: list.length,
		}
	})

	// 点账户，打开卡片
	const openDetail = (account : AccountItem) => {
		editing.value = false
		activeId.value = account.id
	}

	// 点击空白处卡片消失，保存中不允许关闭
	const closeDetail = () => {
		if (saving.value) return
		editing.value = false
		activeId.value = ''
	}

	const toAddAccount = () => {
		uni.navigateTo({ url: '/pages/addAccount/addAccount' })
	}

	// 编辑模式
	const startEdit = () => {
		const account = activeAccount.value
		if (!account) return
		form.name = account.name
		form.type = account.type
		form.balanceText = account.balance ? String(account.balance) : ''
		editing.value = true
	}

	const cancelEdit = () => {
		editing.value = false
	}

	const onTypeChange = (event : any) => {
		form.type = ACCOUNT_TYPES[Number(event.detail.value)].value
	}

	const onBalanceBlur = () => {
		form.balanceText = limitAmountInput(form.balanceText)
	}

	// 保存修改
	const saveEdit = async () => {
		const account = activeAccount.value
		if (!account || saving.value) return

		const name = form.name.trim()
		if (!name) {
			uni.showToast({ title: '请填写账户名称', icon: 'none' })
			return
		}
		if (accounts.value.some(item => item.id !== account.id && item.name === name)) {
			uni.showToast({ title: '账户名称已存在', icon: 'none' })
			return
		}

		saving.value = true
		const renamed = name !== account.name
		try {
			await userStore.updateAccount(account.id, {
				name,
				type: form.type,
				balance: parseAmount(form.balanceText),
			})
			// 改名后云端已经把账单里的账户名同步了，本地列表重新拉一次才一致
			if (renamed) await recordStore.fetchRecords()

			uni.showToast({ title: '修改成功', icon: 'success' })
			editing.value = false
		} catch (err) {
			toastError(err, '修改失败')
		} finally {
			saving.value = false
		}
	}

	// 删除账户：二次确认，历史账单保留
	const removeActive = () => {
		const account = activeAccount.value
		if (!account) return

		uni.showModal({
			title: '删除账户',
			content: `确定删除「${account.name}」吗？该账户下的历史账单不会被删除。`,
			confirmText: '删除',
			confirmColor: '#F95B51',
			success: async res => {
				if (!res.confirm) return
				uni.showLoading({ title: '删除中...', mask: true })
				try {
					await userStore.removeAccount(account.id)
					uni.hideLoading()
					// 账户没了，activeAccount 会变成 null，卡片自动消失
					activeId.value = ''
					uni.showToast({ title: '已删除', icon: 'success' })
				} catch (err) {
					uni.hideLoading()
					toastError(err, '删除失败')
				}
			},
		})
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
	.accountsPage {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #388b85;

		.header {
			padding: 40rpx 40rpx 50rpx;
			color: #fff;

			.title {
				font-size: 40rpx;
				font-weight: 600;
			}

			.summary {
				margin-top: 16rpx;
				font-size: 24rpx;
				color: #d0e6e4;

				.dot {
					margin: 0 10rpx;
				}
			}
		}

		.sheet {
			flex: 1;
			padding: 30rpx 40rpx 50rpx;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0 0;

			.accountItem {
				display: flex;
				align-items: center;
				padding: 26rpx 16rpx;
				margin: 0 -16rpx;
				border-bottom: 1rpx solid #f5f5f5;
				border-radius: 16rpx;

				&:last-of-type {
					border-bottom: none;
				}

				.badge {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 84rpx;
					height: 84rpx;
					border-radius: 50%;
					color: #fff;
					font-size: 32rpx;
					flex-shrink: 0;
				}

				.info {
					flex: 1;
					margin-left: 22rpx;

					.name {
						font-size: 30rpx;
						color: #222;
					}

					.type {
						margin-top: 8rpx;
						font-size: 22rpx;
						color: #aaa;
					}
				}

				.balance {
					text-align: right;
					margin-right: 14rpx;

					.amount {
						font-size: 32rpx;
						font-weight: 600;
						color: #333;
					}

					.label {
						margin-top: 6rpx;
						font-size: 21rpx;
						color: #bbb;
					}
				}
			}

			.itemHover {
				background-color: #f7f9f9;
			}

			.addBtn {
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 40rpx;
				height: 92rpx;
				border-radius: 46rpx;
				background-color: #438883;
				color: #fff;
				font-size: 30rpx;

				text {
					margin-left: 10rpx;
				}

				&:active {
					opacity: 0.85;
				}
			}
		}

		// 遮罩 + 卡片
		.mask {
			position: fixed;
			left: 0;
			top: 0;
			right: 0;
			bottom: 0;
			z-index: 999;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0 60rpx;
			background-color: rgba(0, 0, 0, 0.45);
			animation: fadeIn 0.15s ease-out;

			.card {
				width: 100%;
				padding: 40rpx 36rpx 28rpx;
				box-sizing: border-box;
				background-color: #fff;
				border-radius: 32rpx;
				animation: cardIn 0.2s ease-out;

				.cardTop {
					display: flex;
					flex-direction: column;
					align-items: center;

					.badge.big {
						display: flex;
						align-items: center;
						justify-content: center;
						width: 104rpx;
						height: 104rpx;
						border-radius: 50%;
						color: #fff;
						font-size: 42rpx;
					}

					.cardName {
						margin-top: 18rpx;
						font-size: 34rpx;
						font-weight: 600;
						color: #222;
					}

					.cardType {
						margin-top: 6rpx;
						font-size: 23rpx;
						color: #999;
					}
				}

				.cardBalance {
					margin-top: 30rpx;
					text-align: center;

					.label {
						font-size: 23rpx;
						color: #999;
					}

					.value {
						margin-top: 8rpx;
						font-size: 56rpx;
						font-weight: 600;
						color: #222;
					}
				}

				.cardStats {
					display: flex;
					margin-top: 30rpx;
					padding: 24rpx 0;
					border-top: 1rpx solid #f2f2f2;
					border-bottom: 1rpx solid #f2f2f2;

					.stat {
						flex: 1;
						text-align: center;

						.v {
							font-size: 28rpx;
							font-weight: 600;
							color: #333;

							&.income {
								color: #25a969;
							}

							&.expense {
								color: #f95b51;
							}
						}

						.k {
							margin-top: 8rpx;
							font-size: 21rpx;
							color: #999;
						}
					}
				}

				.cardRow {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 26rpx 0 6rpx;

					.k {
						font-size: 26rpx;
						color: #888;
					}

					.v {
						font-size: 28rpx;
						color: #333;
					}
				}

				.cardActions {
					display: flex;
					gap: 22rpx;
					margin-top: 26rpx;

					.btn {
						flex: 1;
						display: flex;
						align-items: center;
						justify-content: center;
						height: 84rpx;
						border-radius: 42rpx;
						font-size: 29rpx;

						&.ghost {
							color: #2f7e79;
							border: 1rpx solid #2f7e79;
							background-color: #fff;
						}

						&.primary {
							color: #fff;
							background-color: #438883;
						}

						&.danger {
							color: #fff;
							background-color: #f95b51;
						}

						&.disabled {
							opacity: 0.6;
						}

						&:active {
							opacity: 0.85;
						}
					}
				}

				.closeTip {
					margin-top: 20rpx;
					text-align: center;
					font-size: 21rpx;
					color: #bbb;
				}

				// 编辑模式
				.editTitle {
					text-align: center;
					font-size: 32rpx;
					font-weight: 600;
					color: #222;
					margin-bottom: 10rpx;
				}

				.formRow {
					display: flex;
					justify-content: space-between;
					align-items: center;
					height: 96rpx;
					border-bottom: 1rpx solid #f2f2f2;

					&.last {
						border-bottom: none;
					}

					.k {
						font-size: 27rpx;
						color: #666;
						flex-shrink: 0;
					}

					.v {
						flex: 1;
						margin-left: 24rpx;
						text-align: right;
						font-size: 28rpx;
						color: #333;
						height: 40rpx;
						line-height: 40rpx;
					}

					.picker {
						flex: 1;
						margin-left: 24rpx;

						.pickerValue {
							display: flex;
							align-items: center;
							justify-content: flex-end;
							font-size: 28rpx;
							color: #333;

							.dot {
								width: 14rpx;
								height: 14rpx;
								border-radius: 50%;
								margin-right: 10rpx;
							}

							text {
								margin-right: 8rpx;
							}
						}
					}
				}

				.editTip {
					margin-top: 18rpx;
					font-size: 21rpx;
					line-height: 1.6;
					color: #aaa;
				}
			}
		}
	}

	.placeholder {
		color: #c4c4c4;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@keyframes cardIn {
		from {
			opacity: 0;
			transform: scale(0.92);
		}

		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>