#!/usr/bin/env bash
# FR-007: run against a real container. Needs Docker and curl. Exits non-zero on any failure.
set -u
TAG="${TODO_TAG:-smoke}"
PORT="${PORT:-18080}"
NAME="todo-smoke-$$"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }

docker build -q -t "todo-demo:$TAG" . >/dev/null || { echo "FAIL build"; exit 1; }
docker run -d --rm --name "$NAME" -p "$PORT:8080" --read-only --tmpfs /tmp --cap-drop ALL \
  --security-opt no-new-privileges:true "todo-demo:$TAG" >/dev/null || { echo "FAIL run"; exit 1; }
trap 'docker stop "$NAME" >/dev/null 2>&1' EXIT

for i in $(seq 1 20); do curl -fs "http://127.0.0.1:$PORT/healthz" >/dev/null 2>&1 && break; sleep 0.5; done

code() { curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT$1"; }
[ "$(code /)" = 200 ]            && ok "GET / is 200"                || bad "GET / is 200"
[ "$(code /todo.js)" = 200 ]     && ok "GET /todo.js is 200"         || bad "GET /todo.js is 200"
[ "$(code /INTENT.md)" = 404 ]   && ok "GET /INTENT.md is 404"       || bad "GET /INTENT.md is 404"
[ "$(code /.git/config)" = 404 ] && ok "GET /.git/config is 404"    || bad "GET /.git/config is 404"
H="$(curl -sI "http://127.0.0.1:$PORT/")"
echo "$H" | grep -qi '^content-security-policy:'   && ok "CSP header present"     || bad "CSP header present"
echo "$H" | grep -qi '^x-content-type-options: nosniff' && ok "nosniff present"   || bad "nosniff present"
[ "$(docker run --rm --entrypoint id "todo-demo:$TAG" -u)" != 0 ] && ok "runs as non-root" || bad "runs as non-root"
for i in $(seq 1 20); do
  s="$(docker inspect -f '{{.State.Health.Status}}' "$NAME" 2>/dev/null)"; [ "$s" = healthy ] && break; sleep 2
done
[ "${s:-}" = healthy ] && ok "container reports healthy" || bad "container reports healthy (got: ${s:-none})"
exit $fail
