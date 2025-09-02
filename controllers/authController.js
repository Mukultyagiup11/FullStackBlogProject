const bcrypt = require("bcryptjs");
const User = require("../models/User");
const passport = require("passport");
const expressAsyncHandler = require("express-async-handler");

//Render login page
exports.getLogin =expressAsyncHandler((req, res) => {
  res.render("login", {
    title: "Login",
    error: "",
    user: req.user,
  });
});

// Login logic
exports.login =expressAsyncHandler( async (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.render("login", {
        title: "Login",
        user: req.user,
        error: info.message,
      });
    }
    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }
      return res.redirect("/user/profile");
    });
  })(req, res, next);
});
//Get register page
exports.getRegister = expressAsyncHandler(async (req, res) => {
  res.render("register", {
    title: "Register",
    user: req.user,
    error: "",
  });
});

//Register logic
exports.register =expressAsyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("register", {
        title: "Register",
        user: req.user,
        error: "User already exists",
      });
    }
    //hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    //save user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });
    res.redirect("/auth/login");
  } catch (error) {
    res.render("register", {
      title: "Register",
      user: req.user,
      error: error.message,
    });
  }
});

//Logout
exports.logout=expressAsyncHandler((req,res)=>{
    req.logout((err)=>{
      if(err){
        return next(err);
      }
      res.redirect("/auth/login")
    });
})