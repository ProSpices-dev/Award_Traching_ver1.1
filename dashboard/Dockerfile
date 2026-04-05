# Build Stage
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install --no-audit --no-fund --quiet

COPY . .
RUN npm run build

# Production Stage
FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve --no-audit --no-fund --quiet

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
