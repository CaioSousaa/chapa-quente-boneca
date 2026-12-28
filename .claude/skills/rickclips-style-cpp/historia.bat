@echo off
rem historia.bat : um comando para tudo, no Windows. Mesmos comandos do historia.sh:
rem   verificar ^| nova PASTA [--de simples^|otis^|emus] ^| voz PASTA GRAVACAO ^| som PASTA ^| medir PASTA
rem   prova PASTA CENA:quadro,quadro ^| rascunho PASTA ^| final PASTA [--so CENA]
setlocal enabledelayedexpansion
chcp 65001 >nul
set "A=%~dp0"
if "%CXX%"=="" set "CXX=g++"
where %CXX% >nul 2>nul || set "CXX=clang++"
if "%~1"=="" goto ajuda
if /i "%~1"=="verificar" goto verificar
if /i "%~1"=="nova" goto nova
set "P=%~2"
if "%P%"=="" echo ERRO: falta a pasta da historia& exit /b 1
if not exist "%P%\historia.cpp" echo ERRO: nao achei "%P%\historia.cpp"& exit /b 1
if not exist "%P%\_obra" mkdir "%P%\_obra"
set "B=%P%\_obra\filme.exe"
set "FAZ=1"
if exist "%B%" powershell -NoProfile -Command "$b=(Get-Item -LiteralPath $env:B).LastWriteTime; $n=Get-ChildItem -LiteralPath $env:P,(Join-Path $env:A 'cpp') -File | Where-Object {$_.Extension -in '.hpp','.cpp' -and $_.LastWriteTime -gt $b}; if($n){exit 1}else{exit 0}" && set "FAZ=0"
if "%FAZ%"=="1" (
  echo    compilando...
  %CXX% -std=c++20 -O3 -march=native -ffp-contract=fast -fno-math-errno -pthread -static -I "%A%cpp" "%P%\historia.cpp" -o "%B%" || exit /b 1
)
set "SKILL=%A%."
"%B%" %*
exit /b %errorlevel%
:verificar
where %CXX% >nul 2>nul && (echo ok     compilador de C++) || (echo FALTA  compilador de C++  -^>  winget install BrechtSanders.WinLibs.POSIX.UCRT)
where ffmpeg >nul 2>nul && (echo ok     FFmpeg) || (echo FALTA  FFmpeg  -^>  winget install Gyan.FFmpeg)
where whisper-cli >nul 2>nul && (echo ok     whisper.cpp) || (echo aviso  whisper.cpp nao esta instalado. E opcional: so confere se a fala bate com o roteiro)
exit /b 0
:nova
set "P=%~2"
set "M=simples"
if /i "%~3"=="--de" set "M=%~4"
if "%P%"=="" echo ERRO: diga o nome da pasta& exit /b 1
if exist "%P%" echo ERRO: "%P%" ja existe& exit /b 1
if not exist "%A%modelos\%M%" echo ERRO: nao existe o modelo %M%. Tem: simples, otis, emus& exit /b 1
xcopy /e /i /q "%A%modelos\%M%" "%P%" >nul && echo criada: %P%
exit /b 0
:ajuda
findstr /b /c:"rem " "%~f0"
exit /b 0
