import jwt from "jsonwebtoken";
import {catchAsyncError} from "./catchAsyncError.js";
import ErrorHandler from "./errorMiddleware.js";
import database from "../database/db.js";

//difference between authentication and authorization
//authentication me user ki identity verify ki jati hai, jaise ki username aur password ke through, jabki authorization me user ko specific resources ya actions ke access rights diye jate hain, authentication ke baad hi authorization hoti hai, authentication se pata chalta hai ki user kaun hai, aur authorization se pata chalta hai ki user ko kya karne ki permission hai 

export const isAuthenticated=catchAsyncError(async(req,res,next)=>{
    const {token} = req.cookies;
    if(!token){
        return next (new ErrorHandler("Please login to access this resource.",400));
    }
    const decoded = jwt.verify(token,process.env.JWT_SECRET_KEY);
    const user=await database.query(
        `SELECT * FROM users WHERE id = $1 LIMIT 1`,[decoded.id]
    )
    req.user=user.rows[0];
    next();
    
});

export const authorizedRoles=(...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return next(new ErrorHandler(`Role: ${req.user.role} is not allowed to access this resource.`,403));
        }
        next();
    }
}