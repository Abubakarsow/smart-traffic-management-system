import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

def get_connection():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        return conn
    except Exception as e:
        print(f"[ERROR] Error connecting to the database: {e}")
        return None

def test_connection():
    print("[INFO] Testing connection to database...")
    conn = get_connection()
    if conn:
        print("[SUCCESS] Successfully connected to the database!")
        conn.close()
    else:
        print("[ERROR] Connection failed.")

if __name__ == "__main__":
    test_connection()
