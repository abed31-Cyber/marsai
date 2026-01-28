import createError from 'http-errors';
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';

import db from './models/index.js';

import annotationRouter from './routes/annotation.js';
import collaboratorsRouter from './routes/collaborator.js';
import directorProfilRouter from './routes/directorProfil.js';
import indexRouter from './routes/index.js';
import filmRouter from './routes/film.js';
import filmsSubmissionRouter from './routes/filmsSubmission.js'
import usersRouter from './routes/users.js';
import notificationsRouter from './routes/notifications.js';
import partnersRouter from './routes/partners.js';
import playlistRouter from './routes/playlist.js';
import juryProfileRouter from './routes/juryProfiles.js';
import newsletterRouter from './routes/newsletters.js';
import pricesRouter from './routes/Prices.js';
import commentsRouter from './routes/Comments.js';
import filmRouter from './routes/film.js';
import selectionPeriodRouter from './routes/selectionPeriod.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Sync Sequelize models
db.sequelize.sync();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/annotations', annotationRouter);
app.use('/collaborators', collaboratorsRouter);
app.use('/director-Profiles', directorProfilRouter);
app.use('/films', filmRouter);
app.use('/films-Submissions', filmsSubmissionRouter);
app.use('/users', usersRouter);
app.use('/notifications', notificationsRouter);
app.use('/partners', partnersRouter);
app.use('/playlist', playlistRouter);
app.use('/prices', pricesRouter);
app.use('/comments', commentsRouter);
app.use('/uploads', express.static('uploads'));
app.use('/jury-profiles', juryProfileRouter);
app.use('/newsletters', newsletterRouter);
<<<<<<< HEAD:back/app.js
app.use('/films', filmRouter);
app.use('/admin/selection-period', selectionPeriodRouter);

// catch 404 and forward to error handler
=======

const apiRouter = express.Router();
apiRouter.use('/annotations', annotationRouter);
apiRouter.use('/collaborators', collaboratorsRouter);
apiRouter.use('/director-profiles', directorProfilRouter);
apiRouter.use('/films', filmRouter);
apiRouter.use('/films-submissions', filmsSubmissionRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/partners', partnersRouter);
apiRouter.use('/playlist', playlistRouter);
apiRouter.use('/prices', pricesRouter);
apiRouter.use('/comments', commentsRouter);
apiRouter.use('/jury-profiles', juryProfileRouter);
apiRouter.use('/newsletters', newsletterRouter);
app.use('/api', apiRouter);
>>>>>>> 26090c80db729375bdbab3a5fea04f46ed4b1cbe:back/src/app.js
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

export default app;
