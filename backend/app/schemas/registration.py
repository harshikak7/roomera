
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegistrationRequestPayload(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    institutional_email: EmailStr
    student_code: str = Field(min_length=1, max_length=50)
    course: str = Field(min_length=2, max_length=100)
    academic_year: int = Field(ge=1, le=10)
    message: str | None = Field(default=None, max_length=1000)

    model_config = ConfigDict(str_strip_whitespace=True)


class RegistrationRequestResponse(BaseModel):
    message: str
