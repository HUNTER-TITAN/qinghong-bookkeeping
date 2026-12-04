<template>
	<!-- 顶部绿色区域：图标 + 类型标签 + 金额 -->
	<view class="detailPage" v-if="recordInfo">
		<view class="header">
			<view class="icon">
				<image :src="category.iconSrc" mode="aspectFit"></image>
			</view>

			<view class="tag" :class="recordInfo.type">
				{{ recordInfo.type === 'income' ? '收入' : '支出' }}
			</view>

			<view class="amount" :class="recordInfo.type">
				¥ {{ formatMoney(recordInfo.amount) }}
			</view>

			<view class="categoryName">{{ category.label }}</view>
		</view>

		<!-- 白色面板：明细 + 操作按钮 -->
		<view class="sheet">
			<view class="title">账单详情</view>

			<view class="rows">
				<view class="row" v-for="row in rows" :key="row.label">
					<text class="label">{{ row.label }}</text>
					<text class="value">{{ row.value }}</text>
				</view>
			</view>

			<view class="btnGroup">
				<view class="btn edit" @click="editRecord">编辑</view>
				<view class="btn delete" @click="handleDelete">删除</view>
			</view>
		</view>
	</view>

	<view class="loadingPage" v-else-if="!loaded">
		<text>加载中...</text>
	</view>

	<view class="loadingPage" v-else>
		<text>账单不存在或已被删除</text>
	</view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { formatDateTime, formatMoney } from '@/utils/format'
import { resolveCategory } from '@/utils/category'
import { callCloud } from '@/utils/cloud'
import { useRecordStore } from '@/stores/records'
import type { RecordItem } from '@/utils/record'

const recordStore = useRecordStore()

const recordId = ref('')
const recordInfo = ref<RecordItem | null>(null)

// 是否已经尝试加载过（用来区分「加载中」和「确实没有这条账单」）
const loaded = ref(false)
// 第一次 onShow 是页面初始化，不需要重复请求
let firstShow = true

const category = computed(() =>
	resolveCategory(recordInfo.value?.category || recordInfo.value?.iconType, recordInfo.value?.type || 'expense')
)

// 明细行，模板里直接 v-for 渲染
const rows = computed(() => {
	const record = recordInfo.value
	if (!record) return []
	return [
		{ label: '类型', value: record.type === 'income' ? '收入' : '支出' },
		{ label: record.type === 'income' ? '来源' : '去向', value: record.fromto || '-' },
		{ label: '分类', value: category.value.label },
		{ label: '日期', value: record.date },
		{ label: '账户', value: record.account || '未选择' },
		{ label: '备注', value: record.remark || '无' },
		{ label: '记录时间', value: formatDateTime(record.createTime) },
	]
})

// 读取账单详情
const loadRecord = async (id: string) => {
	if (!id) {
		// 没有 id 就没法查，直接标记加载完成，页面会显示「账单不存在」
		loaded.value = true
		return
	}
	try {
		const data = await callCloud<RecordItem | null>('getRecordDetail', { recordId: id })
		recordInfo.value = data || recordStore.list.find(item => item._id === id) || null
	} catch (err) {
		console.error('查询账单失败', err)
		recordInfo.value = recordStore.list.find(item => item._id === id) || null
		if (!recordInfo.value) {
			uni.showToast({ title: '账单不存在或已被删除', icon: 'none' })
		}
	} finally {
		loaded.value = true
	}
}

onLoad((options?: Record<string, string>) => {
	recordId.value = options?.id || ''
	loadRecord(recordId.value)
})

// 从编辑页返回时会触发 onShow，这里重新拉一次，保证看到的是最新数据
onShow(() => {
	if (firstShow) {
		firstShow = false
		return
	}
	loadRecord(recordId.value)
})

const editRecord = () => {
	if (!recordInfo.value) return
	uni.navigateTo({ url: `/pages/editRecord/editRecord?id=${recordInfo.value._id}` })
}

// 删除：先弹窗确认，删除成功后返回上一页
const handleDelete = () => {
	uni.showModal({
		title: '确认删除',
		content: '删除该条账单记录后无法恢复，确认删除吗？',
		confirmText: '删除',
		confirmColor: '#F95B51',
		cancelText: '取消',
		success: async res => {
			if (!res.confirm || !recordInfo.value) return
			uni.showLoading({ title: '删除中...', mask: true })
			try {
				await recordStore.deleteRecord(recordInfo.value._id)
				uni.hideLoading()
				uni.showToast({ title: '删除成功', icon: 'success' })
				setTimeout(() => {
					uni.navigateBack({
						delta: 1,
						fail: () => uni.switchTab({ url: '/pages/index/index' }),
					})
				}, 600)
			} catch (err) {
				uni.hideLoading()
				console.error('删除失败', err)
				uni.showToast({ title: (err as Error).message || '删除失败', icon: 'none' })
			}
		},
	})
}
</script>

<style lang="scss" scoped>
.detailPage {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background-color: #388b85;

	.header {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 60rpx 40rpx 50rpx;

		.icon {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 140rpx;
			height: 140rpx;
			border-radius: 50%;
			background-color: rgba(255, 255, 255, 0.92);

			image {
				width: 80rpx;
				height: 80rpx;
			}
		}

		.tag {
			margin-top: 22rpx;
			padding: 6rpx 26rpx;
			border-radius: 30rpx;
			font-size: 24rpx;

			&.income {
				color: #1f7f4f;
				background-color: #e6f7ee;
			}

			&.expense {
				color: #f95b51;
				background-color: #fee;
			}
		}

		.amount {
			margin-top: 22rpx;
			font-size: 62rpx;
			font-weight: 600;
			color: #fff;

			&.income {
				color: #b7f0d4;
			}
		}

		.categoryName {
			margin-top: 12rpx;
			font-size: 26rpx;
			color: #cfe5e3;
		}
	}

	.sheet {
		flex: 1;
		padding: 36rpx 40rpx 60rpx;
		background-color: #fff;
		border-radius: 40rpx 40rpx 0 0;

		.title {
			font-size: 32rpx;
			font-weight: 600;
			color: #222;
		}

		.rows {
			margin-top: 20rpx;
			padding: 10rpx 0;
			border-top: 1rpx solid #f2f2f2;
			border-bottom: 1rpx solid #f2f2f2;

			.row {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 22rpx 0;

				.label {
					font-size: 28rpx;
					color: #888;
				}

				.value {
					font-size: 28rpx;
					color: #333;
					max-width: 460rpx;
					text-align: right;
					word-break: break-all;
				}
			}
		}

		.btnGroup {
			display: flex;
			gap: 24rpx;
			margin-top: 50rpx;

			.btn {
				flex: 1;
				display: flex;
				align-items: center;
				justify-content: center;
				height: 88rpx;
				border-radius: 44rpx;
				font-size: 30rpx;

				&.edit {
					color: #2f7e79;
					border: 1rpx solid #2f7e79;
				}

				&.delete {
					color: #fff;
					background-color: #f95b51;
				}

				&:active {
					opacity: 0.85;
				}
			}
		}
	}
}

.loadingPage {
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 100vh;
	background-color: #388b85;
	color: #fff;
	font-size: 28rpx;
}
</style>
