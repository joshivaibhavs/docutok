import express from 'express';
import uploadRouter from './routes/upload';
import chatRouter from './routes/chat';

const port = 3000;

const app = express();

app.use(express.static('public'));

app.use('/api/upload', uploadRouter);

app.use('/api/chat', chatRouter);

app.listen(port, () => {
  console.log(`Docutok app started on address: http://localhost:${port}`);
});
