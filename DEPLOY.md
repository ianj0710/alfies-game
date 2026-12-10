# Cloudflare Pages

Connect `ianj0710/alfies-game` as a Pages project. Select `main` as the production branch, no framework preset, leave the build command empty, and use `public` as the output directory. No environment variables are needed. Add `alfiesgame.sjclearn.com` under Custom domains once the first Pages deployment succeeds.

For a local test, run `python3 -m http.server 8000 --directory public` and open http://localhost:8000.
