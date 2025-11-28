FROM node:20-alpine
WORKDIR /usr/src/app
COPY package.json package-lock.json* ./
RUN apk add --no-cache git && \
    if [ -f package-lock.json ]; then npm ci --only=production; else npm install --only=production; fi
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/main.js"]
