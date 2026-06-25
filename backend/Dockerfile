# Estágio de Build
FROM golang:1.22-alpine AS builder

WORKDIR /app

# Copia os arquivos de configuração de módulos (se existirem)
COPY go.mod* go.sum* ./
RUN if [ -f go.mod ]; then go mod download; else go mod init machine-monitor; fi

# Copia o código fonte
COPY . .

# Compila o binário estático limpo
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

# Estágio de Execução (Imagem final super leve)
FROM alpine:latest

WORKDIR /app

# Copia o binário do estágio de build
COPY --from=builder /app/main .

EXPOSE 8080

CMD ["./main"]