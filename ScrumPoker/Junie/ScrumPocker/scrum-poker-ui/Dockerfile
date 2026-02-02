FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx ng build --configuration production

FROM nginx:alpine
COPY --from=build /app/dist/scrum-poker-ui/browser /usr/share/nginx/html
# Copy custom nginx config if needed, but for now default is fine
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
