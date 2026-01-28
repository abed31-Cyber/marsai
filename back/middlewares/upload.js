import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

export default upload.fields([
  { name: 'poster', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
  { name: 'subtitles', maxCount: 1 }
]);
