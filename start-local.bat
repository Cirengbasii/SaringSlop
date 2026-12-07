@echo off
title SaringSlop Local Studio
echo Starting SaringSlop Local Studio on http://127.0.0.1:3000 ...
if not exist node_modules (
  echo Installing dependencies first...
  call npm install
)
start "" http://127.0.0.1:3000
node bin/saringslop.mjs
