<template>
  <div class="min-h-screen bg-slate-50">
    <template v-if="isLoggedIn">
      <!-- 侧边栏/导航栏 -->
      <header class="bg-white/70 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Clock class="w-5 h-5" />
            </div>
            <h1 class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              工时记录管理系统
            </h1>
          </div>
          <div class="flex items-center gap-4">
            <el-button type="primary" @click="showAddDialog = true" round>
              <Plus class="w-4 h-4 mr-1" />记录工时
            </el-button>
            <el-dropdown trigger="click">
              <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-300 transition-colors border border-white">
                <User class="w-5 h-5 text-slate-600" />
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item disabled>管理员 (admin)</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">
                    <LogOut class="w-4 h-4 mr-1" /> 退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <!-- 统计概览 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="glass-card p-6 bg-white">
          <div class="flex items-center justify-between mb-4">
            <span class="text-slate-500 text-sm">今日总工时</span>
            <div class="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Calendar class="w-5 h-5" />
            </div>
          </div>
          <div class="text-3xl font-bold text-slate-800">{{ stats.todayHours }} h</div>
          <div class="mt-2 text-xs text-green-600 flex items-center">
            <ArrowUpRight class="w-3 h-3 mr-1" /> 实时数据
          </div>
        </div>
        <div class="glass-card p-6 bg-white">
          <div class="flex items-center justify-between mb-4">
            <span class="text-slate-500 text-sm">参与项目数</span>
            <div class="p-2 bg-violet-50 text-violet-600 rounded-lg">
              <Layers class="w-5 h-5" />
            </div>
          </div>
          <div class="text-3xl font-bold text-slate-800">{{ stats.projectCount }}</div>
          <div class="mt-2 text-xs text-slate-400">已记录项目</div>
        </div>
      </div>

      <!-- 数据表格 -->
      <div class="glass-card bg-white overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 class="font-semibold text-slate-700">最近记录</h2>
          <el-input
            v-model="search"
            placeholder="搜索项目或内容"
            style="width: 240px"
            clearable
          >
            <template #prefix>
              <Search class="w-4 h-4 text-slate-400" />
            </template>
          </el-input>
        </div>
        
        <el-table :data="filterTableData" style="width: 100%" v-loading="loading">
          <el-table-column prop="userName" label="姓名" width="120" />
          <el-table-column prop="project" label="项目名称" width="200" />
          <el-table-column prop="content" label="工作详情" />
          <el-table-column prop="hours" label="工时(h)" width="100" align="center">
            <template #default="scope">
              <el-tag effect="light" type="info">{{ scope.row.hours }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="记录时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button
                link
                type="danger"
                @click="handleDelete(scope.row)"
              >
                <Trash2 class="w-4 h-4 mr-1" />删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </main>
    </template>
    
    <Login v-else @login-success="checkLogin" />

    <!-- 添加工时对话框 -->
    <el-dialog
      v-model="showAddDialog"
      title="记录新工时"
      width="500px"
      class="rounded-2xl"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="人员姓名" prop="userName">
          <el-select 
            v-model="form.userName" 
            placeholder="选择或输入姓名" 
            class="w-full"
            filterable
            allow-create
            default-first-option
          >
            <el-option 
              v-for="u in userOptions" 
              :key="u" 
              :label="u" 
              :value="u" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="项目名称" prop="project">
          <el-select 
            v-model="form.project" 
            placeholder="选择或输入项目" 
            class="w-full"
            filterable
            allow-create
            default-first-option
          >
            <el-option 
              v-for="p in projectOptions" 
              :key="p" 
              :label="p" 
              :value="p" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="工时 (小时)" prop="hours">
          <el-input-number v-model="form.hours" :precision="1" :step="0.5" :min="0.5" :max="24" class="w-full" />
        </el-form-item>
        <el-form-item label="工作内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            rows="4"
            placeholder="请详细描述您的工作内容..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <el-button @click="showAddDialog = false" round>取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitForm" round>
            提交记录
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { 
  Clock, Plus, Search, Calendar, Layers, BarChart3, 
  ArrowUpRight, Trash2, User, LogOut 
} from 'lucide-vue-next'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import request from './utils/request'
import Login from './components/Login.vue'

const search = ref('')
const loading = ref(false)
const submitting = ref(false)
const showAddDialog = ref(false)
const formRef = ref(null)
const records = ref([])
const isLoggedIn = ref(false)
const stats = reactive({
  todayHours: 0,
  projectCount: 0
})

const checkLogin = () => {
  isLoggedIn.value = !!localStorage.getItem('adminToken')
  if (isLoggedIn.value) {
    fetchRecords()
    fetchStats()
  }
}

const handleLogout = () => {
  localStorage.removeItem('adminToken')
  localStorage.removeItem('adminUser')
  isLoggedIn.value = false
  ElMessage.success('已安全退出')
}

const form = reactive({
  userName: '管理员',
  project: '',
  hours: 1.0,
  content: ''
})

const rules = {
  project: [{ required: true, message: '请选择项目', trigger: 'change' }],
  hours: [{ required: true, message: '请输入工时', trigger: 'change' }],
  content: [{ required: true, message: '请输入工作内容', trigger: 'blur' }, { min: 5, message: '建议字数不少于5个字', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入或选择人员姓名', trigger: 'blur' }]
}

const projectOptions = computed(() => {
  const pSet = new Set(records.value.map(r => r.project).filter(p => p))
  const defaults = ['龙猫OA系统', '电商平台小程序', '内部管理端UI', '其他']
  defaults.forEach(d => pSet.add(d))
  return Array.from(pSet)
})

const userOptions = computed(() => {
  const uSet = new Set(records.value.map(r => r.userName).filter(u => u))
  uSet.add('管理员')
  return Array.from(uSet)
})

const filterTableData = computed(() =>
  records.value.filter(
    (data) =>
      !search.value ||
      data.project.toLowerCase().includes(search.value.toLowerCase()) ||
      (data.content && data.content.toLowerCase().includes(search.value.toLowerCase()))
  )
)

const fetchRecords = async () => {
  loading.value = true
  try {
    const res = await request.get('/records')
    records.value = res
  } catch (err) {
    console.error('Fetch records failed', err)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const res = await request.get('/records/stats')
    stats.todayHours = res.todayHours
    stats.projectCount = res.projectCount
  } catch (err) {
    console.error('Fetch stats failed', err)
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await request.post('/records', form)
        ElNotification({
          title: '成功',
          message: '工时记录已提交',
          type: 'success'
        })
        showAddDialog.value = false
        // 重置表单
        form.project = ''
        form.content = ''
        form.hours = 1.0
        fetchRecords()
        fetchStats()
      } catch (err) {
        console.error('Submit form failed', err)
      } finally {
        submitting.value = false
      }
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    '确定要删除这条工时记录吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      roundButton: true,
      customClass: 'modern-box'
    }
  ).then(async () => {
    try {
      await request.delete(`/records/${row.id}`)
      ElMessage({
        type: 'success',
        message: '删除成功'
      })
      fetchRecords()
      fetchStats()
    } catch (err) {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  checkLogin()
})
</script>

<style>
.modern-box {
  @apply rounded-2xl !important;
}
.el-dialog {
  @apply rounded-2xl !important;
}
</style>
