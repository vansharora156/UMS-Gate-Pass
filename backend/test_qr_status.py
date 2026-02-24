import requests

def test_access():
    # 1. Login
    login_url = "http://127.0.0.1:8000/auth/login"
    login_data = {
        "username": "faculty@test.com",
        "password": "password123" # Assuming this is the password set earlier
    }
    
    print(f"Logging in as {login_data['username']}...")
    try:
        r = requests.post(login_url, data=login_data)
        if r.status_code != 200:
            print(f"Login failed: {r.status_code} {r.text}")
            # Try a different password if that failed?
            # Assuming 'password' based on seed data usually used.
            return
            
        token = r.json()["access_token"]
        print("Login successful. Got token.")
        
        # 2. Access QR
        headers = {"Authorization": f"Bearer {token}"}
        pass_id = 5 # From screenshot
        qr_url = f"http://127.0.0.1:8000/qr/generate/{pass_id}"
        
        print(f"Requesting QR for pass {pass_id}...")
        r_qr = requests.post(qr_url, headers=headers)
        
        print(f"Status: {r_qr.status_code}")
        print(f"Response: {r_qr.text}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_access()
