@echo off
rem Export ANT trades, check them and rebuild the campaign pages. Never commits or pushes.
python "%~dp0campaign.py" ant
set RESULT=%ERRORLEVEL%
if not "%1"=="--no-pause" pause
exit /b %RESULT%
