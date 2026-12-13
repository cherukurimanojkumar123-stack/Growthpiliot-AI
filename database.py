import sqlite3

DB_NAME = "growthpilot.db"

def connect():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL, email TEXT, interest TEXT,
            budget REAL DEFAULT 0, enquiry_count INTEGER DEFAULT 1,
            score INTEGER DEFAULT 0, status TEXT DEFAULT 'New'
        )""")
        conn.execute("""CREATE TABLE IF NOT EXISTS followups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lead_id INTEGER, message TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )""")
        conn.execute("""CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT, planned_date TEXT, content TEXT,
            status TEXT DEFAULT 'Planned'
        )""")
        conn.execute("""CREATE TABLE IF NOT EXISTS campaigns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            business TEXT, product TEXT, plan TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )""")

def rows(query, params=()):
    with connect() as conn:
        return [dict(r) for r in conn.execute(query, params).fetchall()]

def add_lead(name, email, interest, budget, enquiry_count, score):
    with connect() as conn:
        conn.execute("INSERT INTO leads(name,email,interest,budget,enquiry_count,score) VALUES(?,?,?,?,?,?)",
                     (name,email,interest,budget,enquiry_count,score))

def get_leads():
    return rows("SELECT * FROM leads ORDER BY id DESC")

def update_lead_status(lead_id, status):
    with connect() as conn:
        conn.execute("UPDATE leads SET status=? WHERE id=?", (status, lead_id))

def add_followup(lead_id, message):
    with connect() as conn:
        conn.execute("INSERT INTO followups(lead_id,message) VALUES(?,?)", (lead_id,message))

def get_followups():
    return rows("SELECT followups.id, leads.name, followups.message, followups.created_at FROM followups LEFT JOIN leads ON leads.id=followups.lead_id ORDER BY followups.id DESC")

def add_post(platform, planned_date, content):
    with connect() as conn:
        conn.execute("INSERT INTO posts(platform,planned_date,content) VALUES(?,?,?)", (platform,planned_date,content))

def get_posts():
    return rows("SELECT * FROM posts ORDER BY planned_date")

def add_campaign(business, product, plan):
    with connect() as conn:
        conn.execute("INSERT INTO campaigns(business,product,plan) VALUES(?,?,?)", (business,product,plan))

def get_campaigns():
    return rows("SELECT * FROM campaigns ORDER BY id DESC")
