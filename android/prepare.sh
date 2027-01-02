#!/bin/bash
# Empaqueta la presentación del teléfono sin alterar los recursos compartidos de Windows.
set -eu
cd "$(dirname "$0")/.."
dest=${1:?Indica el directorio de recursos}
mkdir -p "$dest"
cp assets/* android/mobile.js "$dest/"
for page in index local; do
  awk -v page="$page" '
    /<\/style>/ {
      sub(/<\/style>/,"\n@@FIN@@")
      split($0,parts,"@@FIN@@")
      print parts[1]
      while ((getline line < "android/mobile.css") > 0) print line
      print "</style>" parts[2]
      next
    }
    page=="index" && /src="intro.js"/ {print "<script src=\"mobile.js\"></script>"}
    {print}
  ' "assets/$page.html" > "$dest/$page.html"
done
