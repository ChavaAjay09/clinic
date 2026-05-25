import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadsDir = path.join(__dirname, '../../uploads');

const ensureDir = (subdir: string) => {
  const dir = path.join(uploadsDir, subdir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
};

const storage = (subdir: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, ensureDir(subdir));
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    },
  });

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowed = /jpeg|jpg|png|pdf|doc|docx/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype) || file.mimetype === 'application/pdf';

  if (ext || mime) {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF documents are allowed'));
  }
};

export const uploadCertificate = multer({
  storage: storage('certificates'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
}).single('certificate');

export const uploadPrescription = multer({
  storage: storage('prescriptions'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
}).single('attachment');
