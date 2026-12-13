@echo off
cd /d "%~dp0"
title Ventora
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
