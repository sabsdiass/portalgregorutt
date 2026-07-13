#!/usr/bin/env bash
# TGF-Gregorutt — Dev Launcher

# ─── Colores ──────────────────────────────────────────────────────────────────
R='\033[0;31m'; G='\033[0;32m'; Y='\033[1;33m'
B='\033[0;34m'; C='\033[0;36m'; W='\033[1m'; N='\033[0m'

# ─── Rutas ────────────────────────────────────────────────────────────────────
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOGS="$DIR/logs"
VITE_CACHE="$DIR/apps/web/node_modules/.vite"
API_DIST="$DIR/apps/api/dist"
DB_FILE="$DIR/prisma/dev.db"

PIDS=()

# ─── Limpieza al salir (Ctrl+C) ───────────────────────────────────────────────
cleanup() {
  echo -e "\n${Y}Deteniendo procesos...${N}"
  for pid in "${PIDS[@]+"${PIDS[@]}"}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
  echo -e "${G}Listo.${N}"
  exit 0
}
trap cleanup SIGINT SIGTERM

# ─── Helpers ──────────────────────────────────────────────────────────────────
sep()    { echo -e "\n${B}${W}» $1${N}"; }
ok()     { echo -e "  ${G}✓ $1${N}"; }
info()   { echo -e "  ${C}· $1${N}"; }
err()    { echo -e "  ${R}✗ $1${N}"; }

show_urls() {
  echo ""
  echo -e "  ${W}Web${N}  →  ${C}http://localhost:5173${N}"
  echo -e "  ${W}API${N}  →  ${C}http://localhost:3000/api${N}"
  echo ""
}

pause() {
  echo ""
  read -r -p "  Enter para volver al menú..."
}

# ─── Clean cache ──────────────────────────────────────────────────────────────
clean_vite() {
  sep "Limpiando caché de Vite"
  if [ -d "$VITE_CACHE" ]; then
    rm -rf "$VITE_CACHE"
    ok "node_modules/.vite eliminado"
  else
    info "Sin caché Vite"
  fi
}

clean_dist() {
  if [ -d "$API_DIST" ]; then
    rm -rf "$API_DIST"
    ok "apps/api/dist eliminado"
  fi
}

# ─── Build API ────────────────────────────────────────────────────────────────
build_api() {
  sep "Compilando API (TypeScript)"
  npm --workspace @p001/api run build
  local rc=$?
  [ $rc -ne 0 ] && err "Build fallido (código $rc)" && return 1
  ok "Compilación OK → apps/api/dist/"
}

# ─── Start API en background ──────────────────────────────────────────────────
start_api() {
  local mode="$1"
  sep "Iniciando API"
  if [ ! -d "$API_DIST" ]; then
    err "dist/ no encontrado — compila primero"
    return 1
  fi
  if [ "$mode" = "split" ]; then
    mkdir -p "$LOGS"
    : > "$LOGS/api.log"
    npm --workspace @p001/api run start >> "$LOGS/api.log" 2>&1 &
  else
    npm --workspace @p001/api run start &
  fi
  local pid=$!
  PIDS+=("$pid")
  ok "API corriendo  PID $pid"
}

# ─── Start Web en background ──────────────────────────────────────────────────
start_web() {
  local mode="$1"
  sep "Iniciando Web (Vite)"
  if [ "$mode" = "split" ]; then
    mkdir -p "$LOGS"
    : > "$LOGS/web.log"
    npm --workspace @p001/web run dev >> "$LOGS/web.log" 2>&1 &
  else
    npm --workspace @p001/web run dev &
  fi
  local pid=$!
  PIDS+=("$pid")
  ok "Web corriendo  PID $pid"
}

# ─── Esperar / seguir logs ────────────────────────────────────────────────────
block() {
  local mode="$1"
  show_urls
  if [ "$mode" = "split" ]; then
    echo -e "  ${Y}Logs separados:${N}"
    echo -e "    API  →  $LOGS/api.log"
    echo -e "    Web  →  $LOGS/web.log"
    echo -e "\n  ${Y}Ctrl+C para detener — siguiendo logs...${N}\n"
    # esperar que los procesos escriban antes de hacer tail
    sleep 2
    tail -f "$LOGS/api.log" "$LOGS/web.log"
  else
    echo -e "  ${Y}Ctrl+C para detener${N}\n"
    wait
  fi
}

# ─── Acciones ─────────────────────────────────────────────────────────────────
action_full() {
  local mode="$1"
  build_api || return
  start_api "$mode" || return
  sleep 1
  start_web "$mode"
  block "$mode"
}

action_web_only() {
  local mode="$1"
  start_web "$mode"
  block "$mode"
}

action_api_only() {
  build_api || return
  start_api "combined"
  show_urls
  echo -e "  ${Y}Ctrl+C para detener${N}\n"
  wait
}

action_db_reset() {
  echo ""
  echo -e "  ${R}⚠  Esto borrará dev.db y ejecutará push + seed.${N}"
  read -r -p "  ¿Continuar? [s/N]: " yn
  [[ ! "$yn" =~ ^[sS]$ ]] && echo "Cancelado." && return

  if [ -f "$DB_FILE" ]; then
    rm -f "$DB_FILE"
    ok "dev.db eliminado"
  fi
  [ -f "${DB_FILE}-journal" ] && rm -f "${DB_FILE}-journal"

  sep "db:push"
  npm run db:push

  sep "db:seed"
  npm run db:seed

  ok "Base de datos lista"
}

action_typecheck() {
  sep "Typecheck API"
  npm run typecheck --workspace @p001/api && ok "API OK"

  sep "Typecheck Web"
  npm run typecheck --workspace @p001/web && ok "Web OK"
}

action_build_web() {
  sep "Build Web (producción)"
  npm --workspace @p001/web run build
  ok "Listo → apps/web/dist/"
}

action_show_logs() {
  if [ ! -d "$LOGS" ] || [ -z "$(ls -A "$LOGS" 2>/dev/null)" ]; then
    echo -e "\n  ${C}Sin logs guardados aún (usa opción 2 o 4 primero)${N}"
    return
  fi
  echo -e "\n  ${W}Logs disponibles:${N}"
  ls -lh "$LOGS"
  echo ""
  read -r -p "  ¿Ver qué log? [api/web/ambos]: " which
  case "$which" in
    api)   tail -n 80 "$LOGS/api.log" ;;
    web)   tail -n 80 "$LOGS/web.log" ;;
    ambos) tail -n 40 "$LOGS/api.log" "$LOGS/web.log" ;;
    *)     info "Nada seleccionado" ;;
  esac
}

# ─── Menú ─────────────────────────────────────────────────────────────────────
menu() {
  clear
  echo -e "${W}${B}╔═══════════════════════════════════════════╗${N}"
  echo -e "${W}${B}║    Web · Gregorutt  ·  Dev Launcher       ║${N}"
  echo -e "${W}${B}╚═══════════════════════════════════════════╝${N}"
  echo ""
  echo -e "  ${W}── Servidores ─────────────────────────────────${N}"
  echo -e "   ${G}1${N}  Full  (API + Web)       logs combinados"
  echo -e "   ${G}2${N}  Full  (API + Web)       logs separados"
  echo -e "   ${G}3${N}  Full + clean cache      logs combinados"
  echo -e "   ${G}4${N}  Full + clean cache      logs separados"
  echo -e "   ${G}5${N}  Solo Web"
  echo -e "   ${G}6${N}  Solo Web + clean cache"
  echo -e "   ${G}7${N}  Solo API"
  echo ""
  echo -e "  ${W}── Base de datos ───────────────────────────────${N}"
  echo -e "   ${Y}8${N}  Reset DB  (borra dev.db → push → seed)"
  echo ""
  echo -e "  ${W}── Calidad ─────────────────────────────────────${N}"
  echo -e "   ${C}9${N}  Typecheck  (API + Web)"
  echo -e "  ${C}10${N}  Build Web  (producción)"
  echo ""
  echo -e "  ${W}── Logs ────────────────────────────────────────${N}"
  echo -e "  ${C}11${N}  Ver logs guardados"
  echo ""
  echo -e "   ${R}0${N}  Salir"
  echo ""
  printf "   Opción: "
}

# ─── Loop principal ───────────────────────────────────────────────────────────
cd "$DIR"

while true; do
  PIDS=()
  menu
  read -r opt
  echo ""
  case "$opt" in
    1)  action_full combined ;;
    2)  action_full split ;;
    3)  clean_vite; clean_dist; action_full combined ;;
    4)  clean_vite; clean_dist; action_full split ;;
    5)  action_web_only combined ;;
    6)  clean_vite; action_web_only combined ;;
    7)  action_api_only ;;
    8)  action_db_reset;  pause ;;
    9)  action_typecheck; pause ;;
    10) action_build_web; pause ;;
    11) action_show_logs; pause ;;
    0)  echo -e "${Y}Hasta luego.${N}"; exit 0 ;;
    *)  echo -e "${R}Opción no válida.${N}"; sleep 1 ;;
  esac
done
