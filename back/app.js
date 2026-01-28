import createError from 'http-errors';
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';

import db from './models/index.js';

import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import notificationsRouter from './routes/notifications.js';
import partnersRouter from './routes/partners.js';
import playlistRouter from './routes/playlist.js';
import juryProfileRouter from './routes/juryProfiles.js';
import newsletterRouter from './routes/newsletters.js';
import pricesRouter from './routes/Prices.js';
import commentsRouter from './routes/Comments.js';
import directorRouter from './routes/director_profil.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Sync Sequelize models
db.sequelize.sync();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/notifications', notificationsRouter);
app.use('/partners', partnersRouter);
app.use('/playlist', playlistRouter);
app.use('/prices', pricesRouter);
app.use('/comments', commentsRouter);

app.use('/jury-profiles', juryProfileRouter);
app.use('/newsletters', newsletterRouter);
app.use('/directors',directorRouter);
// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

app.listen(4000,(err)=>{
  if(err)
  {
    console.log(err)
  }else{
    console.log("started!!!!")
  }
})

export default app;
