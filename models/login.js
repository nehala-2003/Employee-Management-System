const mongoose=require('mongoose');
const loginschema=new mongoose.Schema({email:{type:String},
    password:{type:String},
    phone:{type:Number},
    role:{type:String,enum:['admin','HR','employee']},
    status:{type:Boolean,default:true},
    name:{type:String} //schema
});

const login=mongoose.model('login',loginschema);

module.exports={login}