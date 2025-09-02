const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');  // now it's the configured v2 instance

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "fullstack-blog-project",
    allowed_formats: ["jpg", "png", "jpeg"], // use snake_case
  }
});

const upload = multer({ storage });
module.exports = upload;