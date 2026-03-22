"""Docker entry point script."""

import os
import subprocess
import sys

if __name__ == "__main__":
    # Ensure database is initialized
    os.system("python app/main.py --setup-db")
    
    # Start the application
    subprocess.run(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "0.0.0.0",
            "--port",
            os.getenv("PORT", "8000"),
        ]
    )
