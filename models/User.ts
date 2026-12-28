import mongoose, { Schema, Model } from "mongoose";


export interface User {
    username: string;
    email: string;
    password: string;
};


const userSchema = new Schema<User>(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            match: [
                /^[a-zA-Z0-9_]+$/,
                'Username format invalid only letters, numbers and underscores allowed!'
            ]
        },
        email: {
            type: String,
            required: true,
            unique: true,
            match: [
                /^\S+@\S+\.\S+$/,
                'Email address format invalid!'
            ]
        },
        password: {
            type: String,
            required: true
        }
    }, {
        timestamps: true
    }
);


const UserModel: Model<User> = mongoose.models.UserModel || 
                               mongoose.model<User>("UserModel", userSchema);

export default UserModel;
