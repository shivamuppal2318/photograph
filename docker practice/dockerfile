# Use an official Node image
FROM node:22-alpine

# Create app directory
WORKDIR /usr/src/app

# Install deps first (better layer caching)
COPY package*.json ./
RUN npm install --production

# Copy source
COPY . .

# Set env defaults (override at runtime)
ENV PORT=3000
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
