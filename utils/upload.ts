/* 
 * 上传主页背景、头像
 * 1.数据库里存 fileID
 * 2.每次展示前，用getTempFileURL 把 fileID 换成临时链接
 */

// 生成一段随机串，避免同一毫秒上传两张图时路劲冲突 slice(2,8)→去掉开头的0.
const randomStr = (): string => Math.random().toString(36).slice(2,8)

// 返回临时路径
const chooseImg = () :Promise<string> => {
	return new Promise((resolve,reject) => {
		uni.chooseImage({
			count: 1,
			sizeType: ['compressed'],
			sourceType: ['album','camera'],
			success: res => {
				const path = res.tempFilePaths && res.tempFilePaths[0]
				if (path) resolve(path)
				else reject(new Error('没有选择图片'))
			},
			fail: reject
		})
	})
}

/**
 * 选择一张图片并上传到云存储
 * @param dir 云存储目录，比如 avatar，background
 * @returns fileID（cloud://---)
 */
export const uploadImage = async (dir: string): Promise<string> => {
	// tempPath 为用户在相册里选择的图 tempPath[0] 是临时路径
	const tempPath = await chooseImg()
	
	uni.showLoading({
		title: '上传中...',
		// 避免重复上传
		mask: true
	})
	try {
		const res = await uniCloud.uploadFile({
			filePath: tempPath,
			cloudPath: `${dir}/${Date.now()}-${randomStr()}.jpg`
		})
		return res.fileID
	} finally {
		uni.hideLoading()
	}
}

// 判断是否为云存储的fileID
export const isCloudFile = (url?: string): boolean => !!url && url.indexOf('cloud://') === 0


// 批量把 fileID 换成可直接现实的临时链接
export const resolveImageUrls = async (urls: Array<string | undefined>): Promise<string[]> => {
	const fileList = urls.filter(url => isCloudFile(url)) as string[]
	// 没有fileID就不请求云函数
	if (fileList.length === 0) return urls.map(url => url || '')
	
	const map = new Map<string, string>()
	try {
		const res = await uniCloud.getTempFileURL({ fileList })
		 ;(res.fileList || []).forEach(item => {
			if (item.fileID && item.tempFileURL) 
				map.set(item.fileID, item.tempFileURL)
		 })
	} catch (err) {
		console.warn('获取图片临时链接失败', err)
	}
	return urls.map(url => (url && map.get(url)) || url || '')
}