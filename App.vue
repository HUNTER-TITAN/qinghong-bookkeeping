<script setup lang="ts">
	import { onLaunch,onError } from '@dcloudio/uni-app'
	import { useUserStore } from '@/stores/users'
	import { useRecordStore } from '@/stores/records'

	/*
		应用入口
		
		1.获取/创建用户信息 （包括账单列表）
		2.获取全部账单
		先用户后账单
	*/

	onLaunch(async () => {
		const userStore = useUserStore()
		const recordStore = useRecordStore()

		try {
			await userStore.fetchUserInfo()   // 先用户首次进入会创建用户
			await recordStore.fetchRecords()  // 后账单
		} catch (err) {
			console.error('初始化数据失败', err)
			uni.showToast({
				title: '数据加载失败，请检查云函数是否已上传部署',
				icon: 'none',
				duration: 2500
			})
		}
	})
	
	onError(err => {
		console.error('全局错误', err)
	})
</script>

<style>
	/*每个页面公共css */
	@import 'common/common-style.css';
</style>