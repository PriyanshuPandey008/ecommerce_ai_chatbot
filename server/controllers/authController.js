import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
import bcrypt from "bcrypt";
import { sendToken } from "../utils/jwtToken.js";
import { generateResetPasswordToken } from "../utils/generateResetPasswordToken.js";
import {generateEmailTemplate} from "../utils/generateForgotPasswordEmailTemplate.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto";
import {v2 as cloudinary} from "cloudinary";

export const register=catchAsyncError(async(req,res,next)=>{
   const {name,email,password} = req.body;
   console.log(req.body); // Debugging: Log the request body to verify if it's being parsed correctly
   if(!name || !email || !password){
    return next(new ErrorHandler("Please Fill All The Fields",400));
   }

   if(
    password.length < 8 || 
    password.length > 16 
    )
    {
    return next(new ErrorHandler("Password must be between 8 and 16 characters",400));
    }

   const isAlreadyRegistered=await database.query(
    `SELECT * FROM users WHERE email = $1`,[email]
   );
    if(isAlreadyRegistered.rows.length > 0){
        return next(new ErrorHandler("User Already Registered with this email",400));
      }
    const hashedPassword=await bcrypt.hash(password,10);
    const user=await database.query(
     `INSERT INTO users (name,email,password) VALUES ($1,$2,$3) RETURNING *`,[name,email,hashedPassword]
      
     //wrong way of writing query, sql injection attack ke liye vulnerable hai

     // `INSERT INTO users (name,email,password) VALUES ('${name}','${email}','${hashedPassword}') RETURNING *`,[name,email,hashedPassword]

     // '); DROP TABLE users;--'

    //  sql injection attack se bachne ke liye parameterized query ka use karna chahiye
    //sql injection attack me attacker malicious sql query ko input ke through database me execute karwa sakta hai, parameterized query me input ko parameter ke roop me treat kiya jata hai, isse sql injection attack se bachav hota hai
    );
    sendToken(user.rows[0],201,"User Registered Successfully",res);

});

export const login=catchAsyncError(async(req,res,next)=>{
  const {email,password} = req.body;
  if(!email || !password){
    return next(new ErrorHandler("Please provide email and password:",400));
   }
    const user=await database.query(
      `SELECT * FROM users WHERE email = $1`,[email]
    )
    if(user.rows.length === 0){
      return next(new ErrorHandler("Invalid Email or Password",401));
    }
    const isPasswordMatch=await bcrypt.compare(password,user.rows[0].password);
    if(!isPasswordMatch){
      return next(new ErrorHandler("Invalid Email or Password",401));
    }
    sendToken(user.rows[0],200,"User Logged In Successfully",res);
});

export const getUser=catchAsyncError(async(req,res,next)=>{
  const {user}=req;
  res.status(200).json({
    success:true,
    user,
  });
});


export const logout=catchAsyncError(async(req,res,next)=>{
  res.status(200).cookie("token","",{
    expires:new Date(Date.now()),
    httpOnly:true,
  }).json({
    success:true,
    message:"Logged Out Successfully",
  });
});

export const forgotPassword=catchAsyncError(async(req,res,next)=>{
  const {email}=req.body;
  const frontendUrl =
    req.query.frontendUrl ||
    req.query.FRONTEND_URL ||
    process.env.FRONTEND_URL;

  // Check if email is provided
  if (!email) {
    console.log("Email not provided in request body");
    return next(new ErrorHandler("Email is required", 400));
  }

  console.log("Email provided:", email);

  // Check if frontendUrl is provided
  if (!frontendUrl) {
    console.log("Frontend URL not provided in query parameters");
    return next(new ErrorHandler("Frontend URL is required", 400));
  }

  let userResult=await database.query(
    `SELECT * FROM users WHERE email = $1`,[email]
  );

  // Check if user exists
  if (userResult.rows.length === 0) {
    console.log("No user found with the provided email");
    return next(new ErrorHandler("User not found with this email.", 404));
  }

  const user=userResult.rows[0];
  console.log("User found:", user);

  const { hashedToken, resetPasswordExpireTime, resetToken } = generateResetPasswordToken();
  console.log("Generated reset token:", resetToken);

  await database.query(
    `UPDATE users SET reset_password_token = $1, reset_password_expire = to_timestamp($2) WHERE email = $3`,
    [hashedToken, resetPasswordExpireTime / 1000, email]
  );

  const resetPasswordUrl = `${frontendUrl}/password/reset/${resetToken}`;
  console.log("Reset password URL:", resetPasswordUrl);

  const message = generateEmailTemplate(resetPasswordUrl, user);
  try {
    await sendEmail({
      email: user.email,
      subject: "Ecommerce - Password Reset Request",
      message,
    });
    console.log("Reset password email sent successfully to:", user.email);
    res.status(200).json({
      success: true,
      message: `Reset Password Email Sent To ${user.email} Successfully`,
    });
  } catch (error) {
    console.error("Error sending email:", error);
    await database.query(
      `UPDATE users SET reset_password_token = NULL, reset_password_expire = NULL WHERE email = $1`, [email]
    );
    return next(new ErrorHandler("Email could not be sent", 500));
  }
});

export const resetPassword =catchAsyncError(async(req,res,next)=>{
  const {token}=req.params;
  const { password, confirmPassword } = req.body;
  const resetPasswordToken=crypto.createHash("sha256").update(token).digest("hex");

  const user=await database.query(
    `SELECT * FROM users WHERE reset_password_token = $1 AND reset_password_expire > NOW()`,[resetPasswordToken]
  );
  if(user.rows.length === 0){
    return next(new ErrorHandler("Invalid or Expired Reset Token",400));
  }
  if(!password || !confirmPassword){
    return next(new ErrorHandler("Please provide password and confirmPassword",400));
  }
  if(password !== confirmPassword){
    return next(new ErrorHandler("Password and Confirm Password do not match",400));
  }
  if(
    password?.length < 8 || 
    password?.length > 16 ||
    confirmPassword?.length < 8 ||
    confirmPassword?.length > 16 
  )
    {
    return next(new ErrorHandler("Password must be between 8 and 16 characters",400));
    }

  const hashedPassword=await bcrypt.hash(password,10);
  const updatedUser=await database.query(
    `UPDATE users SET password = $1, reset_password_token = NULL, reset_password_expire = NULL WHERE id = $2 RETURNING *`,[hashedPassword,user.rows[0].id]
  );
  sendToken(updatedUser.rows[0],200,"Password Reset Successfully",res);
});

export const updatePassword=catchAsyncError(async(req,res,next)=>{
  const {currentPassword,newPassword,confirmNewPassword}=req.body;
  if(!currentPassword || !newPassword || !confirmNewPassword){
    return next(new ErrorHandler("Please provide all the required fields",400));
  }
  const isPasswordMatch=await bcrypt.compare(currentPassword,req.user.password);
  if(!isPasswordMatch){
    return next(new ErrorHandler("Current Password is Incorrect",400));
  }
  if(newPassword !== confirmNewPassword){
    return next(new ErrorHandler("New Password and Confirm New Password do not match",400));
  }
  if(
    newPassword?.length < 8 || 
    newPassword?.length > 16 ||
    confirmNewPassword?.length < 8 ||
    confirmNewPassword?.length > 16 
  )
    {
    return next(new ErrorHandler("Password must be between 8 and 16 characters",400));
    }
  const hashedPassword=await bcrypt.hash(newPassword,10);
  await database.query(
    `UPDATE users SET password = $1 WHERE id = $2 RETURNING *`,[hashedPassword,req.user.id]
  );
  res.status(200).json({
    success:true,
    message:"Password Updated Successfully",
  });
});

export const updateProfile=catchAsyncError(async(req,res,next)=>{
  const {name,email}=req.body;
  if(!name || !email){
    return next(new ErrorHandler("Please provide name and email",400));
  }
  if(name.trim().length===0 || email.trim().length===0){
    return next(new ErrorHandler("Name and Email cannot be empty",400));
  }
  let avatarData={};
  if(req.files && req.files.avatar){
    const {avatar}=req.files;
    const allowedMimeTypes=["image/png","image/jpeg","image/jpg","image/webp","image/avif"];
    if(!allowedMimeTypes.includes(avatar.mimetype)){
      return next(new ErrorHandler("Please upload a valid image file (png, jpg, jpeg, webp, avif)",400));
    }
    if(!avatar.tempFilePath){
      return next(new ErrorHandler("Avatar file upload failed. Please try again.",400));
    }

    try {
      const newProfileImage=await cloudinary.uploader.upload(avatar.tempFilePath,{
        folder:"Ecommerce_Avatars",
        width:150,
        crop:"scale",
        resource_type:"image",
      });

      avatarData={
        public_id:newProfileImage.public_id,
        url:newProfileImage.secure_url,
      };

      const currentAvatar=req.user?.avatar;
      if(currentAvatar?.public_id){
        await cloudinary.uploader.destroy(currentAvatar.public_id);
      }
    } catch (error) {
      const statusCode=error?.http_code || error?.statusCode;
      if(statusCode===403){
        return next(new ErrorHandler("Avatar upload was rejected by Cloudinary. Please verify your Cloudinary credentials or try a different image format.",400));
      }
      return next(new ErrorHandler(error?.message || "Avatar upload failed. Please try again.",400));
    }
  }
  let user;
  if(Object.keys(avatarData).length === 0){
    user=await database.query(
      `UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *`,[name,email,req.user.id]
    );
  }
  else{
    user=await database.query(
      `UPDATE users SET name = $1, email = $2, avatar = $3 WHERE id = $4 RETURNING *`,[name,email,avatarData,req.user.id]
    );
  }
  res.status(200).json({
    success:true,
    message:"Profile Updated Successfully",
    user:user.rows[0],
  });

});
