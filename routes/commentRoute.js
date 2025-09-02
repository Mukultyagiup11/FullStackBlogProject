const express=require('express');
const { ensureAuthenticated } = require('../middlewares/auth');
const { addComment, getCommentForm, updateComment, deleteComment } = require('../controllers/commentControllers');
const commentRoutes=express.Router();

//add comment
commentRoutes.post("/posts/:id/comments",ensureAuthenticated,addComment);
//get comment form
commentRoutes.get("/comments/:id/edit",getCommentForm);
//update Comment
commentRoutes.put("/comments/:id",ensureAuthenticated,updateComment);
//deleteCommentc
commentRoutes.delete("/comments/:id",ensureAuthenticated,deleteComment);
module.exports=commentRoutes;