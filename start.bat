@echo off
title HERPATH server
cd /d "%~dp0"
if not exist server.py (echo Extract the whole ZIP first. & pause & exit /b 1)
set "PY="
py -3 -c "import sys;sys.exit(sys.version_info<(3,10))" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys;sys.exit(sys.version_info<(3,10))" >nul 2>&1 && set "PY=python"
if not defined PY (echo Install Python 3.10 or newer from https://www.python.org/downloads/ and tick "Add to PATH". & pause & exit /b 1)
%PY% -c "import google.genai, dotenv" >nul 2>&1 || %PY% -m pip install "google-genai>=1.0" "python-dotenv>=1.0"
%PY% -c "import google.genai, dotenv" >nul 2>&1 || (echo Could not install the AI packages. Read the pip error above. & pause & exit /b 1)
if not exist .env (copy .env.example .env >nul & echo Paste your key after GEMINI_API_KEY= , save, close Notepad. & start /wait notepad .env)
echo Local address: http://localhost:8000  (the server prints the exact one below)
%PY% server.py --open
echo The server stopped. Read the message above.
pause
