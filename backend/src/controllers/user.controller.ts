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

}


export default new UserController();