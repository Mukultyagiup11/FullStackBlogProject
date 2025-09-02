const express=require('express');
const User = require('../models/User');
const { getLogin, login, register, getRegister, logout } = require('../controllers/authController');
const { getUserProfile, getEditProfileForm, updateUserProfile, deleteUserAccount } = require('../controllers/userController');
const { ensureAuthenticated } = require('../middlewares/auth');
const upload = require('../config/multer');
const userRouter=express.Router();

//render login form
userRouter.get('/profile',ensureAuthenticated,getUserProfile);
userRouter.get('/edit',ensureAuthenticated,getEditProfileForm);
userRouter.post('/delete',ensureAuthenticated,deleteUserAccount);
userRouter.post("/edit",ensureAuthenticated,upload.single("profilePicture"),updateUserProfile);
module.exports=userRouter;