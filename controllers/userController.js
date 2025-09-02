const expressAsyncHandler = require("express-async-handler");
const User = require("../models/User");
const Post = require("../models/Post");
const File = require("../models/File");
const { url } = require("../config/cloudinary");
const cloudinary=require("../config/cloudinary");
const Comment = require("../models/Comment");
//get user profile
exports.getUserProfile=expressAsyncHandler(async(req,res)=>{
    const user=await User.findById(req.user._id).select("-password");
    if(!user){
        return res.render("login",{
            title:"Login",
            user:req.user,
            error:"User Not Found",
        });
    }
  //fetch users post
   const posts =await Post.find({author:req.user._id}).sort({
    createdAt:-1,
  });
res.render("Profile",{
    title:"Profile",
    user:{...user.toObject(),createdAt:new Date(user.createdAt)},
    posts,
    postCount:posts.length,
    error:""
   });
})
//get edit profile form
exports.getEditProfileForm=expressAsyncHandler(async(req,res)=>{
    const user=await User.findById(req.user._id).select("-password");
    if(!user){
        return res.render("login",{
            title:"Login",
            user:req.user,
            error:"User Not Found",
        });
    }

res.render("editProfile",{
    title:"Edit Profile",
    user:{...user.toObject(),createdAt:new Date(user.createdAt)},
    user,
    error:""
   });
})

//update profile
//Update profile
exports.updateUserProfile = expressAsyncHandler(async (req, res) => {
  const { username, email, bio } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  user.username = username || user.username;
  user.email = email || user.email;
  user.bio = bio || user.bio;

  if (req.file) {
    if (user.profilePicture && user.profilePicture.public_id) {
      await cloudinary.uploader.destroy(user.profilePicture.public_id);
    }
    const file = new File({
      url: req.file.path,
      public_id: req.file.filename,
      uploaded_by: req.user._id,
    });
    await file.save();
    user.profilePicture = { url: file.url, public_id: file.public_id };
  }

  await user.save();
  res.render("editProfile", {
    title: "Edit Profile",
    user,
    error: null,
    success: "Profile updated successfully",
  });
});

//delete user account
exports.deleteUserAccount=expressAsyncHandler(async(req,res)=>{
  const user=await User.findById(req.user._id);
   if(!user){
        return res.render("login",{
            title:"Login",
            user:req.user,
            error:"User Not Found",
        });
    }

    if(user.profilePicture && user.profilePicture.public_id){
            await cloudinary.uploader.destroy(user.profilePicture.public_id);
    }

    //delete all posts created by the user and their associated images and comments
    const posts=await Post.find({author:req.user._id});
    for(const post of posts){
          for(const image of post.images){
             await cloudinary.uploader.destroy(image.public_id);
          }
          await Comment.deleteMany({post:post._id});
          await Post.findByIdAndDelete(post._id);
    }
    //delete all the comments made by user
    await Comment.deleteMany({author:req.user._id});

    //delete all files
    const files=await File.find({uploaded_by:req.user._id});
    for(const file of  files){
        await cloudinary.uploader.destroy(file.public_id);
    }

    await User.findByIdAndDelete(req.user._id);
    res.redirect("/auth/register");
})