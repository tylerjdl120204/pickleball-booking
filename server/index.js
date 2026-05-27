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

function currentUserId(req) {
  const value = Number(req.get('x-user-id') || req.body?.userId || req.query.userId);
  return Number.isInteger(value) && value > 0 ? value : null;
}

function publicProfile(row) {
  return {
    id: row.UserId,
    name: row.FullName,
    email: row.Email,
    skillLevel: row.SkillLevel,
    profileType: row.ProfileType,
    bio: row.Bio,
    homeCourt: row.HomeCourt,
    availability: row.AvailabilityNote,
    connectionStatus: row.ConnectionStatus,
    requestId: row.FriendRequestId,
  };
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

app.get('/api/social/people', async (req, res) => {
  const userId = currentUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Please log in to view players and coaches.' });
  }

  const search = `%${String(req.query.search || '').trim()}%`;
  const profileType = String(req.query.profileType || 'All');

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('search', sql.NVarChar(255), search)
      .input('profileType', sql.NVarChar(20), profileType)
      .query(`
        SELECT
          u.UserId,
          u.FullName,
          u.Email,
          u.SkillLevel,
          u.ProfileType,
          u.Bio,
          u.HomeCourt,
          u.AvailabilityNote,
          fr.FriendRequestId,
          CASE
            WHEN fr.Status = N'accepted' THEN N'friend'
            WHEN fr.Status = N'pending' AND fr.RequesterUserId = @userId THEN N'pending_sent'
            WHEN fr.Status = N'pending' AND fr.AddresseeUserId = @userId THEN N'pending_received'
            WHEN fr.Status = N'declined' THEN N'declined'
            ELSE N'none'
          END AS ConnectionStatus
        FROM dbo.Users u
        OUTER APPLY (
          SELECT TOP 1 FriendRequestId, RequesterUserId, AddresseeUserId, Status
          FROM dbo.FriendRequests
          WHERE
            (RequesterUserId = @userId AND AddresseeUserId = u.UserId)
            OR (RequesterUserId = u.UserId AND AddresseeUserId = @userId)
          ORDER BY FriendRequestId DESC
        ) fr
        WHERE
          u.UserId <> @userId
          AND (@profileType = N'All' OR u.ProfileType = @profileType)
          AND (
            u.FullName LIKE @search
            OR u.SkillLevel LIKE @search
            OR u.ProfileType LIKE @search
            OR u.HomeCourt LIKE @search
          )
        ORDER BY
          CASE u.ProfileType WHEN N'Coach' THEN 0 ELSE 1 END,
          u.FullName;
      `);

    return res.json({ people: result.recordset.map(publicProfile) });
  } catch (error) {
    console.error('People lookup failed:', error);
    return res.status(500).json({ error: 'Unable to load players and coaches.' });
  }
});

app.get('/api/social/summary', async (req, res) => {
  const userId = currentUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Please log in to view your social summary.' });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT
          fr.FriendRequestId,
          fr.RequesterUserId,
          fr.AddresseeUserId,
          fr.Status,
          fr.CreatedAt,
          u.UserId,
          u.FullName,
          u.Email,
          u.SkillLevel,
          u.ProfileType,
          u.Bio,
          u.HomeCourt,
          u.AvailabilityNote
        FROM dbo.FriendRequests fr
        JOIN dbo.Users u
          ON u.UserId = CASE
            WHEN fr.RequesterUserId = @userId THEN fr.AddresseeUserId
            ELSE fr.RequesterUserId
          END
        WHERE fr.RequesterUserId = @userId OR fr.AddresseeUserId = @userId
        ORDER BY fr.CreatedAt DESC;
      `);

    const rows = result.recordset;
    return res.json({
      friends: rows
        .filter((row) => row.Status === 'accepted')
        .map((row) => ({ ...publicProfile(row), requestId: row.FriendRequestId })),
      incoming: rows
        .filter((row) => row.Status === 'pending' && row.AddresseeUserId === userId)
        .map((row) => ({ ...publicProfile(row), requestId: row.FriendRequestId })),
      outgoing: rows
        .filter((row) => row.Status === 'pending' && row.RequesterUserId === userId)
        .map((row) => ({ ...publicProfile(row), requestId: row.FriendRequestId })),
    });
  } catch (error) {
    console.error('Social summary failed:', error);
    return res.status(500).json({ error: 'Unable to load your social summary.' });
  }
});

app.post('/api/social/friend-requests', async (req, res) => {
  const userId = currentUserId(req);
  const targetUserId = Number(req.body.targetUserId);

  if (!userId) {
    return res.status(401).json({ error: 'Please log in before adding friends.' });
  }

  if (!Number.isInteger(targetUserId) || targetUserId <= 0 || targetUserId === userId) {
    return res.status(400).json({ error: 'Choose a valid player or coach.' });
  }

  try {
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('targetUserId', sql.Int, targetUserId)
      .query(`
        SELECT TOP 1 FriendRequestId, Status
        FROM dbo.FriendRequests
        WHERE
          (RequesterUserId = @userId AND AddresseeUserId = @targetUserId)
          OR (RequesterUserId = @targetUserId AND AddresseeUserId = @userId);
      `);

    if (existing.recordset.length > 0) {
      return res.status(409).json({ error: 'You already have a connection request with this user.' });
    }

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('targetUserId', sql.Int, targetUserId)
      .query(`
        INSERT INTO dbo.FriendRequests (RequesterUserId, AddresseeUserId)
        OUTPUT INSERTED.FriendRequestId, INSERTED.Status
        VALUES (@userId, @targetUserId);
      `);

    return res.status(201).json({ request: result.recordset[0] });
  } catch (error) {
    console.error('Friend request failed:', error);
    return res.status(500).json({ error: 'Unable to send friend request.' });
  }
});

app.patch('/api/social/friend-requests/:requestId', async (req, res) => {
  const userId = currentUserId(req);
  const requestId = Number(req.params.requestId);
  const action = String(req.body.action || '').toLowerCase();

  if (!userId) {
    return res.status(401).json({ error: 'Please log in to respond to requests.' });
  }

  if (!['accepted', 'declined'].includes(action)) {
    return res.status(400).json({ error: 'Action must be accepted or declined.' });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('requestId', sql.Int, requestId)
      .input('userId', sql.Int, userId)
      .input('status', sql.NVarChar(20), action)
      .query(`
        UPDATE dbo.FriendRequests
        SET Status = @status, RespondedAt = SYSUTCDATETIME()
        OUTPUT INSERTED.FriendRequestId, INSERTED.Status
        WHERE
          FriendRequestId = @requestId
          AND AddresseeUserId = @userId
          AND Status = N'pending';
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Pending request not found.' });
    }

    return res.json({ request: result.recordset[0] });
  } catch (error) {
    console.error('Friend response failed:', error);
    return res.status(500).json({ error: 'Unable to update friend request.' });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`API server running at http://127.0.0.1:${port}`);
});
