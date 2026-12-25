from datetime import datetime
import secrets
import sqlite3
from flask import Flask, jsonify, render_template_string, request

app = Flask(__name__)
DB_PATH = "qamariya.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS letters (
                id TEXT PRIMARY KEY,
                recipient_name TEXT NOT NULL,
                sender_name TEXT NOT NULL,
                envelope_subtitle TEXT NOT NULL,
                body TEXT NOT NULL,
                theme TEXT DEFAULT 'indigo',
                finale TEXT DEFAULT 'galaxy',
                open_count INTEGER DEFAULT 0,
                reply_message TEXT,
                created_at TEXT NOT NULL
            )
            """
        )


@app.post("/api/letters")
def create_letter():
    data = request.get_json(force=True)
    recipient = (data.get("recipient_name") or "").strip()
    body = (data.get("body") or "").strip()
    if not recipient or len(body) < 10:
        return jsonify({"error": "يرجى كتابة اسم المستلم ورسالة لا تقل عن 10 أحرف"}), 400

    letter_id = "q-" + secrets.token_hex(4)
    now = datetime.utcnow().isoformat()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO letters (id, recipient_name, sender_name, envelope_subtitle, body, theme, finale, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                letter_id,
                recipient,
                (data.get("sender_name") or "مجهول").strip(),
                (data.get("envelope_subtitle") or "رسالة خاصة لك").strip(),
                body,
                data.get("theme", "indigo"),
                data.get("finale", "galaxy"),
                now,
            ),
        )
    return jsonify({"id": letter_id, "share_url": f"/l/{letter_id}"}), 201


@app.get("/api/letters/<letter_id>")
def get_letter(letter_id):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM letters WHERE id = ?", (letter_id,)).fetchone()
        if not row:
            return jsonify({"error": "الرسالة غير موجودة"}), 404
        conn.execute("UPDATE letters SET open_count = open_count + 1 WHERE id = ?", (letter_id,))
    return jsonify(dict(row))


@app.post("/api/letters/<letter_id>/reply")
def reply_letter(letter_id):
    data = request.get_json(force=True)
    msg = (data.get("message") or "").strip()
    if len(msg) < 2:
        return jsonify({"error": "يرجى كتابة رد قصير"}), 400
    with get_db() as conn:
        conn.execute("UPDATE letters SET reply_message = ? WHERE id = ?", (msg, letter_id))
    return jsonify({"status": "saved", "reply_message": msg})


@app.get("/l/<letter_id>")
def view_letter(letter_id):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM letters WHERE id = ?", (letter_id,)).fetchone()
    if not row:
        return "الرسالة غير موجودة", 404
    html = """
    <!doctype html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="utf-8" />
      <title>رسالة إلى {{ letter.recipient_name }}</title>
      <style>
        body { background:#ebe5fb; color:#221d4a; font-family:system-ui,sans-serif; padding:48px 16px; text-align:center; }
        .card { max-width:560px; margin:auto; background:#faf6ee; border:1.5px solid #221d4a; box-shadow:0 6px 0 #221d4a; border-radius:24px; padding:32px; }
        button { background:#362f78; color:#faf6ee; border:none; border-radius:999px; padding:12px 28px; cursor:pointer; font-size:15px; }
        #letter-body { display:none; margin-top:24px; line-height:1.9; white-space:pre-line; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>إلى {{ letter.recipient_name }}</h1>
        <p>{{ letter.envelope_subtitle }}</p>
        <button onclick="document.getElementById('letter-body').style.display='block'; this.style.display='none';">
          اكسر الختم وافتح الرسالة
        </button>
        <div id="letter-body">{{ letter.body }}<br><br>— {{ letter.sender_name }}</div>
      </div>
    </body>
    </html>
    """
    return render_template_string(html, letter=row)


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
