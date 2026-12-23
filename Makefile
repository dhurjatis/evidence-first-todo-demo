E := node .specify/extensions/evidence/scripts/evidence.js
.PHONY: test mutate pack1 pack2 deploy-check smoke ui up down
test:          ; node --test && node check.js
mutate:        ; $(E) mutate --src todo.js --tests todo.test.js --mutations mutations.json --allow "parse accepts non-array"
pack1:         ; $(E) pack --config specs/001-todo-app/evidence.config.json
pack2:         ; $(E) pack --config specs/002-docker-deploy/evidence.config.json
deploy-check:  ; node deploy/check-deploy.js
smoke:         ; bash deploy/smoke.sh
ui:            ; python3 ui/ui_check.py
up:            ; docker compose up -d --build
down:          ; docker compose down
