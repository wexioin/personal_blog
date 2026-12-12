# a small notebook

A personal blog. Readers get the home page and About. The author signs in with one password to write, edit, hide posts, and reply to comments.

The site code is in `website`. Posts and comments live in `website/data/posts.json`. Photos live in `website/public/uploads`. Those stay on disk, so the site needs a host that keeps that disk between restarts.

## Run it on your computer

```bash
cd website
npm install
cp .env.example .env.local
```

Put a real password and a long random string in `.env.local`:

```
BLOG_PASSWORD=your-password
SESSION_SECRET=a-long-random-string
```

```bash
npm run dev
```

Open http://127.0.0.1:3000. The sign-in link is “for kelly”.

## Environment

| Name | Used for |
| --- | --- |
| `BLOG_PASSWORD` | The author password |
| `SESSION_SECRET` | Signing the login cookie |

`.env.local` stays off GitHub. Change the password there and restart the server.

## Deploy

Pushing to `main` runs GitHub Actions:

- **GitHub Pages** publishes the public reading site to https://wexioin.github.io/personal_blog/
- **CI** installs dependencies and runs `npm run build`.
- **Deploy** builds a Docker image and publishes `ghcr.io/wexioin/personal_website:latest`.

The Pages copy is the public notebook: home, about, and published posts. Sign-in, writing, and new comments stay on your computer, because GitHub Pages cannot run the server. Private drafts are not included.

If the image publish fails on the first run, open the repo on GitHub, go to Settings → Actions → General, and set workflow permissions to read and write.

On the machine that should serve the site, copy `website/.env.example` to `website/.env.local`, fill in the two values, then either build locally:

```bash
docker compose up -d --build
```

or run the image GitHub published:

```bash
docker run -d --name notebook -p 3000:3000 \
  --env-file website/.env.local \
  -v "$PWD/website/data:/app/data" \
  -v "$PWD/website/public/uploads:/app/public/uploads" \
  ghcr.io/wexioin/personal_website:latest
```

Keep the `website/data` and `website/public/uploads` folders. That is the notebook. Replacing the container does not replace them as long as those two volumes stay mounted.
