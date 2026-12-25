# DevTinder

Swipe through developers, send a request and make friends. Built with React 19, Redux Toolkit, Tailwind CSS and Vite.

## Run it

```
npm install
npm run dev
```

`npm run dev` talks to the backend address in `.env.development`. Change `VITE_API_URL` there if yours runs somewhere else.

## Demo mode

Without `VITE_API_URL`, the app runs as a demo: it answers its own requests in the browser with made-up people, and keeps your choices in local storage. The code for this is in `src/lib/demo.js`. The hosted version runs this way.

## Check it

```
npm test
npm run lint
npm run build
```
