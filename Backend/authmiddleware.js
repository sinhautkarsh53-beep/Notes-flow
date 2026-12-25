const jwt=require("jsonwebtoken");
const authmiddleware=(req,res,next)=>{
    const authheader=req.headers.authorization;
    if(!authheader || !authheader.startsWith("Bearer ")){
        return res.status(401).json({
            message:"Access Denied.Token Missing"
        });
    }
    const token=authheader.split(" ")[1];

    try{
        const decode=jwt.verify(token,process.env.JWT_SECRET);
        req.user=decode;
        next();

    }catch(err){
        return res.status(401).json({
            message:"Invalid Token"
        });
    }

};
module.exports=authmiddleware;
