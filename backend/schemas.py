from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# Login Schema
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Gate Pass Schemas
class GatePassRequestCreate(BaseModel):
    pass_type: str
    reason: str
    from_datetime: datetime
    expected_return: datetime

class GatePassRequestResponse(GatePassRequestCreate):
    pass_id: int
    student_id: int
    status: str
    remarks: Optional[str] = None
    requested_at: datetime
    class Config:
        from_attributes = True


class GatePassApprovalCreate(BaseModel):
    decision: str
    remarks: Optional[str] = None

class GatePassApprovalResponse(GatePassApprovalCreate):
    approval_id: int
    approver_id: int
    decision_time: datetime
    class Config:
        from_attributes = True

class QRScanRequest(BaseModel):
    qr_data: str
    scan_type: str # ENTRY or EXIT
    gate_location: str

class StudentStats(BaseModel):
    total_passes: int
    pending_passes: int
    approved_passes: int
    day_leaves_left: int
    night_leaves_left: int
    max_day_leaves: int
    max_night_leaves: int

class AnalyticsStats(BaseModel):
    total_requests: int
    status_counts: dict
    type_counts: dict
    requests_by_day: dict
    outcome_counts: dict
    reason_counts: dict
    rejection_remarks_counts: dict
    top_students_counts: dict

