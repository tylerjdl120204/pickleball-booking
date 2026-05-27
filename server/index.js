/* global process */
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { getPool, sql } from './db.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const port = Number(process.env.API_PORT || 3001);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173' }));
app.use(express.json());

function publicUser(row) {
  return {
    id: row.UserId,
    name: row.FullName,
    email: row.Email,
    skillLevel: row.SkillLevel,
  };
}

function createToken() {
  return crypto.randomBytes(32).toString('hex');
}

app.get('/api/health', async (_req, res) => {
  const pool = await getPool();
  await pool.request().query('SELECT 1 AS ok');
  res.json({ ok: true });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, skillLevel } = req.body;
  const trimmedName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const selectedSkill = String(skillLevel || 'Beginner').trim();

  if (!trimmedName || !normalizedEmail || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('email', sql.NVarChar(255), normalizedEmail)
      .query('SELECT UserId FROM dbo.Users WHERE LOWER(Email) = @email');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const result = await pool
      .request()
      .input('fullName', sql.NVarChar(120), trimmedName)
      .input('email', sql.NVarChar(255), normalizedEmail)
      .input('passwordHash', sql.NVarChar(255), passwordHash)
      .input('skillLevel', sql.NVarChar(40), selectedSkill)
      .query(`
        INSERT INTO dbo.Users (FullName, Email, PasswordHash, SkillLevel)
        OUTPUT INSERTED.UserId, INSERTED.FullName, INSERTED.Email, INSERTED.SkillLevel
        VALUES (@fullName, @email, @passwordHash, @skillLevel);
      `);

    return res.status(201).json({
      user: publicUser(result.recordset[0]),
      token: createToken(),
    });
  } catch (error) {
    console.error('Register failed:', error);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!normalizedEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('email', sql.NVarChar(255), normalizedEmail)
      .query(`
        SELECT TOP 1 UserId, FullName, Email, PasswordHash, SkillLevel
        FROM dbo.Users
        WHERE LOWER(Email) = @email;
      `);

    const user = result.recordset[0];
    if (!user || !(await bcrypt.compare(password, user.PasswordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    return res.json({
      user: publicUser(user),
      token: createToken(),
    });
  } catch (error) {
    console.error('Login failed:', error);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`API server running at http://127.0.0.1:${port}`);
});
