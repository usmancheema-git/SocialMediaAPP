import { z } from 'zod';


export const registerUserScema = z.object({
    username: z.string().min(3, 'username must be atleast 3 characters'),
    email: z.email('invalid email address'),
    password: z.string().min(6, 'password must be atleast 6 characters'),
    profilePicture: z.instanceof(FileList)
        .optional()
        .refine((file) => !file || file.length <= 1, 'only 1 profile Picture is allowed').
        refine((file) =>
            !file ||
            file.length === 0 ||
            ["image/jpeg", "image/png", "image/webp"].includes(file[0].type),
            "Only JPG,PNG,WEBP images are allowed "
        )
});



export const logiUserScema = z.object({
    identifier: z.string().min(1, 'username or email is required'),
    password: z.string().min(1, 'password is required'),
});



export type RegisterUserFormData = z.infer<typeof registerUserScema>;
export type LoginUserFormData = z.infer<typeof logiUserScema>;


