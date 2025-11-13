# Базовый образ с Node.js
FROM node:16-alpine

# Рабочая директория внутри контейнера
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install --only=production

# Копируем исходный код
COPY . .

# Открываем порт
EXPOSE 5000

# Команда запуска
CMD ["npm", "start"]