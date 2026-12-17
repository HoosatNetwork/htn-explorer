# --- multistage docker build: stage #1: build stage
FROM node:24-alpine

# Set working directory
WORKDIR /app

# REACT_APP_API and REACT_APP_SOCKET are optional: without them the explorer uses
# https://api.<its own host> (see src/apiUrls.js). REACT_APP_GITHUB is optional too and
# defaults to this repository. Set them with "docker run -e" to override.

# Copy package.json, and package-lock.json when there is one (it is not in the
# repository, so a fresh clone has none)
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install

# Install serve globally
RUN npm install -g serve

# Copy the rest of the application code
COPY . .

# Expose port 3000
EXPOSE 3000

# Command to run explorer
CMD ["sh", "-c", "npx update-browserslist-db@latest && npm run build && serve -s build -l 3000"]