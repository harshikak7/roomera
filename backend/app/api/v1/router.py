
from fastapi import APIRouter

from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.students import router as students_router
from app.api.v1.endpoints.registration import router as registration_router
from app.api.v1.endpoints.discover import router as discover_router
from app.api.v1.endpoints.chats import router as chats_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(students_router)
api_router.include_router(registration_router)
api_router.include_router(discover_router)
api_router.include_router(chats_router)