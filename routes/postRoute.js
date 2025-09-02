const express=require('express');
const { getPostForm, createPost, getPosts, getPostById, getEditForm, updatePost, deletePost } = require('../controllers/postController');
const upload = require('../config/multer');
const { ensureAuthenticated } = require('../middlewares/auth');
const postRoutes=express.Router();


//get 
postRoutes.get("/add",getPostForm);
//post
postRoutes.post("/add",ensureAuthenticated,upload.array("images",5),createPost);
//getting all post
postRoutes.get("/",getPosts);
//get post by id
postRoutes.get("/:id",getPostById);
//get Edit form
postRoutes.get("/:id/edit",getEditForm);
postRoutes.put("/:id",ensureAuthenticated,upload.array("images",5),updatePost);
//delete route
postRoutes.delete("/:id",ensureAuthenticated,deletePost);

module.exports=postRoutes;