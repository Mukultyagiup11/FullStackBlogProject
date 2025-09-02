
const expressAsyncHandler = require("express-async-handler");
const File = require("../models/File");
const Post = require("../models/Post");
const cloudinary = require("../config/cloudinary"); // make sure config exports cloudinary.v2

// =========================
// Get Create Post Form
// =========================
exports.getPostForm = expressAsyncHandler((req, res) => {
  res.render("newPost", {
    title: "Create Post",
    user: req.user,
    error: "",
    success: "",
  });
});

// =========================
// Create New Post
// =========================
exports.createPost = expressAsyncHandler(async (req, res) => {
  const { title, content } = req.body;

  // Handle file uploads
  const images = await Promise.all(
    (req.files || []).map(async (file) => {
      const newFile = new File({
        url: file.path,
        public_id: file.filename,
        uploaded_by: req.user._id,
      });
      await newFile.save();
      return {
        url: newFile.url,
        public_id: newFile.public_id,
      };
    })
  );

  // Create Post
  const newPost = new Post({
    title,
    content,
    author: req.user._id,
    images,
  });
  await newPost.save();

  res.render("newPost", {
    title: "Create Post",
    user: req.user,
    success: "Post Created Successfully!",
    error: "",
  });
});

// =========================
// Get All Posts
// =========================
exports.getPosts = expressAsyncHandler(async (req, res) => {
  const posts = await Post.find().populate("author", "username");
  res.render("posts", {
    title: "Posts",
    posts,
    user: req.user,
    success: "",
    error: "",
  });
});

// =========================
// Get Post By ID
// =========================
exports.getPostById = expressAsyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate("author", "username")
    .populate({
      path: "comments",
      populate: {
        path: "author",
        model: "User",
        select: "username",
      },
    });

  if (!post) {
    return res.render("posts", {
      title: "Posts",
      posts: [],
      user: req.user,
      error: "Post Not Found",
      success: "",
    });
  }

  res.render("postDetails", {
    title: "Post",
    post,
    user: req.user,
    success: "",
    error: "",
  });
});

// =========================
// Get Edit Post Form
// =========================
exports.getEditForm = expressAsyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    return res.render("postDetails", {
      title: "Post",
      post: null,
      user: req.user,
      error: "Post Not Found",
      success: "",
    });
  }
  res.render("editPost", {
    title: "Edit Post",
    post,
    user: req.user,
    error: "",
    success: "",
  });
});

// =========================
// Update Post
// =========================
exports.updatePost = expressAsyncHandler(async (req, res) => {
  const { title, content } = req.body;
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.render("postDetails", {
      title: "Post",
      post: null,
      user: req.user,
      error: "Post Not Found",
      success: "",
    });
  }

  // Authorization
  if (post.author.toString() !== req.user._id.toString()) {
    return res.render("postDetails", {
      title: "Post",
      post,
      user: req.user,
      error: "You are not authorized to edit this post",
      success: "",
    });
  }

  // Update fields
  post.title = title || post.title;
  post.content = content || post.content;

  // If new files uploaded, replace old ones
  if (req.files && req.files.length > 0) {
    // Delete old images from cloudinary
    await Promise.all(
      post.images.map(async (image) => {
        if (image.public_id) {
          await cloudinary.uploader.destroy(image.public_id);
        }
      })
    );

    // Save new images
    post.images = await Promise.all(
      req.files.map(async (file) => {
        const newFile = new File({
          url: file.path,
          public_id: file.filename,
          uploaded_by: req.user._id,
        });
        await newFile.save();
        return {
          url: newFile.url,
          public_id: newFile.public_id,
        };
      })
    );
  }

  await post.save();
  res.redirect(`/posts/${post._id}`);
});

//delete post
exports.deletePost=expressAsyncHandler(async(req,res)=>{
   //find the post
   const post=await Post.findById(req.params.id);
   if(!post){
    return res.render("postDetails",{
      title:"Post",
      post,
      user:req.user,
      error:"Post not found",
      success:""
    });
   }

   if(post.author.toString()!==req.user._id.toString()){
    return res.render("postDetails",{
      title:"Post",
      post,
      user:req.user,
      error:"You are not authorized to delete this post.",
      success:""
    })
   }

  await Promise.all(
    post.images.map(async(image)=>{
           await cloudinary.uploader.destroy(image.public_id);
    })
  );
  await Post.findByIdAndDelete(req.params.id);
  res.redirect("/posts");
  
})
