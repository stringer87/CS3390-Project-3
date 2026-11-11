import express from 'express';

const app = express();
const host = '127.0.0.1';
const port = Number(process.env.PORT || 3001);

app.listen(port, host, () => {
  console.log(`API listening at http://${host}:${port}`);
});
