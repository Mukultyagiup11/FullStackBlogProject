const express=require('express');
const mongoose=require('mongoose');


const passportConfig = require('./config/passport');

const passport = require('passport');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride=require("method-override");

const postRoutes = require('./routes/postRoute');
const errorHandler = require('./middlewares/errorHandler');
const { applyTimestamps } = require('./models/Post');
const commentRoutes = require('./routes/commentRoute');
const authRouter = require('./routes/authRoutes');
const userRouter = require('./routes/userRoutes');
require("dotenv").config();
const PORT=process.env.PORT||3000;
const app=express();
//middleware
app.use(express.urlencoded({extended:true}));
//session middleware
app.use(session({
    secret:"Keyword cat",
    resave:false,
    saveUninitialized:false,
    store:MongoStore.create({mongoUrl:process.env.MONGODB_URL})
}))

//method override middleware
app.use(methodOverride("_method"));

//ES
app.set('view engine','ejs');
//passport
passportConfig(passport);
app.use(passport.initialize());
app.use(passport.session());

//routes
app.get('/',(req,res)=>{
    res.render("home",{
        user:req.user,
        error:"",
        title:"Home"
    });
})


app.use("/auth",authRouter);
app.use("/posts",postRoutes);
app.use("/",commentRoutes);
app.use("/user",userRouter);
//error handler middleware
app.use(errorHandler);


//database connected
mongoose.connect(process.env.MONGODB_URL).then(()=>{
    console.log('Database connected....!')
     app.listen(PORT,()=>{
  console.log(`Server listenn at http://localhost:${PORT}`);
})
}).catch(()=>{
    console.log('Database connection Failed...!');
})

