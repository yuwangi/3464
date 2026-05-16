# 1. 构建阶段
FROM node:20-slim AS builder
WORKDIR /app

# 配置镜像源
RUN npm config set registry https://registry.npmmirror.com

# 复制 package.json
COPY package*.json ./
RUN npm install

# 复制源码并构建
COPY . .
RUN npm run build

# 2. 运行阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
# 复制自定义 nginx 配置以支持 SPA 路由和代理
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
