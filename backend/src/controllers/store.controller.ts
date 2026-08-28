import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import storeService from "../services/store.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class StoreController {

    createStore = asyncHandler(
    async (req: Request, res: Response) => {

        const { name } = req.body;
        const store = await storeService.createStore(name);

        res.status(201).json(
            new ApiResponse(
                "Store created successfully",
                store
            )
        );

    }
);

getMyStore = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const store = await storeService.getStoreById(store_id);

        res.status(200).json(
            new ApiResponse(
                "Store fetched successfully",
                store
            )
        );
    }
);

updateMyStore = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const updatedStore = await storeService.updateStore(
            store_id,
            req.body
        );

        res.status(200).json(
            new ApiResponse(
                "Store updated successfully",
                updatedStore
            )
        );
    }
);

getAllStores = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        // Only return the user's own store to enforce isolation
        const store = await storeService.getStoreById(store_id);

        res.status(200).json(
            new ApiResponse(
                "Stores fetched successfully",
                [store]
            )
        );

    }
);

getStoreById = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        
        if (id !== store_id) {
             throw new AppError("You can only access your own store", 403);
        }

        const store = await storeService.getStoreById(id as string);

        res.status(200).json(
            new ApiResponse(
                "Store fetched successfully",
                store
            )
        );

    }
);

updateStore = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        
        if (id !== store_id) {
             throw new AppError("You can only update your own store", 403);
        }

        const updatedStore = await storeService.updateStore(
            id as string,
            req.body
        );

        res.status(200).json(
            new ApiResponse(
                "Store updated successfully",
                updatedStore
            )
        );

    }
);

deleteStore = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        
        if (id !== store_id) {
             throw new AppError("You can only delete your own store", 403);
        }

        const deletedStore = await storeService.deleteStore(id as string);

        res.status(200).json(
            new ApiResponse(
                "Store deleted successfully",
                deletedStore
            )
        );

    }
);

}

export default new StoreController();