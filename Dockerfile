# Build stage
FROM node:20.12-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG BUILD_ENV=production
ARG APP_VERSION=1.0.0
ARG VITE_PUBLIC_API_URL=https://qa-be.hitl.alchera.dev/
ENV VITE_APP_VERSION=$APP_VERSION
ENV VITE_PUBLIC_API_URL=$VITE_PUBLIC_API_URL
RUN echo "Build: ${VITE_APP_VERSION} ${BUILD_ENV} API_URL: ${VITE_PUBLIC_API_URL}"
RUN npm run build

# Deploy stage
FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# nginx 기본 conf파일 백업
RUN cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.origin

# nginx access_log 설정을 위한 conf 파일 (nginx.conf)
COPY ./conf/nginx.conf /etc/nginx/nginx.conf

# nginx server 설정을 위한 conf 파일 (default.conf)
COPY ./conf/default.conf.template /etc/nginx/conf.d/default.conf

ARG APP_VERSION=1.0.0
ENV VITE_APP_VERSION=$APP_VERSION
RUN echo "Build time: $VITE_APP_VERSION"

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]