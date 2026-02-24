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
    # 1. Fetch pass
    gate_pass = db.query(models.GatePassRequest).filter(models.GatePassRequest.pass_id == pass_id).first()
    
    if not gate_pass:
        raise HTTPException(status_code=404, detail="Pass not found")
        
    # 2. Verify ownership (unless faculty/admin scanning it, but this endpoint is for generating/viewing)
    # Only the student who owns it should be able to generate/view it? 
    # Or maybe faculty can view it too? For now, restrict to owner or admin.
    if current_user.role == "STUDENT" and gate_pass.student_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this pass QR")
        
    # 3. Verify status
    if gate_pass.status != "APPROVED":
        raise HTTPException(status_code=400, detail="Cannot generate QR for non-approved pass")
        
    # 4. Generate QR Content
    # Format: UMS-PASS:<PASS_ID>:<STUDENT_ID>:<TIMESTAMP_OR_HASH>
    # Simple version for now
    qr_content = f"UMS-PASS:{gate_pass.pass_id}:{gate_pass.student_id}:APPROVED"
    
    # Return as a string. FastAPI will serialize it to a JSON string.
    # Frontend response.json() will decode it to the actual string.
    return qr_content
