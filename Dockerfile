# 第一阶段：构建项目
FROM node:16-alpine AS build-stage
WORKDIR /app

# 复制package.json和package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm install

# 复制项目文件
COPY . .

# 构建生产版本
RUN npm run build

# 第二阶段：部署项目
FROM nginx:alpine AS production-stage

# 复制构建好的文件到Nginx的静态文件目录
COPY --from=build-stage /app/dist /usr/share/nginx/html

# 复制自定义的Nginx配置文件
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露8111端口
EXPOSE 8111

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]
