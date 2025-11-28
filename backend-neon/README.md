# 🖥️ Backend Server para Neon PostgreSQL

Este é um servidor Express que conecta ao Neon PostgreSQL e expõe uma API REST para o app React Native.

## 📋 Pré-requisitos

- Node.js instalado
- Conta no Neon (gratuita): https://console.neon.tech
- Connection string do Neon

## 🚀 Como usar

1. **Criar conta no Neon:**
   - Acesse https://console.neon.tech
   - Crie uma conta gratuita
   - Crie um novo projeto
   - Copie a connection string

2. **Configurar o backend:**
   ```bash
   cd backend-neon
   cp .env.example .env
   ```
   
   Edite o arquivo `.env` e cole sua connection string do Neon:
   ```
   NEON_CONNECTION_STRING=postgresql://usuario:senha@host.neon.tech/database?sslmode=require
   ```

3. **Instalar dependências:**
   ```bash
   npm install
   ```

4. **Iniciar o servidor:**
   ```bash
   npm start
   ```

   O servidor estará rodando em `http://localhost:3001`

5. **Configurar o app:**
   - Edite `src/config/neon.config.js`
   - Use: `API_URL: 'http://SEU_IP_LOCAL:3001/api'`
   - **Importante**: Substitua `SEU_IP_LOCAL` pelo IP da sua máquina na rede local

## 🔍 Descobrir seu IP local

**Windows:**
```bash
ipconfig
```
Procure por "IPv4 Address" (geralmente algo como 192.168.x.x)

**Mac/Linux:**
```bash
ifconfig
```
ou
```bash
ip addr show
```

## 📡 Endpoints disponíveis

### Clientes
- `GET /api/clients` - Listar todos
- `GET /api/clients/:id` - Buscar por ID
- `POST /api/clients` - Criar
- `PUT /api/clients/:id` - Atualizar
- `DELETE /api/clients/:id` - Deletar

### Equipamentos
- `GET /api/equipment?clientId=xxx&status=xxx` - Listar (com filtros)
- `GET /api/equipment/:id` - Buscar por ID
- `POST /api/equipment` - Criar
- `PUT /api/equipment/:id` - Atualizar
- `DELETE /api/equipment/:id` - Deletar

## ⚠️ Importante

- O servidor precisa estar rodando enquanto você usa o app
- Use o IP da sua máquina, não `localhost` no app
- A connection string do Neon deve estar no arquivo `.env`

## 🆓 Neon é Gratuito

- 512 MB de armazenamento
- Sem limite de tempo
- Perfeito para desenvolvimento e projetos pequenos

