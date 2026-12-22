#!/usr/bin/env bash
# Kho ảnh anh.choduan.com trên Cloudflare Pages (22/12/2026). Cloudflare chạy: bash tools/kho-anh.sh, thư mục xuất: _anh
# Chỉ gom ảnh, bản vẽ, âm thanh; giữ nguyên đường dẫn. Trần gói miễn phí: 20.000 tệp, 25 MiB mỗi tệp.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _anh; mkdir _anh
git ls-files -z -- '*.jpg' '*.jpeg' '*.png' '*.webp' '*.gif' '*.pdf' '*.m4a' ':!tools/' | xargs -0 cp --parents -lt _anh/ 2>/dev/null \
  || { rm -rf _anh; mkdir _anh; git ls-files -z -- '*.jpg' '*.jpeg' '*.png' '*.webp' '*.gif' '*.pdf' '*.m4a' ':!tools/' | xargs -0 cp --parents -t _anh/; }
cat > _anh/_headers <<'H'
/*
  Access-Control-Allow-Origin: *
  Cross-Origin-Resource-Policy: cross-origin
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
  X-Robots-Tag: noindex
H
echo '<!doctype html><meta name="robots" content="noindex"><title>Kho ảnh Chợ Dự Án</title>' > _anh/index.html
n=$(find _anh -type f | wc -l); to=$(find _anh -type f -size +25M | wc -l)
echo "Kho ảnh: $n tệp, $(du -sm _anh | cut -f1) MB, $to tệp quá 25 MB"
[ "$n" -lt 20000 ] && [ "$to" -eq 0 ]
