from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models, schemas, auth_utils
from dependencies import get_current_user
from datetime import datetime, timedelta

router = APIRouter(prefix="/gate-passes", tags=["gate-passes"])

@router.post("/", response_model=schemas.GatePassRequestResponse)
def apply_for_pass(
    pass_data: schemas.GatePassRequestCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "STUDENT":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can apply for gate passes"
        )

    # Policy Check: No Day Pass after 7 PM (19:00)
    # Since we are on a Indian user's system (IST), we handle time checks carefully.
    
    # Get current IST time
    ist_now = datetime.utcnow() + timedelta(hours=5, minutes=30)
    
    # For return time, the frontend sends the local time selected by the student.
    # We should treat the incoming hours directly as the "intended" local hours.
    local_return_hour = pass_data.expected_return.hour
    
    # Check 1: Current Application Time (Is it already evening?)
    if pass_data.pass_type == "DAY_PASS" and ist_now.hour >= 19:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="It is currently after 7 PM. You cannot apply for a Day Pass now. please request a Night Pass."
        )
    
    # Check 2: Planned Return Time (Is the planned return after 7 PM?)
    if pass_data.pass_type == "DAY_PASS" and local_return_hour >= 19:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A Day Pass requires returning to campus BEFORE 7 PM. If you plan to return late, please request a Night Pass."
        )
    
    new_pass = models.GatePassRequest(
        student_id=current_user.user_id,
        pass_type=pass_data.pass_type,
        reason=pass_data.reason,
        from_datetime=pass_data.from_datetime,
        expected_return=pass_data.expected_return,
        status="PENDING"
    )
    db.add(new_pass)
    db.commit()
    db.refresh(new_pass)
    return new_pass

@router.get("/stats", response_model=schemas.StudentStats)
def get_student_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "STUDENT":
        raise HTTPException(status_code=403, detail="Only students can view these stats")
        
    # Standard Quotas (could be moved to DB policy later)
    MAX_DAY = 10
    MAX_NIGHT = 5
    
    # Current month passes
    now = datetime.utcnow()
    month_start = datetime(now.year, now.month, 1)
    
    passes = db.query(models.GatePassRequest).filter(
        models.GatePassRequest.student_id == current_user.user_id
    ).all()
    
    total = len(passes)
    pending = len([p for p in passes if p.status == "PENDING"])
    approved = len([p for p in passes if p.status == "APPROVED"])
    
    # Calculate used in current month
    month_passes = db.query(models.GatePassRequest).filter(
        models.GatePassRequest.student_id == current_user.user_id,
        models.GatePassRequest.requested_at >= month_start,
        models.GatePassRequest.status == "APPROVED"
    ).all()
    
    used_day = len([p for p in month_passes if p.pass_type == "DAY_PASS"])
    used_night = len([p for p in month_passes if p.pass_type == "NIGHT_PASS"])
    
    return {
        "total_passes": total,
        "pending_passes": pending,
        "approved_passes": approved,
        "day_leaves_left": max(0, MAX_DAY - used_day),
        "night_leaves_left": max(0, MAX_NIGHT - used_night),
        "max_day_leaves": MAX_DAY,
        "max_night_leaves": MAX_NIGHT
    }

@router.get("/", response_model=list[schemas.GatePassRequestResponse])
def list_my_passes(
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Base query with outer join to get remarks if they exist (from approvals table)
    results = db.query(
        models.GatePassRequest,
        models.GatePassApproval.remarks
    ).outerjoin(
        models.GatePassApproval, models.GatePassRequest.pass_id == models.GatePassApproval.pass_id
    )
    
    if current_user.role == "STUDENT":
        results = results.filter(models.GatePassRequest.student_id == current_user.user_id)
    elif current_user.role in ["FACULTY", "ADMIN", "WARDEN"]:
        pass # No filter
    else:
        return []
        
    if status:
        results = results.filter(models.GatePassRequest.status == status)
        
    final_results = results.order_by(models.GatePassRequest.requested_at.desc()).all()
    
    # Process results to match the schema (GatePassRequest objects with remarks attached)
    output = []
    for req, remarks in final_results:
        # Create a copy of the request object or a dict to avoid modifying the SQLAlchemy object if not needed
        # But Pantic and SQLAlchemy work well if we set the attribute
        req.remarks = remarks
        output.append(req)
        
    return output

@router.get("/analytics", response_model=schemas.AnalyticsStats)
def get_analytics(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    user_role = current_user.role.strip().upper() if current_user.role else ""
    if user_role not in ["FACULTY", "ADMIN", "WARDEN"]:
         raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only faculty/admin/warden can view analytics"
        )
        
    # Total requests
    total = db.query(models.GatePassRequest).count()
    
    # Status Counts
    status_counts = db.query(
        models.GatePassRequest.status, func.count(models.GatePassRequest.status)
    ).group_by(models.GatePassRequest.status).all()
    
    status_dict = {s: c for s, c in status_counts}
    
    # Type Counts
    type_counts = db.query(
        models.GatePassRequest.pass_type, func.count(models.GatePassRequest.pass_type)
    ).group_by(models.GatePassRequest.pass_type).all()
    
    type_dict = {t: c for t, c in type_counts}
    
    # 3. Requests by Day (Last 7 days)
    # Note: SQLite vs Postgres date functions differ. adjusting for Postgres (assumed from init_db)
    # Using simple date truncation. 
    # For now, let's just get all and aggregate in python if SQL is tricky without knowing dialect certainty, 
    # but we know it's Postgres.
    
    start_date = datetime.utcnow() - timedelta(days=7)
    
    daily_stats = db.query(
        func.date(models.GatePassRequest.requested_at).label('date'),
        func.count(models.GatePassRequest.pass_id)
    ).filter(models.GatePassRequest.requested_at >= start_date)\
    .group_by('date').all()
    
    requests_by_day = {str(d): c for d, c in daily_stats}
    
    # 4. Approval Outcomes (Approved vs Rejected)
    outcome_counts = db.query(
        models.GatePassApproval.decision, func.count(models.GatePassApproval.decision)
    ).group_by(models.GatePassApproval.decision).all()
    
    outcome_dict = {d: c for d, c in outcome_counts}

    # 5. Top Reasons for Leave
    reasons = db.query(
        models.GatePassRequest.reason, func.count(models.GatePassRequest.pass_id)
    ).group_by(models.GatePassRequest.reason)\
    .order_by(func.count(models.GatePassRequest.pass_id).desc())\
    .limit(5).all()
    
    reason_dict = {r: c for r, c in reasons}

    # 6. Common Rejection Remarks
    rejections = db.query(
        models.GatePassApproval.remarks, func.count(models.GatePassApproval.approval_id)
    ).filter(models.GatePassApproval.decision == "REJECTED")\
    .group_by(models.GatePassApproval.remarks)\
    .order_by(func.count(models.GatePassApproval.approval_id).desc())\
    .limit(5).all()
    
    rejection_dict = {rem: c for rem, c in rejections if rem}

    # 7. Top Requesting Students
    top_students = db.query(
        models.User.full_name, func.count(models.GatePassRequest.pass_id)
    ).join(models.GatePassRequest, models.GatePassRequest.student_id == models.User.user_id)\
    .group_by(models.User.user_id, models.User.full_name)\
    .order_by(func.count(models.GatePassRequest.pass_id).desc())\
    .limit(5).all()
    
    top_students_dict = {name: count for name, count in top_students}

    return {
        "total_requests": total,
        "status_counts": status_dict,
        "type_counts": type_dict,
        "requests_by_day": requests_by_day,
        "outcome_counts": outcome_dict,
        "reason_counts": reason_dict,
        "rejection_remarks_counts": rejection_dict,
        "top_students_counts": top_students_dict
    }

@router.post("/{pass_id}/approve", response_model=schemas.GatePassApprovalResponse)
def approve_or_reject_pass(
    pass_id: int,
    approval_data: schemas.GatePassApprovalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    user_role = current_user.role.strip().upper() if current_user.role else ""
    print(f"DEBUG: Approval attempt by {current_user.email} with role '{user_role}' (raw: '{current_user.role}')")
    
    if user_role not in ["FACULTY", "ADMIN", "WARDEN"]:
        print(f"DEBUG: Role '{user_role}' denied.")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only faculty/admin/warden can approve passes"
        )
    
    pass_request = db.query(models.GatePassRequest).filter(models.GatePassRequest.pass_id == pass_id).first()
    if not pass_request:
        raise HTTPException(status_code=404, detail="Pass request not found")
    
    if pass_request.status != "PENDING":
        raise HTTPException(status_code=400, detail="Cannot approve/reject non-pending request")
    
    pass_request.status = approval_data.decision # APPROVED or REJECTED
    
    new_approval = models.GatePassApproval(
        pass_id=pass_id,
        approver_id=current_user.user_id,
        decision=approval_data.decision,
        remarks=approval_data.remarks
    )
    db.add(new_approval)
    db.commit()
    db.refresh(new_approval)
    return new_approval
