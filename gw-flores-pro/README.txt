# GW Flores — Site + PWA + Painel de Orçamentos

## Como rodar (tudo junto)
1. Instale o Node.js LTS (18+).
2. Vá até a pasta `server` e instale dependências:
   ```bash
   cd server
   npm install
   ```
3. Crie o arquivo `.env` a partir de `.env.example` e preencha:
   - `ADMIN_USER` e `ADMIN_PASS` (login do painel)
   - Configuração SMTP do seu e-mail (Hotmail/Outlook):
     - `SMTP_HOST=smtp.office365.com`
     - `SMTP_PORT=587`
     - `SMTP_SECURE=false`
     - `SMTP_USER=SEU_EMAIL@outlook.com`
     - `SMTP_PASS=SUA_SENHA` (melhor usar *App Password*)
     - `EMAIL_TO=gustavogaudencio787@hotmail.com`
4. Inicie o servidor:
   ```bash
   npm start
   ```
5. Acesse o site: http://localhost:3333
6. Acesse o painel: http://localhost:3333/admin (irá pedir usuário/senha definidos no `.env`)

## Observações
- Os orçamentos ficam salvos no arquivo `server/data.sqlite` (SQLite).
- O site é PWA (instalável); para atualizar cache force um *refresh* (Ctrl+F5).
- O formulário envia para o banco e também dispara e-mail via SMTP.
