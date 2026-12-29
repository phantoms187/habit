#!/usr/bin/env bash
# Local Android builds run in WSL with the WSL OpenJDK 17.
set -euo pipefail

if [[ "$(uname -s)" != "Linux" ]]; then
  echo "Run the Android build from WSL." >&2
  exit 1
fi

jdk="/usr/lib/jvm/java-17-openjdk-amd64"
if [[ ! -x "$jdk/bin/java" ]]; then
  echo "WSL OpenJDK 17 was not found at $jdk" >&2
  exit 1
fi

export JAVA_HOME="$jdk"
export PATH="$JAVA_HOME/bin:$PATH"

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root/android"

if [[ $# -eq 0 ]]; then
  set -- :app:assembleDevelopmentDebug :app:testDevelopmentDebugUnitTest
fi

exec ./gradlew "$@"
