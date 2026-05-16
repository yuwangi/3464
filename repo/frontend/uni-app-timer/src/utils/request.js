const BASE_URL = 'http://localhost:53464/api' // Changed from 8080 to 53464 to match mapped port

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        ...options.header,
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve(res.data)
        } else if (res.statusCode === 401 || res.statusCode === 403) {
          // If 401/403 and NOT on login page, then it's a session expiry
          const pages = getCurrentPages()
          const currentPage = pages[pages.length - 1]
          const isLoginPage = currentPage && currentPage.route === 'pages/login/login'

          if (!isLoginPage) {
            uni.removeStorageSync('token')
            uni.removeStorageSync('userName')
            uni.showToast({
              title: '登录已过期',
              icon: 'none'
            })
            setTimeout(() => {
              uni.reLaunch({
                url: '/pages/login/login'
              })
            }, 1000)
          } else {
            // On login page, show the specific error message from backend
            uni.showToast({
              title: res.data.message || '密码不正确',
              icon: 'none'
            })
          }
          reject(res)
        } else {
          uni.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          })
          reject(res)
        }
      },
      fail: (err) => {
        console.error('Request failed:', err)
        uni.showToast({
          title: '网络错误，请检查网络或后端地址',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

export default request
