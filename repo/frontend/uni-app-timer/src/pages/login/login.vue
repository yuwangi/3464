<template>
  <view class="login-container" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="login-header">
      <view class="logo-box">
        <text class="logo-icon">🕒</text>
      </view>
      <view class="login-title">欢迎登录</view>
      <view class="login-subtitle">请填写您的姓名以开始记录工时</view>
    </view>

    <view class="login-card">
      <view class="input-group">
        <text class="input-label">姓名</text>
        <input 
          v-model="userName" 
          class="login-input" 
          placeholder="请输入您的真实姓名" 
          placeholder-class="placeholder"
        />
      </view>

      <view class="input-group">
        <text class="input-label">密码</text>
        <input 
          v-model="password" 
          class="login-input" 
          type="password"
          placeholder="首次进入即设置新密码" 
          placeholder-class="placeholder"
        />
      </view>

      <button class="login-btn" @tap="handleLogin" :loading="loading">
        立即进入
      </button>
    </view>

    <view class="login-footer">
      <text>工时记录管理系统 v1.0</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import request from '../../utils/request'

const userName = ref('')
const password = ref('')
const loading = ref(false)
const statusBarHeight = ref(60)

// 在组件挂载时计算安全距离
import { onMounted as onVueMounted } from 'vue'
onVueMounted(() => {
  const menuButton = uni.getMenuButtonBoundingClientRect()
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = (menuButton.bottom || sysInfo.statusBarHeight + 44) + 20
})

const handleLogin = async () => {
  if (!userName.value.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return
  }
  if (password.value.length < 6) {
    uni.showToast({ title: '密码不能少于6位', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await request({
      url: '/auth/mini-login',
      method: 'POST',
      data: { 
        name: userName.value.trim(),
        password: password.value
      }
    })
    
    uni.setStorageSync('token', res.token)
    uni.setStorageSync('userName', res.username)
    uni.setStorageSync('userId', res.userId)
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' })
    }, 1000)
  } catch (err) {
    console.error('Login failed', err)
    // If request utility didn't show a toast (though it should), show one here
    if (!err || !err.statusCode) {
      uni.showToast({
        title: '登录失败，请检查网络或稍后重试',
        icon: 'none'
      })
    }
  } finally {
    loading.value = false
  }
}
</script>

<style>
.login-container {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 60rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-header {
  text-align: center;
  margin-bottom: 80rpx;
}

.logo-box {
  width: 120rpx;
  height: 120rpx;
  background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
  border-radius: 40rpx;
  margin: 0 auto 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 20rpx 40rpx rgba(99, 102, 241, 0.2);
}

.logo-icon {
  font-size: 60rpx;
}

.login-title {
  font-size: 48rpx;
  font-weight: bold;
  color: #1e293b;
  margin-bottom: 16rpx;
}

.login-subtitle {
  font-size: 28rpx;
  color: #64748b;
}

.login-card {
  background-color: #ffffff;
  padding: 60rpx 40rpx;
  border-radius: 40rpx;
  box-shadow: 0 10rpx 50rpx rgba(0, 0, 0, 0.05);
}

.input-group {
  margin-bottom: 60rpx;
}

.input-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #475569;
  margin-bottom: 24rpx;
  display: block;
}

.login-input {
  width: 100%;
  height: 100rpx;
  background-color: #f1f5f9;
  padding: 0 32rpx;
  border-radius: 24rpx;
  box-sizing: border-box;
  font-size: 30rpx;
  color: #1e293b;
}

.placeholder {
  color: #94a3b8;
}

.login-btn {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
  color: #ffffff;
  border-radius: 24rpx;
  font-weight: bold;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  transition: all 0.3s;
}

.login-btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}

.login-footer {
  text-align: center;
  margin-top: 80rpx;
  font-size: 24rpx;
  color: #94a3b8;
}
</style>
