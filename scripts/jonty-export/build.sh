#!/usr/bin/env bash
# Rebuilds jonty-export/ from the current React site.
# Needs: npm install done, Playwright + Chromium available (set PW_NODE_MODULES to the folder holding node_modules/playwright).
set -euo pipefail
cd "$(dirname "$0")/../.."
# Closed FAQ answers must exist in the HTML, so the accordion is force-mounted for this build only.
cp src/components/ui/accordion.tsx /tmp/accordion.tsx.bak
python3 - <<'PY'
p='src/components/ui/accordion.tsx'; t=open(p).read()
if 'forceMount' not in t:
    t=t.replace('<AccordionPrimitive.Content\n    ref={ref}', '<AccordionPrimitive.Content\n    ref={ref}\n    forceMount', 1)
open(p,'w').write(t)
PY
npx vite build
cp /tmp/accordion.tsx.bak src/components/ui/accordion.tsx
npx vite preview --host 127.0.0.1 --port 4173 & PREVIEW=$!
trap "kill $PREVIEW 2>/dev/null || true" EXIT
sleep 3
node scripts/jonty-export/capture.cjs http://127.0.0.1:4173 /tmp/hd-capture.json
kill $PREVIEW
python3 -I scripts/jonty-export/assemble.py /tmp/hd-capture.json . jonty-export
node scripts/jonty-export/test.cjs "$PWD/jonty-export" /tmp
