const express=require('express');
const User = require('../models/User');
const { getLogin, login, register, getRegister, logout } = require('../controllers/authController');
const authRouter=express.Router();


//render login form
authRouter.get('/login',getLogin)
//Main logic of login
authRouter.post('/login',login)

//render register page
authRouter.get('/register',getRegister)

//main logic for user registraion
authRouter.post('/register',register)

//main logic for user logout
authRouter.get('/logout',logout)

module.exports=authRouter;