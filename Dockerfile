FROM node:20-alpine

WORKDIR /app

# Instalar herramientas globales necesarias
RUN npm install -g expo-cli

# Copiar archivos de dependencias
COPY package.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto de desarrollo
EXPOSE 8081

# Comando optimizado para desarrollo móvil en red local
CMD ["npx", "expo", "start", "--port", "8081"]