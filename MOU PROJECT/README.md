# CyberShield 🛡️
### AI-Assisted Website Threat Detection & Secure Browsing Platform

> **International Hackathon 5.0**  
> **Organized by:** Kalaignar Karunanidhi Institute Of Technology (KIT), Coimbatore & ECLearnix EdTech LLC, Wyoming, USA  
> **Domain:** Open Challenge Solutions  
> **Team Name:** Idea Bytes  
> **Team Leader:** Abishek v  

---

## 📌 Project Overview
Many users unknowingly visit suspicious websites containing phishing links, malicious redirects, and drive-by downloads, exposing sensitive personal data like passwords, personal photos, and banking credentials.

**CyberShield** addresses this problem by providing:
1. **Automated URL Threat Analysis**: Classifies incoming website links into **Low**, **Medium**, or **High** risk levels.
2. **Plain-English Warnings**: Translates complex technical risks (DNS entropy, brand spoofing, insecure protocols, credential harvesting patterns) into simple, understandable guidance for ordinary users.
3. **Application-Level Threat Blocking**: Restricts direct browser access to confirmed high-risk websites.
4. **CyberShield SafeView (Isolated Browsing Sandbox)**: A secure, restricted inspection environment where users can safely preview suspicious websites without exposing real cookies, saved passwords, or local files.
5. **Temporary Ephemeral Sessions**: Easily clear session cookies and cached assets with a single click.

---

## 🛠️ Technology Stack
- **Frontend:** HTML5, CSS3 Glassmorphism, Vanilla JavaScript (Fast, reactive, zero external build tools required).
- **Backend:** 
  - `server.py`: Pure Python standard library HTTP & REST server (zero pip dependencies required).
  - `app.py`: Python Flask application with RESTful endpoints.
- **Database:** SQLite (`cybershield.db`) for scan history and audit logging.
- **Threat Engine:** Heuristic URL parser, entropy analyzer (DGA detection), brand typosquatting detector, TLD abuse reputation list, and quarantine DOM sanitizing proxy.

---

## 🚀 How to Run the Project

### Method 1: Instant Browser View (Zero Setup)
Simply double-click or open `index.html` in any web browser (Chrome, Edge, Firefox, Brave). CyberShield includes a built-in client heuristic engine that functions immediately out of the box.

### Method 2: Python Backend Server (Standard Library)
Run the included Python backend (runs on any Python 3.8+ installation without extra packages):
```bash
python server.py
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

### Method 3: Python Flask Application
Install Flask and run:
```bash
pip install -r requirements.txt
python app.py
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

---

## 🧭 System Workflow & Architecture
```
[User enters URL] ➔ [URL Validation] ➔ [Website Reputation Checking] ➔ [AI Risk Analysis]
                                                                              │
               ┌──────────────────────────────┬───────────────────────────────┤
               ▼                              ▼                               ▼
       [Low Risk Level]               [Medium Risk Level]            [High Risk Level]
     Allowed with caution            Warning & Review Prompt       Direct Access Blocked
                                              │                               │
                                              └───────────────┬───────────────┘
                                                              ▼
                                                 [SafeView Isolated Sandbox]
                                                              │
                                                  [Clear Ephemeral Session]
```

---

## 🌟 Key Features & Pages
1. **Threat Scanner Hub:** URL input with animated multi-step heuristic radar analysis.
2. **Interactive Test Presets:** 1-click test buttons for Safe (Wikipedia), Medium Risk (Deals portal), and High Risk (Bank phishing, Brand spoofing, and Raw IP hosts).
3. **Risk Result Card:** Visual risk badge, 0-100% safety gauge, plain-English summary, and detailed factor indicators.
4. **SafeView Sandbox:** Isolated quarantine browser container with Content-Security-Policy disarming scripts, blocking storage, and displaying quarantine headers.
5. **Scan History & Audit Logs:** Interactive SQLite-backed scan history table with risk filters (All, Low, Medium, High) and clear history options.
6. **Threat Radar:** Educational intelligence cards explaining phishing vectors, redirects, and drive-by downloads.
7. **Hackathon & Architecture Page:** Complete presentation reference covering problem statement, novelty, technical feasibility, and future roadmap.
