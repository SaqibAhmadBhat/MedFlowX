# Node.js Alpine base image
FROM node:18-alpine

WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy application source code
COPY . .

# Expose default Express port
EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server.js"]
