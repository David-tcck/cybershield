# All-in-one image: Go binary + built web console.
# Build from the repository root:
#   docker build -f deployments/docker/cybershield.Dockerfile -t cybershield .
# NOTE: this Dockerfile has been reviewed but not yet built in CI or locally.
FROM node:22-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM golang:1.24-alpine AS build
WORKDIR /src
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/cybershield ./cmd/cybershield

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/cybershield /cybershield
COPY --from=web /web/dist /web
ENV WEB_DIR=/web CYBERSHIELD_HTTP_ADDR=:8080
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/cybershield"]
