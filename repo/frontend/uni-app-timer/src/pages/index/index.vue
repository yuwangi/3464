<template>
	<view class="container" :style="{ paddingTop: statusBarHeight + 'px' }">
		<view class="header">
			<view class="user-box">
				<view class="user-info">
					<view class="avatar">👤</view>
					<text class="user-name">{{ currentUser }}</text>
				</view>
				<view class="logout-link" @tap="handleLogout">退出</view>
			</view>
			<view class="title">工时打卡</view>
			<view class="subtitle">记录每一刻的辛勤付出</view>
		</view>

		<view class="card">
			<view class="form-item">
				<text class="label">选择项目</text>
				<picker @change="onProjectChange" :value="projectIndex" :range="projects">
					<view class="picker-inner">
						<text :class="['value', !project ? 'placeholder' : '']">
							{{ project || '请选择当前项目' }}
						</text>
						<text class="arrow">></text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="label">工时数量 (小时)</text>
				<view class="hours-stepper">
					<button class="step-btn" @tap="hours = Math.max(0.5, hours - 0.5)">-</button>
					<text class="hours-val">{{ hours }}</text>
					<button class="step-btn" @tap="hours = Math.min(24, hours + 0.5)">+</button>
				</view>
			</view>

			<view class="form-item">
				<text class="label">工作内容</text>
				<textarea 
					v-model="content" 
					class="content-input" 
					placeholder="写下你今天完成了什么..." 
					placeholder-class="placeholder"
				/>
			</view>

			<button class="submit-btn" @tap="submitRecord" :loading="loading">
				提交记录
			</button>
		</view>

		<view class="footer-tip">
			所有记录将同步至管理端
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import request from '../../utils/request'

const projects = ['龙猫OA系统', '电商平台小程序', '内部管理端UI', '其他']
const projectIndex = ref(-1)
const project = ref('')
const hours = ref(1.0)
const content = ref('')
const loading = ref(false)
const currentUser = ref('')
const statusBarHeight = ref(44)

onShow(() => {
	// 获取胶囊按钮位置，这是最准确的自定义导航栏安全距离参考
	const menuButton = uni.getMenuButtonBoundingClientRect()
	const sysInfo = uni.getSystemInfoSync()
	
	// 安全距离 = 胶囊按钮底部 + 额外间距
	statusBarHeight.value = (menuButton.bottom || sysInfo.statusBarHeight + 44) + 10
	
	const name = uni.getStorageSync('userName')
	const token = uni.getStorageSync('token')
	if (!name || !token) {
		uni.reLaunch({ url: '/pages/login/login' })
	} else {
		currentUser.value = name
	}
})

const onProjectChange = (e) => {
	projectIndex.value = e.detail.value
	project.value = projects[projectIndex.value]
}

const handleLogout = () => {
	uni.showModal({
		title: '提示',
		content: '确定要退出登录吗？',
		success: (res) => {
			if (res.confirm) {
				uni.removeStorageSync('userName')
				uni.removeStorageSync('token')
				uni.removeStorageSync('userId')
				uni.reLaunch({ url: '/pages/login/login' })
			}
		}
	})
}

const submitRecord = async () => {
	if (!project.value) {
		uni.showToast({ title: '请选择项目', icon: 'none' })
		return
	}
	if (content.value.length < 5) {
		uni.showToast({ title: '工作内容太简单了', icon: 'none' })
		return
	}

	loading.value = true
	try {
		await request({
			url: '/records',
			method: 'POST',
			data: {
				project: project.value,
				hours: hours.value,
				content: content.value
			}
		})
		
		uni.showModal({
			title: '提交成功',
			content: '您的工时记录已成功同步到管理端！',
			showCancel: false,
			confirmColor: '#6366f1',
			success: () => {
				// 重置表单
				projectIndex.value = -1
				project.value = ''
				hours.value = 1.0
				content.value = ''
			}
		})
	} catch (err) {
		console.error('Submit failed', err)
	} finally {
		loading.value = false
	}
}
</script>

<style>
.container {
	min-height: 100vh;
	padding: 40rpx;
	background-color: #f8fafc;
}

.header {
	margin-bottom: 60rpx;
}

.user-box {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 30rpx;
}

.user-info {
	display: flex;
	align-items: center;
	gap: 16rpx;
	background: rgba(255, 255, 255, 0.8);
	padding: 10rpx 24rpx;
	border-radius: 40rpx;
	backdrop-filter: blur(10px);
}

.avatar {
	font-size: 32rpx;
}

.user-name {
	font-size: 26rpx;
	font-weight: 600;
	color: #475569;
}

.logout-link {
	font-size: 24rpx;
	color: #94a3b8;
	padding: 10rpx 20rpx;
}

.title {
	font-size: 48rpx;
	font-weight: bold;
	color: #1e293b;
}

.subtitle {
	font-size: 28rpx;
	color: #64748b;
	margin-top: 10rpx;
}

.card {
	background-color: #ffffff;
	padding: 40rpx;
	border-radius: 32rpx;
	box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
}

.form-item {
	margin-bottom: 40rpx;
}

.label {
	font-size: 28rpx;
	font-weight: 600;
	color: #475569;
	margin-bottom: 20rpx;
	display: block;
}

.picker-inner {
	background-color: #f1f5f9;
	padding: 30rpx;
	border-radius: 20rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.value {
	color: #1e293b;
	font-size: 30rpx;
}

.placeholder {
	color: #94a3b8;
}

.hours-stepper {
	display: flex;
	align-items: center;
	gap: 30rpx;
}

.step-btn {
	width: 80rpx;
	height: 80rpx;
	background-color: #f1f5f9;
	border: none;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	color: #6366f1;
}

.hours-val {
	font-size: 40rpx;
	font-weight: bold;
	color: #1e293b;
	min-width: 100rpx;
	text-align: center;
}

.content-input {
	width: 100%;
	height: 240rpx;
	background-color: #f1f5f9;
	padding: 24rpx;
	border-radius: 20rpx;
	box-sizing: border-box;
	font-size: 28rpx;
}

.submit-btn {
	margin-top: 60rpx;
	background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
	color: #ffffff;
	border-radius: 24rpx;
	font-weight: bold;
	border: none;
	height: 100rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.footer-tip {
	text-align: center;
	font-size: 24rpx;
	color: #94a3b8;
	margin-top: 40rpx;
}
</style>
