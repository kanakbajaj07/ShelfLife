from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.forecast import router as forecast_router


app = FastAPI(
    title="ShelfLife ML Service",
    description="AI/ML service for ShelfLife",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(forecast_router)


@app.get("/")
def read_root():

    return {
        "message":
        "ShelfLife ML Service API is running. Go to /docs for API documentation."
    }


@app.get("/health")
def health_check():

    return {
        "success": True,
        "message": "ShelfLife ML Service is running"
    }