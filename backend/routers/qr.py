from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
from dependencies import get_current_user

router = APIRouter(prefix="/qr", tags=["qr"])

@router.get("/sanity-check")
def sanity_check():
    return {"status": "sane"}

@router.post("/generate/{pass_id}")
def generate_qr(
    pass_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    gate_pass = db.query(models.GatePassRequest).filter(models.GatePassRequest.pass_id == pass_id).first()
    
    if not gate_pass:
        raise HTTPException(status_code=404, detail="Pass not found")
        
    if current_user.role == "STUDENT" and gate_pass.student_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this pass QR")
        
    if gate_pass.status != "APPROVED":
        raise HTTPException(status_code=400, detail="Cannot generate QR for non-approved pass")
        
    qr_content = f"UMS-PASS:{gate_pass.pass_id}:{gate_pass.student_id}:APPROVED"
    return qr_content

@router.post("/scan")
def scan_qr(
    qr_data: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    user_role = current_user.role.strip().upper() if current_user.role else ""
    if user_role != "SECURITY":
         raise HTTPException(status_code=403, detail="Only security can scan passes")

    parts = qr_data.split(":")
    if len(parts) < 2 or parts[0] != "UMS-PASS":
        raise HTTPException(status_code=400, detail="Invalid QR Code Format")
    
    try:
        pass_id = int(parts[1])
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Pass ID in QR")
    
    gate_pass = db.query(models.GatePassRequest).filter(models.GatePassRequest.pass_id == pass_id).first()
    if not gate_pass:
        raise HTTPException(status_code=404, detail="Pass not found in system")
    
    if gate_pass.status != "APPROVED":
        raise HTTPException(status_code=400, detail=f"Pass is {gate_pass.status}, not APPROVED")

    previous_logs = db.query(models.GateSecurityLog).filter(models.GateSecurityLog.pass_id == pass_id).all()
    scan_type = "EXIT" if len(previous_logs) % 2 == 0 else "ENTRY"
    
    new_log = models.GateSecurityLog(
        pass_id=pass_id,
        security_id=current_user.user_id,
        scan_type=scan_type,
        gate_location="Main Gate"
    )
    
    db.add(new_log)
    db.commit()
    
    student = db.query(models.User).filter(models.User.user_id == gate_pass.student_id).first()
    
    return {
        "status": "SUCCESS",
        "type": scan_type,
        "student_name": student.full_name if student else "Unknown",
        "pass_type": gate_pass.pass_type,
        "reason": gate_pass.reason
    }
