FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY sync-server.js ./
EXPOSE 3000
CMD ["npm", "start"]
