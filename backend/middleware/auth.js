import jwt from "jsonwebtoken"

const authMiddleware = async (req,res,next) => {
    const {token} =req.headers;
    if(!token){
        return res.json({success:false,message:"Not Authorized. Login Again"})
    }
    try {
      const token_decode = jwt.verify(token,process.env.JWT_SECRET);
      req.body.userId = token_decode.id;
        next();
        
    } catch(error){
        console.log();
        res.json({success:false,message:"Error"})
    }
}

export default authMiddleware;




// import jwt from "jsonwebtoken"

// const authMiddleware = async (req,res,next) => {
//    const {token} = req.headers;
//  if (!token) {
//         return res.json({success: false, message: "Not Authorized. Login Again"})
//     }
//     try {
//       const token_decode = jwt.verify(token, process.env.JWT_SECRET);
//       // Correcting the property name from req.body.userId to req.user.id
//       req.user = { id: token_decode.id }; 
//       next();
//     } catch(error) {
//       console.log(error); // It's good practice to log the actual error for debugging
//         res.json({success: false, message: "Error"})
//     }
// }

// export default authMiddleware;




// import jwt from "jsonwebtoken";

// const authMiddleware = async (req, res, next) => {
//   try {
//     // Read token from headers
//     const token = req.headers.token || req.headers.authorization?.split(" ")[1];

//     if (!token) {
//       return res.status(401).json({ success: false, message: "Not Authorized. Login Again" });
//     }
//     // Verify token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     // Attach userId to req.user (standard)
//     req.user = { id: decoded.id }; 
//     next();
//   } catch (error) {
//     console.error("Token verification failed:", error);
//     res.status(401).json({ success: false, message: "Invalid or expired token" });
//   }
// };
// export default authMiddleware;





// import jwt from "jsonwebtoken"

// const authMiddleware = async (req,res,next) => {
//     // 1. Get the token from the headers
//     const { token } = req.headers;
    
//     // 2. Check if the token exists
//     if (!token) {
//         return res.json({success:false, message:"Not Authorized. Please login again."});
//     }
    
//     try {
//         // 3. Verify and decode the token
//         const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        
//         // 4. Attach the decoded user ID to the request object
//         //    Standard practice is to use req.user
//         req.user = { id: token_decode.id }; 
        
//         // 5. Pass control to the next handler
//         next();
        
//     } catch(error){
//         // Log the actual error for backend debugging
//         console.error("Authentication Error:", error);
        
//         // Return a generic error to the client for security
//         res.json({success:false, message:"Error"});
//     }
// }

// export default authMiddleware;










