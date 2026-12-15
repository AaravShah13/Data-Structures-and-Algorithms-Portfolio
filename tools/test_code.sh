#!/usr/bin/env bash
# Compile and run every Java and C# lesson file. Usage: tools/test_code.sh [Name ...]
cd "$(dirname "$0")/.."
OUT=$(mktemp -d); fail=0; n=0
names=("$@"); [ ${#names[@]} -eq 0 ] && names=($(ls code/java/*.java | xargs -n1 basename | sed 's/\.java$//'))
for name in "${names[@]}"; do
  n=$((n+1)); mkdir -p "$OUT/$name"
  if ! javac -Xlint:none -d "$OUT/$name" "code/java/$name.java" 2>"$OUT/$name.err"; then echo "FAIL java $name (compile)"; head -5 "$OUT/$name.err"; fail=$((fail+1)); continue; fi
  if ! timeout 20 java -cp "$OUT/$name" "$name" >"$OUT/$name.out" 2>&1; then echo "FAIL java $name (run)"; tail -5 "$OUT/$name.out"; fail=$((fail+1)); continue; fi
  [ $# -gt 0 ] && { echo "--- $name.java output"; cat "$OUT/$name.out"; }
done
echo "$((n-fail))/$n Java programs ran OK"
dotnet build tools/csrunner -c Release -v q -nologo 2>&1 | grep -E "error|Build succeeded" | sort -u | head -30
dotnet tools/csrunner/bin/Release/net8.0/csrunner.dll "$@"
