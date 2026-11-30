# Use node:20-slim as it's lightweight
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (only production if possible, but build needs devDeps)
RUN npm install

# Copy all files
COPY . .

# Build the frontend
RUN npm run build

# Expose the port
EXPOSE 4173

# Start the server
CMD ["node", "server/index.mjs"]
