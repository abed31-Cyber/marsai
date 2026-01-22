
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');


// Import Sequelize
const db = require('./models');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var notificationsRouter = require('./routes/notifications');
var partnersRouter = require('./partners');
var PlaylistRouter = require('./routes/playlist')

var JuryProfileRouter = require('./routes/juryProfiles');
var NewsletterRouter = require('./routes/newsletters');
var pricesRouter = require('./routes/Prices');
var commentsRouter = require('./routes/Comments');

var app = express();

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
app.use('/playlist', PlaylistRouter)
app.use('/prices', pricesRouter);
app.use('/comments',commentsRouter);

app.use('/jury-profiles', JuryProfileRouter);
app.use('/newsletters', NewsletterRouter);
// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
