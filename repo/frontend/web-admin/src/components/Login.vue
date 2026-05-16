<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100 p-4">
    <div class="w-full max-w-md">
      <div class="glass-card bg-white/70 backdrop-blur-xl p-8 shadow-2xl border border-white/20 rounded-3xl">
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-indigo-200">
            <Clock class="w-8 h-8" />
          </div>
          <h2 class="text-2xl font-bold text-slate-800">管理端登录</h2>
          <p class="text-slate-500 mt-2">工时记录管理系统 v1.0</p>
        </div>

        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
          <el-form-item label="账号" prop="username">
            <el-input 
              v-model="loginForm.username" 
              placeholder="请输入管理员账号"
              prefix-icon="User"
              size="large"
              class="modern-input"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input 
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码"
              prefix-icon="Lock"
              show-password
              size="large"
              class="modern-input"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          
          <div class="mt-8">
            <el-button 
              type="primary" 
              class="w-full !h-12 !rounded-xl !text-base font-bold shadow-lg shadow-indigo-100 bg-gradient-to-r from-indigo-600 to-violet-600 border-none hover:opacity-90 active:scale-95 transition-all"
              @click="handleLogin"
              :loading="loading"
            >
              登 录
            </el-button>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Clock, User, Lock } from 'lucide-vue-next'
import { ElNotification } from 'element-plus'
import request from '../utils/request'

const emit = defineEmits(['login-success'])
const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await request.post('/auth/login', loginForm)
        localStorage.setItem('adminToken', res.token)
        localStorage.setItem('adminUser', res.username)
        ElNotification({
          title: '登录成功',
          message: `欢迎回来，${res.username}`,
          type: 'success'
        })
        emit('login-success')
      } catch (err) {
        // 错误处理已在 request.js 中通过拦截器处理，或在此补充
        console.error('Login failed', err)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.modern-input :deep(.el-input__wrapper) {
  @apply rounded-xl bg-slate-50 border-none shadow-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 transition-all !important;
}
.glass-card {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.08);
}
</style>
