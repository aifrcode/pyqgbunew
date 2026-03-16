import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import cors from 'cors';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'gbu-pyq-secret-key';

// Initialize Database
const db = new Database('database.sqlite');
db.pragma('journal_mode = WAL');

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    displayName TEXT NOT NULL,
    role TEXT DEFAULT 'student',
    school TEXT,
    department TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS papers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    school TEXT NOT NULL,
    department TEXT NOT NULL,
    subject TEXT NOT NULL,
    year INTEGER NOT NULL,
    semester INTEGER NOT NULL,
    examType TEXT NOT NULL,
    examYear INTEGER NOT NULL,
    fileUrl TEXT NOT NULL,
    uploadedBy INTEGER NOT NULL,
    uploadedByName TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    downloadCount INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploadedBy) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS saved_papers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    paperId INTEGER NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id),
    FOREIGN KEY (paperId) REFERENCES papers (id),
    UNIQUE(userId, paperId)
  );

  -- Insert a default guest user if it doesn't exist
  INSERT OR IGNORE INTO users (id, email, password, displayName, role) 
  VALUES (0, 'guest@soe.hub', 'guest-password-not-used', 'Guest User', 'student');
`);

// Multer Setup for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    if (token === 'guest-token') {
      req.user = { id: 0, email: 'guest@soe.hub', role: 'student', displayName: 'Guest' };
      return next();
    }

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // --- API ROUTES ---

  // Auth Routes
  app.post('/api/auth/register', async (req, res) => {
    const { email, password, displayName, school, department } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const stmt = db.prepare('INSERT INTO users (email, password, displayName, school, department) VALUES (?, ?, ?, ?, ?)');
      const info = stmt.run(email, hashedPassword, displayName, school, department);
      res.status(201).json({ id: info.lastInsertRowid });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, displayName: user.displayName }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, displayName: user.displayName } });
  });

  // Paper Routes
  app.get('/api/papers', (req, res) => {
    const { school, department, year, semester, search, limit } = req.query;
    let query = "SELECT * FROM papers WHERE status = 'approved'";
    const params: any[] = [];

    if (school) { query += ' AND school = ?'; params.push(school); }
    if (department) { query += ' AND department = ?'; params.push(department); }
    if (year) { query += ' AND year = ?'; params.push(year); }
    if (semester) { query += ' AND semester = ?'; params.push(semester); }
    if (search) { 
      query += ' AND (subject LIKE ? OR title LIKE ?)'; 
      params.push(`%${search}%`, `%${search}%`); 
    }

    query += ' ORDER BY createdAt DESC';
    
    if (limit) {
      query += ' LIMIT ?';
      params.push(Number(limit));
    }

    const papers = db.prepare(query).all(...params);
    res.json(papers);
  });

  app.get('/api/papers/saved', authenticateToken, (req: any, res) => {
    const papers = db.prepare(`
      SELECT p.* FROM papers p
      JOIN saved_papers s ON p.id = s.paperId
      WHERE s.userId = ?
      ORDER BY s.createdAt DESC
    `).all(req.user.id);
    res.json(papers);
  });

  app.post('/api/papers/save/:id', authenticateToken, (req: any, res) => {
    try {
      db.prepare('INSERT INTO saved_papers (userId, paperId) VALUES (?, ?)').run(req.user.id, req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: 'Paper already saved' });
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });

  app.delete('/api/papers/save/:id', authenticateToken, (req: any, res) => {
    db.prepare('DELETE FROM saved_papers WHERE userId = ? AND paperId = ?').run(req.user.id, req.params.id);
    res.json({ success: true });
  });

  app.get('/api/papers/is-saved/:id', authenticateToken, (req: any, res) => {
    const saved = db.prepare('SELECT id FROM saved_papers WHERE userId = ? AND paperId = ?').get(req.user.id, req.params.id);
    res.json({ isSaved: !!saved });
  });

  app.post('/api/papers/upload', authenticateToken, upload.single('file'), (req: any, res) => {
    const { title, school, department, subject, year, semester, examType, examYear } = req.body;
    const fileUrl = `/uploads/${req.file.filename}`;

    // Duplicate check
    const duplicate = db.prepare("SELECT id FROM papers WHERE subject = ? AND examType = ? AND examYear = ? AND status != 'rejected'").get(subject, examType, examYear);
    if (duplicate) {
      return res.status(400).json({ error: 'A paper for this subject, exam type, and year already exists.' });
    }

    const stmt = db.prepare(`
      INSERT INTO papers (title, school, department, subject, year, semester, examType, examYear, fileUrl, uploadedBy, uploadedByName)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(title, school, department, subject, year, semester, examType, examYear, fileUrl, req.user.id, req.user.displayName);
    res.status(201).json({ id: info.lastInsertRowid });
  });

  // Admin Routes
  app.get('/api/admin/pending', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const papers = db.prepare("SELECT * FROM papers WHERE status = 'pending'").all();
    res.json(papers);
  });

  app.post('/api/admin/approve/:id', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    db.prepare("UPDATE papers SET status = 'approved' WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/admin/reject/:id', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    db.prepare("UPDATE papers SET status = 'rejected' WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Stats
  app.get('/api/stats', (req, res) => {
    const totalPapers = db.prepare("SELECT COUNT(*) as count FROM papers WHERE status = 'approved'").get() as any;
    const totalDownloads = db.prepare('SELECT SUM(downloadCount) as count FROM papers').get() as any;
    res.json({ totalPapers: totalPapers.count, totalDownloads: totalDownloads.count || 0 });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
