@echo off
setlocal

cd /d C:\Users\Usuario\Desktop\Y-Alerta\frontend

set REACT_NATIVE_PACKAGER_HOSTNAME=192.168.101.2

echo Starting Expo in LAN mode on 192.168.101.2:8081
npx expo start --offline --go --port 8081
