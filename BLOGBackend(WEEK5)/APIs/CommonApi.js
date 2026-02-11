import exp from 'express'
export const commonRouter=exp.Router()//creating mini router
import { register,authenticate } from '../services/authService.js';
import bcrypt from 'bcryptjs';
import Jwt from 'jsonwebtoken';
import { UserTypeModel } from '../Models/UserModel.js';


//login route
commonRouter.post("/authenticate", async (req, res) => {
  //get user cred object
  let userCred = req.body;
  //call authenticate service
  let { token, user } = await authenticate(userCred);
  //save tokan as httpOnly cookie
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  });
  //send res
  res.status(200).json({ message: "login success", payload: user });
});

//logout 
commonRouter.post('/logout', (req, res) => {
  // Clear the cookie named 'token'
  res.clearCookie('token', {
    httpOnly: true, // Must match original  settings
    secure: false,   // Must match original  settings
    sameSite: 'lax' // Must match original  settings
  });
  
  res.status(200).json({ message: 'Logged out successfully' });
});

// change password
commonRouter.put('/change-password',async(req,res)=>{
    // get current password and new password
    const {email,oldpassword,newpassword}=req.body
    const DBdata=await UserTypeModel.findOne({email})
    // check the current password is correct
    const comparePassword=await bcrypt.compare(oldpassword,DBdata.password)
    if(!comparePassword){
        return res.status(400).json({message:"enter the correct password"})
    }
    // replace the current password with new password
    const hashedPassword=await bcrypt.hash(newpassword,10)
    DBdata.password=hashedPassword
    DBdata.save();
    // send res
    res.status(200).json({message:"password updated successfully"})
})
