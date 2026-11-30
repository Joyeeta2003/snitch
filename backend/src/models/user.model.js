import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    contact: { type: String, required:false },
    password: { 
        type: String, 
        required: function(){
            return !this.googleId;
        } },
    fullname: { type: String, required: true, trim: true },
    googleId: { type: String, sparse: true, default: null },
    role: {
        type: String,
        enum: ["buyer", "seller"],
        default: "buyer"
    }
}, { timestamps: true });

userSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) return;

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash; 
});

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model('user', userSchema);

export default userModel;
