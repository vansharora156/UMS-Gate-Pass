import sys
import os
print(f"CWD: {os.getcwd()}")
print(f"Path: {sys.path}")
try:
    import routers.qr
    print(f"routers.qr file: {routers.qr.__file__}")
except Exception as e:
    print(f"Error importing: {e}")
