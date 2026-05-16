import axios from 'axios'
import { ElNotification } from 'element-plus'

const service = axios.create({
  baseURL: '/api', // 通过 Nginx 代理访问后端
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const token = localStorage.getItem('adminToken')
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    const status = error.response ? error.response.status : null
    if (status === 403 || status === 401) {
      // 检查是否是登录接口
      const isLoginRequest = error.config.url.endsWith('/auth/login')
      
      if (isLoginRequest) {
        ElNotification({
          title: '登录失败',
          message: error.response.data.message || '账号或密码错误',
          type: 'error'
        })
      } else {
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminUser')
        ElNotification({
          title: '登录过期',
          message: '请重新登录',
          type: 'warning'
        })
        window.location.reload()
      }
    } else {
      ElNotification({
        title: '错误',
        message: error.response?.data?.message || error.message || '系统错误',
        type: 'error'
      })
    }
    return Promise.reject(error)
  }
)

export default service
