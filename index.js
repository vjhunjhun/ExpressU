const express = require("express");
const methodOverride = require("method-override");
//for image 
const multer = require("multer");
const fs = require('fs');

const app = express();
const path = require("path");
const {v4:uuidv4}=require("uuid");
const port = 8080;
//to set ejs
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
//define path for styling
app.use(express.static(path.join(__dirname,"public")));
app.use(methodOverride("_method"));

//to use req.body we need following
app.use(express.urlencoded({extended:true}));
app.use(express.json());

//for images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads'); // images will be stored in /public/uploads
  },
  filename: function (req, file, cb) {
    // cb(null, Date.now() + path.extname(file.originalname)); // unique filename
     cb(null, 'temp' + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

let posts=[
    {
        id:uuidv4(),
        username:"user",
        prf_img:"india.jpg",
        content:"Sare Jahan Se Acha!"
    },
    {
        id:uuidv4(),
        username:"user",
        prf_img:"london.jpg",
        content:"Architectural Beauty!"
    },
    {
        id:uuidv4(),
        username:"user",
        prf_img:"new-york.jpeg",
        content:"Freedom in Breath"
    }
];

app.get("/posts",(req,res)=>{
res.render("index.ejs",{posts});
});
app.get("/posts/new",(req,res)=>{
    console.log("getting request");
    res.render("new.ejs");
});
app.get("/posts/:id",(req,res)=>{
    let {id} = req.params;
    let reqPost = posts.find((p)=>id===p.id);
    res.render("show.ejs",{reqPost});
});
app.get("/posts/:id/edit",(req,res)=>{
    let {id} = req.params;
    let reqPost = posts.find((p)=>id===p.id);
    res.render("edit.ejs",{reqPost});
});
app.patch("/posts/:id",(req,res)=>{
    let {id} = req.params;
    let post = posts.find((p)=>p.id===id);
    post.content=req.body.content;
    res.redirect("/posts");
});
app.post("/posts",upload.single('image'),(req,res)=>{
    let {username,content}=req.body;
    let id =uuidv4();

    const ext = path.extname(req.file.originalname);
    const newFilename = id + ext;
    const oldPath = path.join(__dirname, 'public/uploads', req.file.filename);
    const newPath = path.join(__dirname, 'public/uploads', newFilename);
    fs.renameSync(oldPath, newPath);
     const prf_img = 'uploads/' + newFilename;
    posts.push({id,username,prf_img,content});
    res.redirect("/posts");
});
app.delete("/posts/:id",(req,res)=>{
    let {id} = req.params;
    let post = posts.find((p)=>p.id===id);
     const imagePath = path.join(__dirname, 'public', post.prf_img);
      if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
     posts = posts.filter(p => p.id !== id);
    res.redirect("/posts");
});
app.listen(port,()=>{
    console.log(`listing on port${port}`);
});