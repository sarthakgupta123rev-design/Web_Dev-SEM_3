FROM node:22-alpine AS web
WORKDIR /app/client
COPY client/package.json ./
RUN npm install
COPY client ./
RUN npm run build
FROM node:22-alpine
WORKDIR /app/server
COPY server/package.json ./
RUN npm install --omit=dev
COPY server ./
COPY --from=web /app/client/dist ../client/dist
EXPOSE 5000
CMD ["node","index.js"]
