FROM nginx:alpine

# Копируем конфиг nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Копируем все файлы фронтенда в html-папку nginx
COPY . /usr/share/nginx/html

EXPOSE 80