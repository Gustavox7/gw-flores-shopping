import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import cors from 'cors';
import Database from 'better-sqlite3';
import nodemailer from 'nodemailer';
import basicAuth from 'basic-auth';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3333;

// DB setup
const db = new Database(path.join(__dirname, 'data.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS budgets(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  servico TEXT,
  endereco TEXT,
  mensagem TEXT,
  status TEXT DEFAULT 'pendente',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`);

// SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: String(process.env.SMTP_SECURE||'false') === 'true',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

// Middlewares
app.use(cors());
app.use(express.json());
// Serve frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Admin basic auth
const adminAuth = (req, res, next) => {
  const user = basicAuth(req);
  if (!user || user.name !== process.env.ADMIN_USER || user.pass !== process.env.ADMIN_PASS) {
    res.set('WWW-Authenticate','Basic realm="GW Panel"');
    return res.status(401).send('Auth required.');
  }
  next();
};

// API routes
app.post('/api/budgets', async (req,res) => {
  const { nome, telefone, email, servico, endereco, mensagem } = req.body || {};
  try{
    const stmt = db.prepare(`INSERT INTO budgets (nome, telefone, email, servico, endereco, mensagem) 
                             VALUES (@nome,@telefone,@email,@servico,@endereco,@mensagem)`);
    const result = stmt.run({nome, telefone, email, servico, endereco, mensagem});
    const id = result.lastInsertRowid;

    // Send email
    if(process.env.SMTP_USER && process.env.EMAIL_TO){
      const text = [
        `Novo orçamento #${id}`,
        `Nome: ${nome}`,
        `Telefone: ${telefone}`,
        `E-mail: ${email}`,
        `Serviço: ${servico}`,
        `Endereço: ${endereco}`,
        `Mensagem:`,
        mensagem
      ].join('\n');
      try{
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: process.env.EMAIL_TO,
          subject: `Novo orçamento - ${servico || 'Serviço'}`,
          text
        });
      }catch(e){
        console.error('Falha ao enviar e-mail:', e.message);
      }
    }

    res.json({ok:true, id});
  }catch(e){
    console.error(e);
    res.status(500).json({ok:false, error:'Falha ao salvar'});
  }
});

app.get('/api/budgets', adminAuth, (req,res)=>{
  const rows = db.prepare('SELECT * FROM budgets ORDER BY created_at DESC').all();
  res.json(rows);
});

app.patch('/api/budgets/:id', adminAuth, (req,res)=>{
  const { status } = req.body;
  const { id } = req.params;
  db.prepare('UPDATE budgets SET status=? WHERE id=?').run(status, id);
  res.json({ok:true});
});

app.get('/api/budgets/export/csv', adminAuth, (req,res)=>{
  const rows = db.prepare('SELECT * FROM budgets ORDER BY created_at DESC').all();
  const header = Object.keys(rows[0]||{id:1,nome:1,telefone:1,email:1,servico:1,endereco:1,mensagem:1,status:1,created_at:1});
  const csv = [header.join(','), ...rows.map(r=>header.map(h => (`"${String(r[h]??'').replaceAll('"','""')}"`)).join(','))].join('\n');
  res.setHeader('Content-Type','text/csv; charset=utf-8');
  res.setHeader('Content-Disposition','attachment; filename="orcamentos.csv"');
  res.send(csv);
});

// Serve admin panel
app.use('/admin', adminAuth, express.static(path.join(__dirname, 'public', 'admin')));

// Fallback to SPA index
app.get('*', (req,res)=>{
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, ()=> console.log('GW Flores server on http://localhost:'+PORT));
