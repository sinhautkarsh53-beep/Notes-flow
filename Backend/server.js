require("dotenv").config();
const express=require("express");
const { summarizeNote } = require("./services/geminiService");
const authroutes=require("./auth");
const authmiddleware=require("./authmiddleware");
const drawingsRoutes=require("./drawings");
console.log("Gemini key loaded:", Boolean(process.env.GEMINI_API_KEY));
const app= express();
const PORT=3000;




app.use(express.json({ limit: "2mb" }));
app.use("/auth",authroutes);
app.use("/drawings",authmiddleware,drawingsRoutes);
const pool = require("./db");




app.post("/notes/:id/summarize", authmiddleware, async (req, res) => {
    const id=Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
        message: "Invalid note ID"
    });
}
    try {
        // 1. Get note ID
       

        // 2. Fetch note belonging to logged-in user
        const result=await pool.query(
            "SELECT*FROM notes WHERE id=$1 AND user_id=$2",[id,req.user.id]
        );

        // 3. Check whether note exists
        if(result.rows.length===0){
            return res.status(404).json({
                message:"Note Not found"
            });

        }

        // 4. Generate summary using Gemini
        const note=result.rows[0];
        const summary=await summarizeNote(note.content);

        // 5. Return summary
        return res.status(200).json({
            noteID:note.id,
            title:note.title,
            summary:summary

        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Failed to summarize note"
        });
    }
});


app.get("/notes",authmiddleware,async(req,res)=>{
    const result=await pool.query("SELECT * FROM notes WHERE user_id =$1",[req.user.id])
    res.json(result.rows);
});


app.get("/notes/:id",authmiddleware, async (req, res) => {
    const ide = req.params.id;

    try {
        const idd = await pool.query(
            "SELECT * FROM notes WHERE user_id= $1 AND id= $2",
            [req.user.id,ide]
        );

        if (idd.rows.length > 0) {
            return res.json(idd.rows[0]);
        } else {
            return res.status(404).json({
                message: "Note not found"
            });
        }

    } catch (err) {
        return res.status(500).json({
            message: "Internal Server error"
        });
    }
});

   


app.post("/notes",authmiddleware,async(req,res)=>{
   console.log(req.body.title);
    console.log(req.body.content);

    

    if(!req.body.title){
        return res.status(400).json({
            message:"Title Required"
        });
    }


    if (typeof req.body.title !== "string") {
    return res.status(400).json({
        message: "Title must be a string"
    });
}


if(!req.body.content){
        return res.status(400).json({
            message:"Content Required"
        });
    }
if(typeof req.body.content !== "string"){
    return res.status(400).json({
          message:"Content must be a string"
    });
}
  

    

    const store = req.body.title.trim();
  
    if(store===""){
  

        
        return res.status(400).json({
            message:"Title can't be empty"
        });
    }





    
    const storecontent = req.body.content.trim();
    if(storecontent===""){
  

        
        return res.status(400).json({
            message:"Content can't be empty"
        });
    }

    try{
         const resultput=await pool.query("INSERT INTO notes(title,content,user_id) VALUES ($1,$2,$3) RETURNING *",[store,storecontent,req.user.id]);

    
    return res.status(201).json(resultput.rows[0]);
    }
    catch(err){
         console.log(err);
         return res.status(500).json({
            message:"Internal Server Error"
         });
    }

    
});

app.delete("/notes/:id",authmiddleware,async(req,res)=>{
  const idd=req.params.id;
  const num=Number(idd);
  
  if(!Number.isInteger(num) || num<=0){
    return res.status(400).json({
        message:"Invalid ID"
    }); }

    try{
        const resd= await pool.query("DELETE FROM notes WHERE id=$1 AND user_id=$2 RETURNING*",[num,req.user.id])
      if(resd.rows.length===0){
        return res.status(404).json({
            message:"Note not found"
        }) }
        return res.status(200).json({
            message:"Note deleted succesfully"
            
         
        });
     
    }catch(err){
console.log(err);
         return res.status(500).json({
            message:"Internal Server Error"
         });
    }
  

   
 
});

app.put("/notes/:id",authmiddleware,async(req,res)=>{
    const idee=req.params.id;
    const num2=Number(idee);
    
    if(!Number.isInteger(num2) || num2<=0){
              return res.status(400).json({
                message:"Invalid ID"
              });

    }


    if(!req.body.title){
        return res.status(400).json({
            message:"Title Required"
        });
    }


    if (typeof req.body.title !== "string") {
    return res.status(400).json({
        message: "Title must be a string"
    });
}


if(!req.body.content){
        return res.status(400).json({
            message:"Content Required"
        });
    }
if(typeof req.body.content !== "string"){
    return res.status(400).json({
          message:"Content must be a string"
    });
}
  

    

    const store = req.body.title.trim();
  
    if(store===""){
  

        
        return res.status(400).json({
            message:"Title can't be empty"
        });
    }





    
    const storecontent = req.body.content.trim();
    if(storecontent===""){
  

        
        return res.status(400).json({
            message:"Content can't be empty"
        });
    }

    try{

        
   const resp= await pool.query("UPDATE notes SET title=$1,content=$2 WHERE id=$3 AND user_id=$4 RETURNING *",[store,storecontent,num2,req.user.id]);
   if(resp.rows.length===0){
   return res.status(404).json({
    message:"Note not found"
   });
   }
   return res.status(200).json({
    message:"Note updated Succesfully"
   })
 }
 catch(err){
   console.log(err);

   return res.status(500).json({
    message:"Internal Server Error"
   });
 }
    
    

})





pool.query("SELECT NOW()")
.then(result=>{
    console.log("Database connected:",result.rows[0]);
    
})
.catch(err=>{
console.log("Database connection failed",err.message);
});

app.listen(PORT,()=>{
    console.log("Server running on port 3000");
});


