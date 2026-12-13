#!/bin/sh
set -e
mkdir -p /app/data /app/public/uploads

# A host disk mounted at /data keeps posts and photos after the server restarts.
if [ -d /data ]; then
  mkdir -p /data/notebook /data/uploads
  if [ ! -f /data/notebook/posts.json ] && [ -f /seed/published.json ]; then
    cp /seed/published.json /data/notebook/posts.json
  fi
  for file in /app/public/uploads/*; do
    [ -e "$file" ] || continue
    name=$(basename "$file")
    if [ ! -e "/data/uploads/$name" ]; then
      cp -a "$file" "/data/uploads/$name"
    fi
  done
  rm -rf /app/data /app/public/uploads
  ln -s /data/notebook /app/data
  ln -s /data/uploads /app/public/uploads
  chown -R nextjs:nodejs /data
fi

chown -R nextjs:nodejs /app/data /app/public/uploads
exec su-exec nextjs "$@"
