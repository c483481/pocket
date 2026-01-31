# Stage 1 - Compile Typescript
FROM node:20 as builder

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy all necessary files for compilation
COPY tsconfig.json .
COPY src ./src

# Build the application
RUN npm run build

# Stage 2 - Run the application
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy only production dependencies from the builder stage
COPY --chown=app:node package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# Copy migrations file
COPY ./migrations ./migrations
COPY ./.sequelizerc ./

# Copy build output from the builder stage
COPY --from=builder /app/build ./build

# Install only production dependencies (omitting dev dependencies)
RUN npm ci --omit=dev

# make the public and private keys for JWT
RUN openssl genpkey -algorithm RSA -out private.pem
RUN openssl rsa -pubout -in private.pem -out public.pem 

# Start the application directly with node
CMD ["npm", "run", "start"]