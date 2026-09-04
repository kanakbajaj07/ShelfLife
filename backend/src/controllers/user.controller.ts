import { Response } from "express";

import asyncHandler
    from "../utils/asyncHandler";

import ApiResponse
    from "../utils/apiResponse";

import userService
    from "../services/user.service";


class UserController {


    // Get logged-in user
    getCurrentUser = asyncHandler(
        async (
            req: any,
            res: Response
        ) => {


            const user =
                await userService.getUserByFirebaseUid(
                    req.user.firebase_uid
                );


            res.status(200).json(

                new ApiResponse(
                    "User fetched successfully",
                    user
                )

            );

        }
    );



    // Sync Firebase user with PostgreSQL
    syncUser = asyncHandler(
        async (
            req: any,
            res: Response
        ) => {


            const {
                email,
                display_name,
                store_name
            } = req.body;


            const user =
                await userService.syncUser(

                    req.user.firebase_uid,

                    email,

                    display_name,
                    
                    store_name

                );


            res.status(200).json(

                new ApiResponse(
                    "User synchronized successfully",
                    user
                )

            );

        }
    );

    // Update phone number
    updatePhone = asyncHandler(
        async (req: any, res: Response) => {
            const { phone } = req.body;
            
            // Allow empty phone string to remove phone number
            if (phone === undefined) {
                return res.status(400).json(
                    new ApiResponse("Phone number is required (can be empty string)", null)
                );
            }

            const user = await userService.getUserByFirebaseUid(req.user.firebase_uid);
            
            // We need to import userRepository to update directly, or add it to userService
            // Let's require the repository here since it's a simple update
            const { default: userRepository } = require("../repositories/user.repository");
            
            const updatedUser = await userRepository.updatePhone(user.id, phone);

            res.status(200).json(
                new ApiResponse("Phone number updated successfully", updatedUser)
            );
        }
    );

}


export default new UserController();