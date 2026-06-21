const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// قاعدة البيانات
const db = new sqlite3.Database('./tasks.db');

// إنشاء جدول المهام
db.run(`CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  priority INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// 1. جلب جميع المهام
app.get('/api/tasks', (req, res) => {
  db.all('SELECT * FROM tasks ORDER BY priority DESC, created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

// 2. إضافة مهمة جديدة
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'العنوان مطلوب' });
  }
  db.run('INSERT INTO tasks (title) VALUES (?)', [title], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ id: this.lastID, message: 'تمت الإضافة بنجاح' });
    }
  });
});

// 3. تحديث حالة المهمة (مكتملة / غير مكتملة)
app.put('/api/tasks/:id', (req, res) => {
  const { completed } = req.body;
  const { id } = req.params;
  db.run('UPDATE tasks SET completed = ? WHERE id = ?', [completed, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ message: 'تم تحديث المهمة' });
    }
  });
});

// 4. حذف مهمة
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ message: 'تم حذف المهمة' });
    }
  });
});

// 5. الذكاء الاصطناعي لترتيب الأولويات (محاكاة)
app.post('/api/prioritize', (req, res) => {
  db.run(`UPDATE tasks SET priority = ABS(RANDOM() % 5) + 1 WHERE completed = 0`, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ 
        message: '✅ تم تحديث الأولويات بواسطة الذكاء الاصطناعي',
        updatedCount: this.changes 
      });
    }
  });
});

// تشغيل الخادم
app.listen(port, () => {
  console.log(`🚀 الخادم يعمل على: http://localhost:${port}`);
  console.log(`📝 افتح الرابط في المتصفح`);
});