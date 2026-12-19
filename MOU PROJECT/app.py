"""
CyberShield - AI-Assisted Website Threat Detection & Secure Browsing Platform
Flask Application Implementation
Team: Idea Bytes | Lead: Abishek v
International Hackathon 5.0 (KIT Coimbatore & ECLearnix EdTech LLC)
"""

from flask import Flask, request, jsonify, render_template, send_from_directory
import os
import sqlite3
import json
import re
import math
import urllib.parse
import datetime
import html

app = Flask(__name__, static_folder=".", static_url_path="")
DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cybershield.db")

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            domain TEXT NOT NULL,
            risk_level TEXT NOT NULL,
            safety_score INTEGER NOT NULL,
            threat_type TEXT,
            reasons TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

SAFE_DOMAINS = {
    "google.com", "github.com", "microsoft.com", "wikipedia.org", "apple.com",
    "amazon.com", "stackoverflow.com", "python.org", "kitcbe.ac.in", "mozilla.org",
    "cloudflare.com", "linkedin.com", "youtube.com", "eclearnix.com"
}

SUSPICIOUS_TLDS = {
    "xyz", "top", "buzz", "click", "rest", "surf", "fit", "gq", "cf", "ml", "ga", "tk", "work", "loan"
}

PHISHING_KEYWORDS = [
    "verify-account", "update-payment", "secure-login", "bank-verification",
    "wallet-connect", "claim-reward", "free-giftcard", "urgent-security",
    "paypal-resolution", "crypto-airdrop", "passcode-reset", "suspended-notice"
]

init_db()

def calculate_entropy(text):
    if not text:
        return 0
    entropy = 0
    for x in set(text):
        p_x = float(text.count(x)) / len(text)
        entropy += - p_x * math.log2(p_x)
    return round(entropy, 2)

def analyze_url(target_url):
    target_url = target_url.strip()
    if not target_url.startswith(("http://", "https://")):
        target_url = "https://" + target_url

    parsed = urllib.parse.urlparse(target_url)
    domain = parsed.netloc.lower()
    domain_name = domain.split(":")[0] if ":" in domain else domain
    path = parsed.path.lower()
    query = parsed.query.lower()
    full_str = f"{domain_name}{path}?{query}"

    reasons = []
    threat_types = []
    risk_points = 0

    is_whitelisted = False
    for safe in SAFE_DOMAINS:
        if domain_name == safe or domain_name.endswith("." + safe):
            is_whitelisted = True
            break

    if is_whitelisted:
        risk_points = 2
        reasons.append("Verified trusted organization domain")
        risk_level = "Low"
        safety_score = 98
        threat_types.append("Verified Safe Entity")
    else:
        if parsed.scheme == "http":
            risk_points += 20
            reasons.append("Insecure HTTP connection (traffic is unencrypted and vulnerable to eavesdropping)")
            threat_types.append("Unencrypted Connection")

        ip_pattern = r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$"
        if re.match(ip_pattern, domain_name):
            risk_points += 45
            reasons.append("Host is an explicit IP address rather than a registered domain name (characteristic of malicious phishing servers)")
            threat_types.append("Direct IP Host Phishing Pattern")

        domain_parts = domain_name.split(".")
        if len(domain_parts) > 1:
            tld = domain_parts[-1]
            if tld in SUSPICIOUS_TLDS:
                risk_points += 30
                reasons.append(f"Domain uses high-abuse top-level extension (.{tld}) commonly seen in throwaway scam websites")
                threat_types.append("High-Abuse Domain TLD")

        if len(domain_parts) >= 4:
            risk_points += 25
            reasons.append("Excessive subdomain depth detected, used to hide true domain identity")
            threat_types.append("Subdomain Obfuscation")

        found_keywords = [kw for kw in PHISHING_KEYWORDS if kw in full_str]
        if found_keywords:
            risk_points += min(len(found_keywords) * 25, 50)
            reasons.append(f"High-risk credential harvesting keywords found: {', '.join(found_keywords)}")
            threat_types.append("Credential Harvesting Heuristic Match")

        popular_brands = ["paypal", "google", "apple", "microsoft", "chase", "bankofamerica", "netflix", "amazon", "facebook", "instagram"]
        for brand in popular_brands:
            if brand in domain_name and not domain_name.endswith(f"{brand}.com") and not domain_name.endswith(f"{brand}.org"):
                risk_points += 40
                reasons.append(f"Brand impersonation attempt detected ({brand}) within an untrusted domain name")
                threat_types.append("Brand Impersonation / Typosquatting")
                break

        entropy = calculate_entropy(domain_name)
        if entropy > 4.2 and len(domain_name) > 20:
            risk_points += 20
            reasons.append(f"High algorithmic character randomness (entropy {entropy}) suggesting automated disposable domain")
            threat_types.append("Domain Generation Algorithm (DGA)")

        if len(target_url) > 120:
            risk_points += 15
            reasons.append("Suspiciously long URL payload with nested redirection queries")

        if risk_points < 25:
            risk_level = "Low"
            safety_score = max(80, 100 - risk_points)
            if not reasons:
                reasons.append("No active malicious signatures found across threat engines")
            if not threat_types:
                threat_types.append("Standard Web Entity")
        elif risk_points < 55:
            risk_level = "Medium"
            safety_score = max(40, 100 - risk_points)
            threat_types.append("Suspicious Domain Behavior")
        else:
            risk_level = "High"
            safety_score = max(5, 100 - risk_points)
            threat_types.append("High-Severity Malicious Threat")

    if risk_level == "Low":
        user_summary = "This website appears safe based on our threat intelligence and structure checks. You may proceed normally with standard internet caution."
        action_recommendation = "Allowed to proceed. Standard HTTPS security recommended."
    elif risk_level == "Medium":
        user_summary = "Caution advised! This website exhibits suspicious characteristics (unverified credentials, potential redirect triggers, or unusual domain reputation). Review before submitting any sensitive info."
        action_recommendation = "Review carefully or inspect first using CyberShield Isolated Sandbox."
    else:
        user_summary = "DANGER! This website matches active phishing, brand impersonation, or dangerous exploit patterns. Visiting this site through a regular browser could compromise your passwords, personal photos, or financial details."
        action_recommendation = "Direct browser access BLOCKED by CyberShield. Safe inspection available only via Isolated Sandbox."

    result = {
        "url": target_url,
        "domain": domain_name,
        "risk_level": risk_level,
        "safety_score": safety_score,
        "threat_points": risk_points,
        "threat_types": list(set(threat_types)),
        "reasons": reasons,
        "user_summary": user_summary,
        "action_recommendation": action_recommendation,
        "entropy": calculate_entropy(domain_name),
        "protocol": parsed.scheme.upper(),
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    try:
        conn = sqlite3.connect(DB_FILE)
        c = conn.cursor()
        c.execute('''
            INSERT INTO scan_history (url, domain, risk_level, safety_score, threat_type, reasons)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            target_url,
            domain_name,
            risk_level,
            safety_score,
            ", ".join(result["threat_types"]),
            json.dumps(reasons)
        ))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Database error: {e}")

    return result

@app.route("/")
def index():
    return send_from_directory(".", "index.html")

@app.route("/api/scan", methods=["POST"])
def scan():
    data = request.get_json() or {}
    url = data.get("url", "")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    res = analyze_url(url)
    return jsonify(res)

@app.route("/api/history", methods=["GET"])
def history():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute('SELECT * FROM scan_history ORDER BY id DESC LIMIT 25')
    rows = c.fetchall()
    items = []
    for r in rows:
        try:
            reasons = json.loads(r["reasons"])
        except:
            reasons = [r["reasons"]] if r["reasons"] else []
        items.append({
            "id": r["id"],
            "url": r["url"],
            "domain": r["domain"],
            "risk_level": r["risk_level"],
            "safety_score": r["safety_score"],
            "threat_type": r["threat_type"],
            "reasons": reasons,
            "timestamp": r["timestamp"]
        })
    conn.close()
    return jsonify(items)

@app.route("/api/history/clear", methods=["POST"])
def clear_history():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('DELETE FROM scan_history')
    conn.commit()
    conn.close()
    return jsonify({"status": "cleared"})

@app.route("/api/isolate/preview", methods=["POST"])
def isolate_preview():
    data = request.get_json() or {}
    target_url = data.get("url", "")
    if not target_url.startswith(("http://", "https://")):
        target_url = "https://" + target_url

    parsed = urllib.parse.urlparse(target_url)
    domain = parsed.netloc

    return jsonify({
        "status": "success",
        "url": target_url,
        "domain": domain,
        "headers": {
            "Server": "CyberShield-Quarantine-Host/2.1",
            "Content-Security-Policy": "default-src 'none'; sandbox allow-same-origin; script-src 'none';",
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
            "CyberShield-Session-Status": "ISOLATED-EPHEMERAL"
        },
        "session_id": f"CS-SANDBOX-{os.urandom(4).hex().upper()}",
        "session_start": datetime.datetime.now().strftime("%H:%M:%S")
    })

if __name__ == "__main__":
    init_db()
    app.run(port=5000, debug=True)
