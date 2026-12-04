<template>
	<view class="recordFormLayout">
		<view class="amountCard">
			<view class="amount">
				<text class="unit">¥</text>
				<input class="amountInput" type="digit" v-model="amountText" placeholder="0.00"
					placeholder-class="amountPlaceholder" :maxlength="12" @blur="onAmountBlur" />
			</view>
			<view class="typeChoose">
				<view class="typeItem" :class="{ active: form.type === 'expense' }" @click="switchType('expense')">支出
				</view>
				<view class="typeItem" :class="{ active: form.type === 'income' }" @click="switchType('income')">收入
				</view>
			</view>
		</view>

		<!-- 分类选择：常用分类直接展示，其余放到更多里 -->
		<view class="iconList">
			<view class="icon" v-for="item in quickCategories" :key="item.value" @click="selectCategory(item.value)">
				<view class="showIcon" :class="{ active: form.category === item.value }">
					<image :src="item.iconSrc" mode="aspectFit"></image>
				</view>
				<view class="label">{{ item.label }}</view>
			</view>

			<!-- 更多：如果选中的是更多里的分类，就把那个分类的图标显示在这里 -->
			<view class="icon" @click="openMore">
				<view class="showIcon" :class="{ active: isSelectedOutsideQuick }">
					<image v-if="isSelectedOutsideQuick" :src="currentCategory.iconSrc" mode="aspectFit"></image>
					<image v-else src="/static/iconfont/more.png" mode="aspectFit"></image>
				</view>
				<view class="label">{{ isSelectedOutsideQuick ? currentCategory.label : '更多' }}</view>
			</view>
		</view>

		<!-- 账单明细 -->
		<view class="recordDetail">
			<view class="detailItems">
				<text class="label">{{ form.type === 'income' ? '来源' : '去向' }}</text>
				<input class="value" type="text" v-model="form.fromto"
					:placeholder="form.type === 'income' ? '这笔钱从哪里来' : '这笔钱花到哪了'" placeholder-class="inputPlaceholder"
					maxlength="20" />
			</view>

			<view class="detailItems">
				<text class="label">日期</text>
				<picker class="value picker" mode="date" :value="form.date" :end="today" @change="onDateChange">
					<text class="pickerText">{{ form.date }}</text>
					<uni-icons type="right" size="14" color="#c0c0c0"></uni-icons>
				</picker>
			</view>

			<view class="detailItems">
				<text class="label">账户</text>
				<picker class="value picker" mode="selector" :range="accountOptions" :value="accountIndex"
					@change="onAccountChange">
					<text class="pickerText"
						:class="{ placeholder: !form.account }">{{ form.account || '不选择账户' }}</text>
					<uni-icons type="right" size="14" color="#c0c0c0"></uni-icons>
				</picker>
			</view>

			<view class="detailItems last">
				<text class="label">备注</text>
				<input class="value" type="text" v-model="form.remark" placeholder="点击填写备注"
					placeholder-class="inputPlaceholder" maxlength="30" />
			</view>
		</view>

		<!-- ④ 保存 -->
		<view class="saveBtn" :class="{ disabled: saving }" @click="saveRecord">
			{{ saving ? '保存中...' : isEdit ? '保存修改' : '保存' }}
		</view>

		<view class="safeBottom"></view>
	</view>

	<!-- 更多分类弹层 -->
	<view class="popupMask" v-if="showMore" @click="closeMore">
		<view class="popup" @click.stop>
			<view class="popupHeader">
				<text class="popupTitle">选择{{ form.type === 'income' ? '收入' : '支出' }}分类</text>
				<uni-icons type="closeempty" size="22" color="#999" @click="closeMore"></uni-icons>
			</view>
			<scroll-view scroll-y class="popupBody">
				<view class="popupGrid">
					<view class="icon" v-for="item in allCategories" :key="item.value"
						@click="selectCategory(item.value)">
						<view class="showIcon" :class="{ active: form.category === item.value }">
							<image :src="item.iconSrc" mode="aspectFit"></image>
						</view>
						<view class="label">{{ item.label }}</view>
					</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { ref, reactive, computed, watch, onMounted } from 'vue'
	import { limitAmountInput, parseAmount, todayString, toAmountString } from '@/utils/format'
	import { getCategoryList, resolveCategory, type RecordType } from '@/utils/category'
	import { useRecordStore } from '@/stores/records'
	import { useUserStore } from '@/stores/users'
	import { callCloud, toastError } from '@/utils/cloud'
	import type { RecordItem } from '@/utils/record'

	/**
	 * 记账表单 → 新增/编辑
	 * 新增 <record-form/>
	 * 编辑 <record-form :record-id="id"/> 
	*/

	const props = withDefaults(
		defineProps<{
			// 默认无，传了recordId就是编辑模式
			recordId ?: string
		}>(),
		{
			recordId: ''
		}
	)

	const emit = defineEmits<{
		(e : 'saved', record : RecordItem) : void
	}>()

	const recordStore = useRecordStore()
	const userStore = useUserStore()

	// 编辑模式
	const isEdit = computed(() => !!props.recordId)

	const form = reactive({
		type: 'expense' as RecordType,
		category: '',
		fromto: '',
		date: todayString(),
		account: '',
		remark: ''
	})

	const amountText = ref('')
	const saving = ref(false)
	const loading = ref(false)
	const showMore = ref(false)
	// 日期选择器 最大只能选今天，不能选未来
	const today = todayString()

	// 常用分类 全部分类
	const quickCategories = computed(() => getCategoryList(form.type).slice(0, 7))
	const allCategories = computed(() => getCategoryList(form.type))

	// 当前选中的分类对象
	const currentCategory = computed(() => resolveCategory(form.category, form.type))

	// 选中的分类是否不在常用分类里
	const isSelectedOutsideQuick = computed(() => !!form.category && !quickCategories.value.some(item => item.value === form.category))

	// 账户选择器
	const accountOptions = computed(() => ['不选择账户', ...userStore.accountNames])
	const accountIndex = computed(() => {
		const index = accountOptions.value.indexOf(form.account)
		return index > 0 ? index : 0
	})

	// 失焦时统一清洗数据，输入过程中不强行改写
	const onAmountBlur = () => {
		amountText.value = limitAmountInput(amountText.value)
	}

	// 切换收入/支出 如果原来选择的category切换后没有，就清空
	const switchType = (type : RecordType) => {
		if (form.type === type) return
		form.type = type
		const exists = getCategoryList(type).some(item => item.value === form.category)
		if (!exists) form.category = ''
	}

	const selectCategory = (value : string) => {
		form.category = value
		closeMore()
	}

	const openMore = () => showMore.value = true
	const closeMore = () => showMore.value = false

	// 把选中的日期存进表单
	const onDateChange = (event: any) => {
		form.date = event.detail.value
	}
	
	const onAccountChange = (event: any) => {
		const index = Number(event.detail.value)
		form.account = index >  0 ? accountOptions.value[index] : ''
	}

	// 账户数据是异步加载的，等它到了再设置默认账户（编辑模式不回填默认值，避免改掉用户原来的选择）
	watch(
		() => userStore.accountNames,
		names => {
			if (!isEdit.value && !form.account && names.length > 0) form.account = names[0]
		},
		{ immediate: true }
	)


	// 编辑模式
	const loadRecord = async () => {
		loading.value = true
		try {
			let record : RecordItem | null = null
			try {
				record = await callCloud<RecordItem | null>('getRecordDetail', { recordId: props.recordId })
			} catch (err) {
				console.warn('云端读取账单失败，尝试用本地缓存', err)
			}
			if (!record) {
				record = recordStore.list.find(item => item._id === props.recordId) || null
			}
			if (!record) {
				uni.showToast({ title: '账单不存在或已被删除', icon: 'none' })
				return
			}

			form.type = record.type === 'income' ? 'income' : 'expense'
			// 老数据可能存的是中文分类名，或者只有 iconType，这里统一转成 value 再回填
			form.category = resolveCategory(record.category || record.iconType, record.type).value
			form.fromto = record.fromto || ''
			form.date = record.date || todayString()
			form.account = record.account || ''
			form.remark = record.remark || ''
			amountText.value = toAmountString(record.amount)
		} catch (err) {
			toastError(err, '账单加载失败')
		} finally {
			loading.value = false
		}
	}

	onMounted(() => {
		if (isEdit.value) loadRecord()
	})

	// 保存 新增 addreord 编辑 editReocrd
	const saveRecord = async () => {
		// 防止重复保存
		if (saving.value) return

		const amount = parseAmount(amountText.value)
		if (!(amount > 0)) {
			uni.showToast({
				title: '请输入人大于 0 的金额',
				icon: 'none'
			})
			return
		}
		if (!form.category) {
			uni.showToast({
				title: '请选择分类',
				icon: 'none'
			})
			return
		}
		if (!form.date) {
			uni.showToast({
				title: '请选择日期',
				icon: 'none'
			})
			return
		}

		saving.value = true
		try {
			const payload = {
				type: form.type,
				amount,
				category: form.category,
				fromto: form.fromto.trim(),
				date: form.date,
				account: form.account,
				remark: form.remark.trim()
			}

			let record : RecordItem
			// 编辑模式
			if (isEdit.value) {
				record = (await recordStore.updateRecord(props.recordId, payload)) as RecordItem
			} else {
				// 新增模式
				record = await recordStore.addRecord(payload)
			}

			uni.showToast({
				title: isEdit ? '修改成功' : '记账成功',
				icon: 'success'
			})
			emit('saved', record)

		} catch (err) {
			toastError(err, '保存失败')
		} finally {
			saving.value = false
		}
	}
</script>

<style lang="scss" scoped>
	.recordFormLayout {
		position: relative;
		width: 100%;
		padding: 30rpx 40rpx 0;

		.amountCard {
			width: 100%;
			border: 1rpx solid #e9e9e9;
			border-radius: 32rpx;
			box-shadow: 0 8rpx 30rpx rgba(69, 80, 69, 0.12);
			display: flex;
			flex-direction: column;

			.amount {
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 40rpx;

				.unit {
					font-size: 44rpx;
					font-weight: bold;
					color: #333;
					margin-right: 10rpx;
				}

				.amountInput {
					min-width: 240rpx;
					max-width: 460rpx;
					height: 90rpx;
					line-height: 90rpx;
					font-size: 70rpx;
					font-weight: bold;
					text-align: center;
					background: transparent;
				}
			}

			.typeChoose {
				width: 100%;
				display: flex;
				justify-content: center;
				align-items: center;
				margin: 40rpx 0;
				padding: 0 30rpx;
				gap: 30rpx;

				.typeItem {
					display: flex;
					justify-content: center;
					align-items: center;
					font-size: 36rpx;
					border-radius: 50rpx;
					border: 1rpx solid #d0d0d0;
					width: 300rpx;
					height: 100rpx;
					color: #666;
					transition: all 0.2s ease;

					&.active {
						background-color: #438883;
						color: #fff;
						border-color: #438883;
					}

					&:active {
						opacity: 0.8;
					}
				}
			}
		}

		.iconList {
			margin-top: 40rpx;
			display: grid;
			grid-template-columns: 1fr 1fr 1fr 1fr;
			gap: 34rpx 20rpx;

			.icon {
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;

				.showIcon {
					background-color: #f5f9fa;
					border-radius: 100%;
					width: 100rpx;
					height: 100rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					transition: all 0.25s ease;

					image {
						width: 58rpx;
						height: 58rpx;
						transition: all 0.25s ease;
					}

					&.active {
						border: 5rpx solid #438883;
						background-color: #438883;
						transform: scale(1.05);

						image {
							// 图标统一变白，避免彩色图标压在深色底上看不清
							filter: brightness(0) invert(1);
						}
					}
				}

				.label {
					margin-top: 16rpx;
					font-size: 24rpx;
					color: #8f908f;
				}
			}
		}

		.recordDetail {
			width: 100%;
			display: flex;
			flex-direction: column;
			margin-top: 40rpx;
			border: 1rpx solid #ececec;
			border-radius: 30rpx;
			box-shadow: 0 8rpx 30rpx rgba(69, 80, 69, 0.1);

			.detailItems {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin: 0 30rpx;
				padding: 30rpx 0;
				border-bottom: 1rpx solid #f2f2f2;

				&.last {
					border-bottom: none;
				}

				.label {
					font-size: 29rpx;
					color: #666;
					flex-shrink: 0;
				}

				.value {
					flex: 1;
					margin-left: 30rpx;
					font-size: 29rpx;
					text-align: right;
					height: 40rpx;
					line-height: 40rpx;
				}

				// picker 自带的是块级元素，这里让它和输入框对齐
				.picker {
					display: flex;
					align-items: center;
					justify-content: flex-end;

					.pickerText {
						font-size: 29rpx;
						margin-right: 10rpx;

						&.placeholder {
							color: #b0b0b0;
						}
					}
				}
			}
		}

		.saveBtn {
			margin-top: 50rpx;
			display: flex;
			justify-content: center;
			align-items: center;
			width: 100%;
			height: 96rpx;
			background-color: #438883;
			color: #fff;
			font-size: 34rpx;
			font-weight: bold;
			border-radius: 50rpx;
			box-shadow: 0 8rpx 20rpx rgba(67, 136, 131, 0.3);

			&:active {
				opacity: 0.85;
			}

			&.disabled {
				opacity: 0.6;
			}
		}

		.safeBottom {
			height: calc(60rpx + env(safe-area-inset-bottom));
		}
	}

	// 输入框 placeholder 样式（小程序里必须用 placeholder-class 单独指定）
	.amountPlaceholder {
		color: #d8d8d8;
	}

	.inputPlaceholder {
		color: #c4c4c4;
	}

	// 「更多」分类弹层
	.popupMask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 99;
		background-color: rgba(0, 0, 0, 0.45);
		display: flex;
		align-items: flex-end;

		.popup {
			width: 100%;
			max-height: 70vh;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0 0;
			padding: 30rpx 30rpx calc(30rpx + env(safe-area-inset-bottom));
			box-sizing: border-box;
			display: flex;
			flex-direction: column;

			.popupHeader {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 10rpx 10rpx 30rpx;

				.popupTitle {
					font-size: 32rpx;
					font-weight: 600;
					color: #222;
				}
			}

			.popupBody {
				// scroll-view 在微信小程序里必须给确定高度才能滚动，用 max-height 不行
				height: 55vh;
			}

			.popupGrid {
				display: grid;
				grid-template-columns: 1fr 1fr 1fr 1fr;
				gap: 34rpx 10rpx;
				padding-bottom: 20rpx;

				.icon {
					display: flex;
					flex-direction: column;
					align-items: center;

					.showIcon {
						width: 96rpx;
						height: 96rpx;
						border-radius: 50%;
						background-color: #f5f9fa;
						display: flex;
						align-items: center;
						justify-content: center;

						image {
							width: 54rpx;
							height: 54rpx;
						}

						&.active {
							background-color: #438883;
							border: 5rpx solid #438883;

							image {
								filter: brightness(0) invert(1);
							}
						}
					}

					.label {
						margin-top: 12rpx;
						font-size: 24rpx;
						color: #8f908f;
					}
				}
			}
		}
	}
</style>