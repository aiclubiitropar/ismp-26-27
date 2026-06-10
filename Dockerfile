FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy all files
COPY . .

# Build the Next.js app
RUN npm run build

# Hugging Face Spaces require apps to listen on port 7860
EXPOSE 7860
ENV PORT=7860
ENV HOSTNAME="0.0.0.0"

# Start the application
CMD ["npm", "start"]
