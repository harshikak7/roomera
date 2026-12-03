
from pydantic import BaseModel, EmailStr, Field


class RequestOtpPayload(BaseModel):
    email: EmailStr


class VerifyOtpPayload(BaseModel):
    challenge_id: str = Field(min_length=36, max_length=36)
    otp: str = Field(pattern=r"^[0-9]{6}$")


class AuthMessageResponse(BaseModel):
    message: str
    challenge_id: str | None = None


class AuthStudentResponse(BaseModel):
    student_code: str
    full_name: str
    institutional_email: EmailStr
