from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Text, BigInteger
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    user_id = Column(BigInteger, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    phone = Column(String(15))
    role = Column(String(30), nullable=False) # STUDENT, FACULTY, SECURITY, VENDOR, ADMIN, PARENT
    password_hash = Column(Text, nullable=False)
    status = Column(String(20), default="ACTIVE") # ACTIVE, INACTIVE, BLOCKED
    created_at = Column(DateTime, default=datetime.utcnow)

class Hostel(Base):
    __tablename__ = "hostels"
    hostel_id = Column(BigInteger, primary_key=True, index=True)
    hostel_name = Column(String(100), nullable=False)
    hostel_type = Column(String(20)) # BOYS, GIRLS
    warden_id = Column(BigInteger, ForeignKey("users.user_id"))
    warden = relationship("User")

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    student_id = Column(BigInteger, ForeignKey("users.user_id"), primary_key=True)
    reg_no = Column(String(30), unique=True, nullable=False)
    department = Column(String(80))
    program = Column(String(50))
    year_of_study = Column(Integer)
    hostel_id = Column(BigInteger, ForeignKey("hostels.hostel_id"))
    room_no = Column(String(20))
    parent_id = Column(BigInteger, ForeignKey("users.user_id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", foreign_keys=[student_id])
    hostel = relationship("Hostel")
    parent = relationship("User", foreign_keys=[parent_id])

class GatePassRequest(Base):
    __tablename__ = "gate_pass_requests"
    pass_id = Column(BigInteger, primary_key=True, index=True)
    student_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    pass_type = Column(String(30), nullable=False) # DAY_PASS, NIGHT_PASS, EMERGENCY_PASS, VENDOR_PASS
    reason = Column(Text, nullable=False)
    from_datetime = Column(DateTime, nullable=False)
    expected_return = Column(DateTime, nullable=False)
    status = Column(String(20), default="PENDING") # PENDING, APPROVED, REJECTED, CANCELLED, EXPIRED
    requested_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User")

class GatePassApproval(Base):
    __tablename__ = "gate_pass_approvals"
    approval_id = Column(BigInteger, primary_key=True, index=True)
    pass_id = Column(BigInteger, ForeignKey("gate_pass_requests.pass_id"), nullable=False)
    approver_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    decision = Column(String(20)) # APPROVED, REJECTED
    remarks = Column(Text)
    decision_time = Column(DateTime, default=datetime.utcnow)
    
    gate_pass_request = relationship("GatePassRequest")
    approver = relationship("User")

class GatePassQR(Base):
    __tablename__ = "gate_pass_qr"
    qr_id = Column(BigInteger, primary_key=True, index=True)
    pass_id = Column(BigInteger, ForeignKey("gate_pass_requests.pass_id"), unique=True, nullable=False)
    qr_code_data = Column(Text, nullable=False)
    generated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    gate_pass_request = relationship("GatePassRequest")

class GateSecurityLog(Base):
    __tablename__ = "gate_security_logs"
    log_id = Column(BigInteger, primary_key=True, index=True)
    pass_id = Column(BigInteger, ForeignKey("gate_pass_requests.pass_id"), nullable=False)
    security_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    scan_type = Column(String(10)) # EXIT, ENTRY
    scan_time = Column(DateTime, default=datetime.utcnow)
    gate_location = Column(String(100))
    remarks = Column(Text)
    
    gate_pass_request = relationship("GatePassRequest")
    security = relationship("User")

class VendorPass(Base):
    __tablename__ = "vendor_passes"
    vendor_pass_id = Column(BigInteger, primary_key=True, index=True)
    vendor_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    company_name = Column(String(120))
    service_type = Column(String(100))
    valid_from = Column(DateTime, nullable=False)
    valid_until = Column(DateTime, nullable=False)
    assigned_zone = Column(String(100))
    status = Column(String(20), default="ACTIVE") # ACTIVE, EXPIRED, BLOCKED
    
    vendor = relationship("User")

class ParentNotification(Base):
    __tablename__ = "parent_notifications"
    notification_id = Column(BigInteger, primary_key=True, index=True)
    student_id = Column(BigInteger, ForeignKey("users.user_id"))
    parent_id = Column(BigInteger, ForeignKey("users.user_id"))
    pass_id = Column(BigInteger, ForeignKey("gate_pass_requests.pass_id"))
    message = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    
    student = relationship("User", foreign_keys=[student_id])
    parent = relationship("User", foreign_keys=[parent_id])
    gate_pass_request = relationship("GatePassRequest")

class GatePassPolicy(Base):
    __tablename__ = "gate_pass_policies"
    policy_id = Column(BigInteger, primary_key=True, index=True)
    max_passes_month = Column(Integer, default=5)
    night_exit_allowed = Column(Boolean, default=False)
    fee_due_block = Column(Boolean, default=True)
    parent_consent_required = Column(Boolean, default=True)
    updated_by = Column(BigInteger, ForeignKey("users.user_id"))
    updated_at = Column(DateTime, default=datetime.utcnow)
    
    updater = relationship("User")
