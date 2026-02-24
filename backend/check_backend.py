import requests
try:
    print("Checking backend health at http://127.0.0.1:8000/...")
    r = requests.get("http://127.0.0.1:8000/")
    print(f"Status Code: {r.status_code}")
    print(f"Response: {r.json()}")
except Exception as e:
    print(f"Failed to connect: {e}")
