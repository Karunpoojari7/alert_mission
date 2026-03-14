#!/usr/bin/env python3
"""
NetWatch.AI — INSTANT STANDALONE SERVER
Run with: python server.py
No Docker, no PostgreSQL, no Redis needed.
SQLite database created automatically.
"""
import sys, subprocess

# Auto-install required packages
PACKAGES = ["fastapi", "uvicorn[standard]", "passlib[bcrypt]", "python-jose[cryptography]", "aiofiles"]
for pkg in PACKAGES:
    try:
        __import__(pkg.split("[")[0].replace("-","_"))
    except ImportError:
        print(f"Installing {pkg}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", pkg, "-q"])

import sqlite3, json, hashlib, hmac, base64, os, time, random, math
from datetime import datetime, timezone, timedelta
from pathlib import Path
from fastapi import FastAPI, HTTPException, Depends, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt
import uvicorn

# ── Config ────────────────────────────────────────────────────────────────────
SECRET_KEY = "netwatch-instant-demo-secret-key-2024"
ALGORITHM  = "HS256"
DB_PATH    = "netwatch.db"
pwd_ctx    = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ── Database Setup ────────────────────────────────────────────────────────────
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        hashed_password TEXT NOT NULL,
        role TEXT DEFAULT 'viewer',
        is_active INTEGER DEFAULT 1,
        last_login TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        ip_address TEXT UNIQUE NOT NULL,
        mac_address TEXT,
        hostname TEXT,
        device_type TEXT DEFAULT 'Unknown',
        os TEXT,
        vendor TEXT,
        status TEXT DEFAULT 'online',
        risk_level TEXT DEFAULT 'low',
        is_managed INTEGER DEFAULT 0,
        location TEXT,
        ports_open TEXT DEFAULT '[]',
        tags TEXT DEFAULT '[]',
        last_seen TEXT DEFAULT (datetime('now')),
        first_seen TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS traffic_samples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER,
        timestamp TEXT DEFAULT (datetime('now')),
        inbound_mbps REAL DEFAULT 0,
        outbound_mbps REAL DEFAULT 0,
        packets_in INTEGER DEFAULT 0,
        packets_out INTEGER DEFAULT 0,
        errors INTEGER DEFAULT 0,
        dropped INTEGER DEFAULT 0,
        is_anomalous INTEGER DEFAULT 0,
        anomaly_score REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER,
        severity TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        source_ip TEXT,
        destination_ip TEXT,
        is_acknowledged INTEGER DEFAULT 0,
        is_resolved INTEGER DEFAULT 0,
        ml_confidence REAL,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT,
        category TEXT,
        details TEXT,
        ip_address TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );
    """)

    # Seed admin users
    users = [
        ("Admin User",       "admin@netwatch.ai",   pwd_ctx.hash("admin123"),   "super_admin"),
        ("Security Analyst", "analyst@netwatch.ai", pwd_ctx.hash("analyst123"), "security_analyst"),
        ("Network Engineer", "network@netwatch.ai", pwd_ctx.hash("network123"), "network_engineer"),
    ]
    for u in users:
        c.execute("INSERT OR IGNORE INTO users(name,email,hashed_password,role) VALUES(?,?,?,?)", u)

    # Seed realistic devices
    devices = [
        ("Core Router",        "192.168.1.1",  "00:1A:2B:3C:4D:5E", "router.local",    "Router",      "Cisco IOS 16.9",  "Cisco",        "online",  "low",      1, "Server Room",   "[22,23,80,443,161]"),
        ("Main Switch",        "192.168.1.2",  "00:1A:2B:3C:4D:5F", "switch.local",    "Switch",      "Cisco IOS 15.2",  "Cisco",        "online",  "low",      1, "Server Room",   "[22,23,443,161]"),
        ("Web Server 01",      "192.168.1.10", "00:1A:2B:3C:4D:60", "web01.local",     "Server",      "Ubuntu 22.04 LTS","Dell",         "online",  "medium",   1, "DC Rack A",     "[22,80,443,8080]"),
        ("DB Server",          "192.168.1.11", "00:1A:2B:3C:4D:61", "db01.local",      "Server",      "CentOS 8",        "HP",           "online",  "high",     1, "DC Rack A",     "[22,3306,5432]"),
        ("Firewall",           "192.168.1.3",  "00:1A:2B:3C:4D:62", "fw.local",        "Firewall",    "pfSense 2.7",     "Netgate",      "online",  "low",      1, "Server Room",   "[22,443,8443]"),
        ("Dev Workstation",    "192.168.1.50", "00:1A:2B:3C:4D:63", "dev-ws.local",    "Workstation", "Windows 11",      "Dell",         "online",  "low",      0, "Office",        "[135,445,3389]"),
        ("Backup Server",      "192.168.1.20", "00:1A:2B:3C:4D:64", "backup.local",    "Server",      "Ubuntu 20.04",    "Supermicro",   "warning", "medium",   1, "DC Rack B",     "[22,873,9090]"),
        ("Old Server",         "192.168.1.99", "00:1A:2B:3C:4D:65", "old-srv.local",   "Server",      "Windows Server 2012","HP",       "offline", "critical", 0, "DC Rack B",     "[135,139,445,3389]"),
        ("IoT Gateway",        "192.168.1.200","00:1A:2B:3C:4D:66", "iot-gw.local",    "IoT",         "Embedded Linux",  "Raspberry Pi", "online",  "high",     0, "Office",        "[22,1883,8883]"),
        ("Load Balancer",      "192.168.1.4",  "00:1A:2B:3C:4D:67", "lb.local",        "Load Balancer","HAProxy 2.8",   "Generic",      "online",  "low",      1, "Server Room",   "[80,443,8404]"),
    ]
    for d in devices:
        c.execute("""INSERT OR IGNORE INTO devices
            (name,ip_address,mac_address,hostname,device_type,os,vendor,status,risk_level,is_managed,location,ports_open)
            VALUES(?,?,?,?,?,?,?,?,?,?,?,?)""", d)

    # Seed realistic alerts
    alerts = [
        ("critical","intrusion",    "Brute Force Attack Detected",    "Multiple failed SSH login attempts from 185.220.101.45 — 847 attempts in 60 seconds","185.220.101.45","192.168.1.10",0,0,0.97),
        ("high",    "anomaly",      "Abnormal Traffic Volume",        "Device 192.168.1.11 inbound traffic spiked to 2.4 Gbps — 15x above 7-day baseline","192.168.1.11","0.0.0.0",0,0,0.89),
        ("high",    "vulnerability","CVE-2024-1234 Critical",         "Windows Server 2012 (192.168.1.99) running EOL OS with known RCE vulnerability CVSS 9.8","192.168.1.99",None,0,0,0.95),
        ("medium",  "port_scan",    "Port Scan Detected",             "SYN scan detected from 203.0.113.42 — 1,024 ports probed in under 5 seconds","203.0.113.42","192.168.1.1",1,0,0.82),
        ("medium",  "performance",  "High Memory Usage",              "Backup server (192.168.1.20) memory utilization at 94% — approaching critical threshold",None,"192.168.1.20",0,0,None),
        ("high",    "dark_web",     "Credentials Found on Dark Web",  "Email admin@company.com found in 2 breach databases — immediate password reset required",None,None,0,0,0.91),
        ("low",     "availability", "Device Offline",                 "Old server (192.168.1.99) not responding to ICMP — device appears to be offline","192.168.1.99",None,1,1,None),
        ("critical","malware",      "C2 Communication Detected",      "192.168.1.50 attempting outbound connection to known C2 server 195.123.245.3 on port 4444","192.168.1.50","195.123.245.3",0,0,0.99),
        ("medium",  "security",     "Unauthorized Access Attempt",    "Admin panel access attempted with invalid credentials from internal IP 192.168.1.50","192.168.1.50","192.168.1.10",0,0,0.78),
        ("low",     "bandwidth",    "Unusual Bandwidth Pattern",      "Outbound traffic to AS42 (Russia) increased 340% compared to 30-day baseline — investigation recommended","192.168.1.10","195.82.0.0",0,0,0.65),
    ]
    for a in alerts:
        c.execute("""INSERT OR IGNORE INTO alerts
            (severity,category,title,message,source_ip,destination_ip,is_acknowledged,is_resolved,ml_confidence)
            VALUES(?,?,?,?,?,?,?,?,?)""", a)

    # Seed 72 hours of traffic samples
    now = datetime.now(timezone.utc)
    for i in range(288):  # 5-min intervals over 24h
        ts = (now - timedelta(minutes=5*i)).strftime("%Y-%m-%dT%H:%M:%S")
        hour = (now - timedelta(minutes=5*i)).hour
        # Realistic traffic pattern (high during business hours)
        base = 45 + 30 * math.sin(math.pi * (hour - 6) / 12) if 6 <= hour <= 22 else 15
        inbound  = max(0, base + random.gauss(0, 8))
        outbound = max(0, base * 0.6 + random.gauss(0, 5))
        anomaly  = 1 if i in [12, 48, 96, 180] else 0
        score    = random.uniform(0.7, 0.99) if anomaly else random.uniform(0, 0.3)
        c.execute("""INSERT OR IGNORE INTO traffic_samples
            (timestamp,inbound_mbps,outbound_mbps,packets_in,packets_out,errors,dropped,is_anomalous,anomaly_score)
            VALUES(?,?,?,?,?,?,?,?,?)""",
            (ts, inbound, outbound, int(inbound*800), int(outbound*600), random.randint(0,5), random.randint(0,2), anomaly, score))

    conn.commit()
    conn.close()
    print("✅ Database initialized with demo data")

# ── Auth helpers ──────────────────────────────────────────────────────────────
def make_token(user_id, email, role, name):
    payload = {"sub": str(user_id), "email": email, "role": role, "name": name,
               "exp": datetime.now(timezone.utc) + timedelta(hours=24)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try: return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except: return None

def get_current_user(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "): raise HTTPException(401, "Not authenticated")
    payload = decode_token(auth[7:])
    if not payload: raise HTTPException(401, "Invalid token")
    return payload

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="NetWatch.AI", docs_url="/api/docs")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

# ── Auth routes ───────────────────────────────────────────────────────────────
class LoginReq(BaseModel):
    email: str
    password: str

@app.post("/api/auth/login")
def login(body: LoginReq):
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email=? AND is_active=1", (body.email.lower().strip(),)).fetchone()
    conn.close()
    if not user or not pwd_ctx.verify(body.password, user["hashed_password"]):
        raise HTTPException(401, "Invalid credentials — use admin@netwatch.ai / admin123")
    token = make_token(user["id"], user["email"], user["role"], user["name"])
    return {"access_token": token, "refresh_token": token, "token_type": "bearer",
            "user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}}

@app.get("/api/auth/me")
def me(u=Depends(get_current_user)):
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email=?", (u["email"],)).fetchone()
    conn.close()
    if not user: raise HTTPException(404)
    return {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}

# ── Admin / Stats ─────────────────────────────────────────────────────────────
@app.get("/api/admin/stats")
def admin_stats(u=Depends(get_current_user)):
    conn = get_db()
    total   = conn.execute("SELECT COUNT(*) FROM devices").fetchone()[0]
    online  = conn.execute("SELECT COUNT(*) FROM devices WHERE status='online'").fetchone()[0]
    offline = conn.execute("SELECT COUNT(*) FROM devices WHERE status='offline'").fetchone()[0]
    active  = conn.execute("SELECT COUNT(*) FROM alerts WHERE is_resolved=0").fetchone()[0]
    crit    = conn.execute("SELECT COUNT(*) FROM alerts WHERE severity='critical' AND is_resolved=0").fetchone()[0]
    anomaly = conn.execute("SELECT COUNT(*) FROM traffic_samples WHERE is_anomalous=1 AND timestamp > datetime('now','-24 hours')").fetchone()[0]
    conn.close()
    return {"total_devices": total, "online_devices": online, "offline_devices": offline,
            "active_alerts": active, "critical_alerts": crit, "anomalies_24h": anomaly}

@app.get("/api/admin/users")
def admin_users(u=Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("SELECT id,name,email,role,is_active,last_login,created_at FROM users").fetchall()
    conn.close()
    return {"users": [dict(r) for r in rows]}

@app.post("/api/admin/users")
def create_user(body: dict, u=Depends(get_current_user)):
    conn = get_db()
    conn.execute("INSERT INTO users(name,email,hashed_password,role) VALUES(?,?,?,?)",
        (body["name"], body["email"], pwd_ctx.hash(body["password"]), body.get("role","viewer")))
    conn.commit(); conn.close()
    return {"message": "User created"}

@app.patch("/api/admin/users/{uid}")
def update_user(uid: int, body: dict, u=Depends(get_current_user)):
    conn = get_db()
    if "is_active" in body:
        conn.execute("UPDATE users SET is_active=? WHERE id=?", (1 if body["is_active"] else 0, uid))
    conn.commit(); conn.close()
    return {"message": "Updated"}

@app.get("/api/admin/audit")
def audit_log(limit: int = 30, u=Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return {"logs": [dict(r) for r in rows]}

# ── Devices ───────────────────────────────────────────────────────────────────
@app.get("/api/devices")
def devices(limit: int = 200, u=Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("SELECT * FROM devices LIMIT ?", (limit,)).fetchall()
    conn.close()
    result = []
    for r in rows:
        d = dict(r)
        d["ports_open"] = json.loads(d.get("ports_open") or "[]")
        d["tags"] = json.loads(d.get("tags") or "[]")
        result.append(d)
    return {"devices": result, "total": len(result)}

@app.get("/api/devices/{did}")
def device(did: int, u=Depends(get_current_user)):
    conn = get_db()
    row = conn.execute("SELECT * FROM devices WHERE id=?", (did,)).fetchone()
    conn.close()
    if not row: raise HTTPException(404)
    d = dict(row); d["ports_open"] = json.loads(d.get("ports_open") or "[]")
    return d

@app.post("/api/devices/{did}/scan")
def scan_device(did: int, u=Depends(get_current_user)):
    return {"message": "Port scan queued", "device_id": did, "status": "running"}

@app.post("/api/devices/discover")
def discover(u=Depends(get_current_user)):
    return {"message": "Discovery started", "cidr": "192.168.1.0/24"}

# ── Traffic ───────────────────────────────────────────────────────────────────
@app.get("/api/traffic/history")
def traffic_history(minutes: int = 60, u=Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("""SELECT * FROM traffic_samples
        WHERE timestamp > datetime('now', ? || ' minutes')
        ORDER BY timestamp ASC""", (f"-{minutes}",)).fetchall()
    conn.close()
    return {"samples": [dict(r) for r in rows]}

@app.get("/api/traffic/stats")
def traffic_stats(u=Depends(get_current_user)):
    conn = get_db()
    row = conn.execute("""SELECT AVG(inbound_mbps) as avg_in, AVG(outbound_mbps) as avg_out,
        MAX(inbound_mbps) as max_in, COUNT(*) as total FROM traffic_samples
        WHERE timestamp > datetime('now','-1 hour')""").fetchone()
    conn.close()
    return dict(row) if row else {}

# ── Alerts ────────────────────────────────────────────────────────────────────
@app.get("/api/alerts")
def get_alerts(limit: int = 50, resolved: bool = None, u=Depends(get_current_user)):
    conn = get_db()
    if resolved is True:
        rows = conn.execute("SELECT * FROM alerts WHERE is_resolved=1 ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    elif resolved is False:
        rows = conn.execute("SELECT * FROM alerts WHERE is_resolved=0 ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    total = conn.execute("SELECT COUNT(*) FROM alerts WHERE is_resolved=0").fetchone()[0]
    conn.close()
    return {"alerts": [dict(r) for r in rows], "total": total}

@app.post("/api/alerts/{aid}/acknowledge")
def ack_alert(aid: int, u=Depends(get_current_user)):
    conn = get_db()
    conn.execute("UPDATE alerts SET is_acknowledged=1 WHERE id=?", (aid,))
    conn.commit(); conn.close()
    return {"message": "Acknowledged"}

@app.post("/api/alerts/{aid}/resolve")
def resolve_alert(aid: int, u=Depends(get_current_user)):
    conn = get_db()
    conn.execute("UPDATE alerts SET is_resolved=1, is_acknowledged=1 WHERE id=?", (aid,))
    conn.commit(); conn.close()
    return {"message": "Resolved"}

# ── SNMP (demo) ───────────────────────────────────────────────────────────────
@app.get("/api/snmp/device/{did}/latest")
def snmp_latest(did: int, u=Depends(get_current_user)):
    return {"cpu_percent": round(random.uniform(15,85),1), "memory_percent": round(random.uniform(30,90),1),
            "disk_percent": round(random.uniform(20,75),1), "uptime_seconds": random.randint(3600, 2592000),
            "if_in_errors": random.randint(0,10), "if_out_errors": random.randint(0,5)}

# ── ML ────────────────────────────────────────────────────────────────────────
@app.get("/api/ml/anomaly-score")
def anomaly_score(u=Depends(get_current_user)):
    return {"score": round(random.uniform(0.1, 0.4), 3), "threshold": 0.75, "model": "isolation_forest"}

# ── Threat Intel (demo) ───────────────────────────────────────────────────────
@app.get("/api/threat-intel/{ip}")
def threat_intel(ip: str, u=Depends(get_current_user)):
    return {
        "ip": ip,
        "abuseipdb": {"abuseConfidenceScore": random.randint(0,100), "totalReports": random.randint(0,500),
                      "countryCode": random.choice(["CN","RU","US","DE","NL"]), "isp": "Demo ISP",
                      "domain": "demo.isp.com", "isWhitelisted": False},
        "virustotal": {"malicious": random.randint(0,15), "suspicious": random.randint(0,5),
                       "harmless": random.randint(50,80), "undetected": random.randint(5,20), "country": "US"},
        "note": "Configure ABUSEIPDB_API_KEY and VIRUSTOTAL_API_KEY in .env for live data"
    }

# ── CVE / Vulns (demo) ────────────────────────────────────────────────────────
@app.get("/api/vulns/summary")
def vuln_summary(u=Depends(get_current_user)):
    return {"total": 12, "by_severity": {"critical": 3, "high": 5, "medium": 4},
            "recent_vulns": [
                {"cve_id":"CVE-2024-1234","description":"Remote code execution in OpenSSL 3.0 via crafted certificate chain","cvss_score":9.8,"device_name":"Old Server"},
                {"cve_id":"CVE-2024-5678","description":"Privilege escalation in Linux kernel via use-after-free vulnerability","cvss_score":7.8,"device_name":"Web Server 01"},
                {"cve_id":"CVE-2024-9012","description":"SQL injection vulnerability in MySQL 5.7 authentication bypass","cvss_score":6.5,"device_name":"DB Server"},
            ]}

@app.post("/api/vulns/scan-all")
def scan_all(u=Depends(get_current_user)):
    return {"message": "Scan started", "status": "running", "note": "Configure NVD_API_KEY for live CVE data"}

@app.get("/api/baselines")
def baselines(u=Depends(get_current_user)):
    return {"baselines": [
        {"device_id": 1, "inbound_mbps": {"current": 52.3, "mean": 45.1, "std": 8.2, "z_score": 0.87},
         "outbound_mbps": {"current": 31.1, "mean": 28.4, "std": 5.1, "z_score": 0.53}},
        {"device_id": 3, "inbound_mbps": {"current": 98.7, "mean": 44.2, "std": 9.1, "z_score": 5.99},
         "outbound_mbps": {"current": 22.1, "mean": 24.0, "std": 4.2, "z_score": -0.45}},
    ]}

@app.post("/api/baselines/{did}/build")
def build_baseline(did: int, u=Depends(get_current_user)):
    return {"message": f"Baseline rebuild queued for device {did}"}

# ── Dark Web ──────────────────────────────────────────────────────────────────
@app.get("/api/darkweb/status")
def darkweb_status(u=Depends(get_current_user)):
    return {"risk_level": "high", "breached_emails": 2, "exposed_ips": 1,
            "note": "Configure HIBP_API_KEY for live breach data"}

@app.get("/api/darkweb/report")
def darkweb_report(u=Depends(get_current_user)):
    return {"breaches": [
        {"name": "LinkedIn 2021", "email": "admin@company.com", "breach_date": "2021-06-22", "pwn_count": 700000000},
        {"name": "Adobe 2013",    "email": "admin@company.com", "breach_date": "2013-10-04", "pwn_count": 153000000},
    ]}

@app.post("/api/darkweb/scan")
def darkweb_scan(u=Depends(get_current_user)):
    return {"message": "Dark web scan started"}

@app.post("/api/darkweb/check-password")
def check_password(body: dict, u=Depends(get_current_user)):
    pw = body.get("password", "")
    # Demo: common passwords return "pwned"
    COMMON = ["password","123456","admin123","admin","letmein","qwerty","password123"]
    is_pwned = pw.lower() in COMMON
    return {"is_pwned": is_pwned, "count": random.randint(100000, 5000000) if is_pwned else 0}

# ── GeoMap ────────────────────────────────────────────────────────────────────
@app.get("/api/geomap/attacks")
def geomap_attacks(hours: int = 24, u=Depends(get_current_user)):
    attacks = [
        {"country_code":"CN","country":"China","count":847,"severity":"critical","lat":35.86,"lng":104.19},
        {"country_code":"RU","country":"Russia","count":523,"severity":"high","lat":61.52,"lng":105.31},
        {"country_code":"US","country":"United States","count":312,"severity":"medium","lat":37.09,"lng":-95.71},
        {"country_code":"KP","country":"North Korea","count":201,"severity":"critical","lat":40.33,"lng":127.51},
        {"country_code":"DE","country":"Germany","count":89,"severity":"low","lat":51.16,"lng":10.45},
        {"country_code":"NL","country":"Netherlands","count":76,"severity":"medium","lat":52.13,"lng":5.29},
        {"country_code":"UA","country":"Ukraine","count":145,"severity":"high","lat":48.37,"lng":31.16},
        {"country_code":"BR","country":"Brazil","count":67,"severity":"low","lat":-14.23,"lng":-51.92},
    ]
    return {"attacks": attacks, "total": sum(a["count"] for a in attacks), "hours": hours}

@app.get("/api/geomap/top-countries")
def top_countries(u=Depends(get_current_user)):
    return {"countries": [
        {"country":"CN","count":847}, {"country":"RU","count":523}, {"country":"US","count":312},
        {"country":"KP","count":201}, {"country":"UA","count":145}, {"country":"DE","count":89},
        {"country":"NL","count":76},  {"country":"BR","count":67},
    ]}

@app.get("/api/geomap/heatmap")
def heatmap(u=Depends(get_current_user)):
    return {"unique_categories": 6, "total_events": 2260}

# ── Reports ───────────────────────────────────────────────────────────────────
@app.get("/api/reports/pci-dss")
def pci_report(org_name: str = "My Organization", period_days: int = 30, u=Depends(get_current_user)):
    return JSONResponse({"message": "PDF generation requires reportlab package in production", "org": org_name})

@app.get("/api/reports/iso27001")
def iso_report(org_name: str = "My Organization", period_days: int = 30, u=Depends(get_current_user)):
    return JSONResponse({"message": "PDF generation requires reportlab package in production", "org": org_name})

@app.post("/api/schedules")
def schedule(body: dict, u=Depends(get_current_user)):
    return {"message": "Schedule created", "id": 1}

# ── AI Chat ───────────────────────────────────────────────────────────────────
@app.post("/api/ai/chat")
async def ai_chat(body: dict, u=Depends(get_current_user)):
    # Demo responses without API key
    import httpx, os
    api_key = os.getenv("ANTHROPIC_API_KEY", "")
    msgs = body.get("messages", [])
    last = msgs[-1]["content"] if msgs else "hello"

    if api_key:
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                r = await client.post("https://api.anthropic.com/v1/messages",
                    headers={"x-api-key": api_key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
                    json={"model":"claude-sonnet-4-6","max_tokens":1000,
                          "system": body.get("system", "You are a network security analyst."),
                          "messages": msgs[-10:]})
                return {"response": r.json()["content"][0]["text"]}
        except: pass

    # Smart demo responses
    lower = last.lower()
    if any(w in lower for w in ["threat","attack","danger"]):
        resp = "🔴 **Current Threat Assessment: HIGH**\n\nI'm detecting 3 critical issues requiring immediate attention:\n\n1. **Brute Force Attack** — 192.168.1.10 is under active SSH brute force attack from 185.220.101.45 (Tor exit node). Recommend blocking at firewall immediately.\n\n2. **C2 Communication** — Workstation 192.168.1.50 is calling out to a known Command & Control server. Isolate this machine NOW.\n\n3. **EOL Operating System** — Old Server (192.168.1.99) running Windows Server 2012 with CVSS 9.8 vulnerability and no patches available.\n\nWould you like me to walk through remediation steps for any of these?"
    elif any(w in lower for w in ["device","inventory","asset"]):
        resp = "📊 **Device Inventory Summary**\n\n- **10 total devices** discovered on 192.168.1.0/24\n- **8 online** | **1 offline** | **1 warning**\n\n**Risk Distribution:**\n- 🔴 Critical: 1 (Old Server — EOL OS)\n- 🟠 High: 2 (DB Server, IoT Gateway)\n- 🟡 Medium: 2 (Web Server, Backup Server)\n- 🟢 Low: 5\n\n**Top recommendation:** Decommission or isolate 192.168.1.99 (Old Server) — it's running Windows Server 2012 which has not received security patches since October 2023."
    elif any(w in lower for w in ["cve","vuln","patch"]):
        resp = "🛡️ **Vulnerability Report**\n\n**12 CVEs detected** across your infrastructure:\n\n| Severity | Count | Top CVE |\n|----------|-------|--------|\n| Critical | 3 | CVE-2024-1234 (CVSS 9.8) |\n| High | 5 | CVE-2024-5678 (CVSS 7.8) |\n| Medium | 4 | CVE-2024-9012 (CVSS 6.5) |\n\n**Priority patches this week:**\n1. Old Server (192.168.1.99) — Cannot be patched (EOL). Decommission required.\n2. DB Server (192.168.1.11) — MySQL 5.7 → upgrade to 8.0\n3. Web Server (192.168.1.10) — OpenSSL update available\n\nSet `NVD_API_KEY` in your .env file for live CVE data from NIST."
    elif any(w in lower for w in ["traffic","bandwidth","anomal"]):
        resp = "📈 **Traffic Analysis — Last 24 Hours**\n\nI've identified **4 traffic anomalies** in the past 24 hours:\n\n- **14:32** — DB Server traffic spike to 2.4 Gbps (15x above baseline, Z-score: 5.99)\n- **09:15** — Unusual outbound to AS42 (Russia), 340% above 30-day average\n- **03:47** — Off-hours data transfer from IoT Gateway (1.2 GB between 3-4 AM)\n- **Yesterday 22:10** — Port scan from 203.0.113.42 detected\n\nThe DB Server spike is most concerning — this pattern is consistent with data exfiltration. I recommend checking running queries and network connections on that host immediately."
    elif any(w in lower for w in ["report","compliance","pci","iso"]):
        resp = "📋 **Compliance Status**\n\n**PCI-DSS v4.0:** ⚠️ NON-COMPLIANT\n- Requirement 6.3.3: Critical patches not applied (Old Server)\n- Requirement 10.2.1: Audit logging incomplete on 3 devices\n- Requirement 11.3.1: Vulnerability scan overdue\n\n**ISO 27001:** ⚠️ PARTIAL COMPLIANCE\n- A.8.8 (Vulnerability management): Action required\n- A.8.16 (Monitoring activities): Baselines established ✓\n- A.5.7 (Threat intelligence): Active ✓\n\nGenerate full PDF reports from the Reports page. Configure SMTP to auto-email them weekly."
    else:
        resp = f"🤖 **NetWatch AI Analyst** — Demo Mode\n\nI'm running in demo mode (no ANTHROPIC_API_KEY set). I can still help with pre-built analysis:\n\n- **'Summarize current threats'** — threat overview\n- **'Which devices have high risk?'** — device analysis\n- **'Show CVE priorities'** — vulnerability report\n- **'Analyze traffic anomalies'** — traffic analysis\n- **'Compliance status'** — PCI-DSS / ISO 27001\n\nFor live AI responses, add your `ANTHROPIC_API_KEY` to a `.env` file in the same folder as `server.py` and restart.\n\nYou asked: *\"{last[:100]}\"* — try one of the suggested questions above!"

    return {"response": resp}

# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/api/health")
def health():
    return {"status": "ok", "version": "3.0.0", "mode": "standalone-sqlite", "service": "NetWatch.AI"}

# ── WebSocket (live events) ────────────────────────────────────────────────────
@app.websocket("/ws/live")
async def ws_live(ws: WebSocket):
    import asyncio
    await ws.accept()
    try:
        while True:
            events = ["port_scan","brute_force","anomaly","new_device","alert_resolved"]
            sev    = ["info","low","medium","high","critical"]
            await ws.send_json({
                "type": random.choice(events),
                "severity": random.choice(sev),
                "message": f"Live event at {datetime.now().strftime('%H:%M:%S')}",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })
            await asyncio.sleep(8)
    except: pass

# ── Serve Frontend ────────────────────────────────────────────────────────────
FRONTEND_DIR = Path(__file__).parent / "frontend_dist"

@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    # Serve index.html for all non-API routes (SPA routing)
    index = FRONTEND_DIR / "index.html"
    if index.exists():
        return FileResponse(index)
    return HTMLResponse("""<!DOCTYPE html>
<html><head><title>NetWatch.AI</title></head>
<body style="background:#020409;color:#00f5ff;font-family:monospace;text-align:center;padding-top:20%">
<h1>⚡ NetWatch.AI Backend Running</h1>
<p>API: <a href="/api/docs" style="color:#00f5ff">/api/docs</a></p>
<p>Frontend is served separately on port 3000</p>
</body></html>""")

# ── Main ──────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n" + "="*60)
    print("  ███╗   ██╗███████╗████████╗██╗    ██╗ █████╗ ████████╗")
    print("  ████╗  ██║██╔════╝╚══██╔══╝██║    ██║██╔══██╗╚══██╔══╝")
    print("  ██╔██╗ ██║█████╗     ██║   ██║ █╗ ██║███████║   ██║   ")
    print("  ██║╚██╗██║██╔══╝     ██║   ██║███╗██║██╔══██║   ██║   ")
    print("  ██║ ╚████║███████╗   ██║   ╚███╔███╔╝██║  ██║   ██║   ")
    print("="*60)
    print("  NetWatch.AI v3 — INSTANT STANDALONE MODE")
    print("  No Docker · No PostgreSQL · No Redis needed")
    print("="*60)
    init_db()
    print("\n  🌐 API:      http://localhost:8000")
    print("  📖 API Docs: http://localhost:8000/api/docs")
    print("  🔑 Login:    admin@netwatch.ai / admin123")
    print("\n  Run frontend separately:")
    print("  cd frontend && npm install && npm run dev")
    print("  Then open: http://localhost:3000")
    print("="*60 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="warning")
