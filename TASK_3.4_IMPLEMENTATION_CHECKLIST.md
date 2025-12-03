# 📋 Task 3.4: Donations System - Implementation Checklist

## 🎯 Goal
Implement a complete donations system with PayNow payment method, email notifications, and admin confirmation workflow.

---

## 📝 Quick Overview

### Endpoints to Implement

**User Endpoints:**
1. **`GET /api/donations/config`** - Get PayNow configuration (UEN, QR code info)
2. **`POST /api/donations`** - Create donation record (after PayNow transfer)
3. **`GET /api/donations/me`** - View my donation history

**Admin Endpoints:**
4. **`GET /api/admin/donations`** - List all donations (with filters)
5. **`PATCH /api/admin/donations/{id}`** - Confirm donation received

---

## 🔄 Donation Flow (PayNow Method)

### Step-by-Step Process

```
1. User → GET /api/donations/config
   ↓ Returns PayNow UEN and amount

2. User → Opens banking app
   ↓ Scans PayNow QR code or enters UEN manually
   ↓ Enters donation amount
   ↓ Completes transfer

3. User → POST /api/donations
   ↓ Creates donation record (status: "pending")
   ↓ Backend sends confirmation email to user
   ↓ Returns donation ID and "pending confirmation" message

4. User → Receives email:
   "Thank you for your donation!
    We'll confirm once we receive your payment.
    Reference: DON-12345"

5. Admin → Checks bank account
   ↓ Sees incoming PayNow transfer

6. Admin → PATCH /api/admin/donations/{id}
   ↓ Marks donation as "confirmed"
   ↓ Backend sends confirmation email to user

7. User → Receives email:
   "Your donation has been confirmed!
    Thank you for your support.
    Tax receipt: [Download]"
```

---

## 📋 Implementation Checklist

### Phase 1: Review Existing Models ✅
- [ ] Check `models/donations.py` for existing models
- [ ] Verify `DonationCreate` exists
- [ ] Verify `DonationResponse` exists
- [ ] Verify `DonationConfirm` exists
- [ ] Verify `PayNowConfig` exists

### Phase 2: Add Email Configuration
- [ ] Add email settings to `config.py`
- [ ] Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`
- [ ] Add `FROM_EMAIL` for donation notifications
- [ ] Add to `.env` file

### Phase 3: Create Email Utility Functions
- [ ] Create `send_donation_confirmation_email()` - User receives after creating donation
- [ ] Create `send_donation_verified_email()` - User receives after admin confirms
- [ ] Use HTML email templates for professional look
- [ ] Include donation details (amount, reference, date)

### Phase 4: Create User Donation Endpoints
- [ ] Create `backend/app/api/donations.py`
- [ ] Implement `GET /api/donations/config`
- [ ] Implement `POST /api/donations`
- [ ] Implement `GET /api/donations/me`

### Phase 5: Create Admin Donation Endpoints
- [ ] Create `backend/app/api/admin/admin_donations.py`
- [ ] Implement `GET /api/admin/donations`
- [ ] Implement `PATCH /api/admin/donations/{id}`

### Phase 6: Add PayNow Configuration
- [ ] Add PayNow UEN to `.env`
- [ ] Add organization name
- [ ] Document QR code generation (frontend task)

### Phase 7: Update main.py
- [ ] Import donation routers
- [ ] Register user donations router
- [ ] Register admin donations router

### Phase 8: Test All Endpoints
- [ ] Test config retrieval
- [ ] Test donation creation
- [ ] Test email sending
- [ ] Test admin confirmation
- [ ] Test donation listing

---

## 🔍 Detailed Implementation

### Email Configuration

**Add to `backend/app/core/config.py`:**
```python
class Settings(BaseSettings):
    # ... existing settings ...

    # Email Configuration
    SMTP_HOST: str = "smtp.gmail.com"  # or your SMTP provider
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    FROM_EMAIL: str = "noreply@yourdomain.com"

    # Organization Details
    ORG_NAME: str = "Hud Courses Platform"
    PAYNOW_UEN: Optional[str] = None
```

**Add to `backend/.env`:**
```bash
# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
FROM_EMAIL=noreply@hudcourses.com

# Organization Details
ORG_NAME=Hud Courses Platform
PAYNOW_UEN=123456789A  # Your UEN number
```

---

### Email Utility Functions

**Create `backend/app/core/email.py`:**
```python
"""
Email utility functions for sending notifications.
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from app.core.config import settings


def send_email(to_email: str, subject: str, html_body: str):
    """
    Send HTML email via SMTP.

    Args:
        to_email: Recipient email address
        subject: Email subject
        html_body: HTML content of email
    """
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        print(f"⚠️  Email not configured. Would send to {to_email}: {subject}")
        return

    msg = MIMEMultipart('alternative')
    msg['From'] = settings.FROM_EMAIL
    msg['To'] = to_email
    msg['Subject'] = subject

    html_part = MIMEText(html_body, 'html')
    msg.attach(html_part)

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)

        print(f"✅ Email sent to {to_email}: {subject}")
    except Exception as e:
        print(f"❌ Failed to send email to {to_email}: {str(e)}")


def send_donation_confirmation_email(
    to_email: str,
    donor_name: str,
    amount_cents: int,
    currency: str,
    donation_id: str,
    reference: str
):
    """
    Send confirmation email when user creates donation.

    This is sent immediately after donation is created (status: pending).
    """
    amount_display = f"{currency} {amount_cents / 100:.2f}"

    subject = "Thank You for Your Donation!"

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ background: #f9f9f9; padding: 20px; }}
            .amount {{ font-size: 24px; font-weight: bold; color: #4CAF50; }}
            .reference {{ background: #fff; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; padding: 20px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Thank You for Your Donation!</h1>
            </div>
            <div class="content">
                <p>Dear {donor_name or 'Donor'},</p>

                <p>Thank you for your generous donation to <strong>{settings.ORG_NAME}</strong>!</p>

                <p>We have received your donation submission:</p>

                <div class="reference">
                    <p><strong>Donation Amount:</strong> <span class="amount">{amount_display}</span></p>
                    <p><strong>Reference Number:</strong> {reference}</p>
                    <p><strong>Date:</strong> {datetime.now().strftime("%B %d, %Y at %I:%M %p")}</p>
                    <p><strong>Payment Method:</strong> PayNow</p>
                </div>

                <h3>⏳ Pending Confirmation</h3>
                <p>Your donation is currently <strong>pending confirmation</strong>. We will verify the payment in our bank account and confirm your donation within 1-2 business days.</p>

                <p>You will receive another email once your donation has been confirmed.</p>

                <h3>📝 What's Next?</h3>
                <ol>
                    <li>We'll check our bank account for your PayNow transfer</li>
                    <li>Once confirmed, you'll receive a confirmation email</li>
                    <li>A tax receipt will be available for download</li>
                </ol>

                <p>If you have any questions about your donation, please reply to this email with your reference number.</p>

                <p>With gratitude,<br>
                <strong>{settings.ORG_NAME} Team</strong></p>
            </div>
            <div class="footer">
                <p>This is an automated email. Please do not reply directly to this message.</p>
                <p>&copy; {datetime.now().year} {settings.ORG_NAME}. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """

    send_email(to_email, subject, html_body)


def send_donation_verified_email(
    to_email: str,
    donor_name: str,
    amount_cents: int,
    currency: str,
    donation_id: str,
    reference: str,
    message: str = None
):
    """
    Send confirmation email when admin verifies donation.

    This is sent after admin confirms payment received (status: confirmed).
    """
    amount_display = f"{currency} {amount_cents / 100:.2f}"

    subject = "Your Donation Has Been Confirmed!"

    message_html = ""
    if message:
        message_html = f"""
        <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
            <p><strong>Your Message:</strong></p>
            <p><em>"{message}"</em></p>
        </div>
        """

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ background: #f9f9f9; padding: 20px; }}
            .amount {{ font-size: 24px; font-weight: bold; color: #4CAF50; }}
            .confirmed {{ background: #d4edda; padding: 15px; border-left: 4px solid #28a745; margin: 20px 0; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; padding: 20px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>✅ Donation Confirmed!</h1>
            </div>
            <div class="content">
                <p>Dear {donor_name or 'Donor'},</p>

                <p>Great news! Your donation has been <strong>confirmed</strong>.</p>

                <div class="confirmed">
                    <p><strong>Donation Amount:</strong> <span class="amount">{amount_display}</span></p>
                    <p><strong>Reference Number:</strong> {reference}</p>
                    <p><strong>Confirmed Date:</strong> {datetime.now().strftime("%B %d, %Y at %I:%M %p")}</p>
                    <p><strong>Status:</strong> <span style="color: #28a745;">✅ Confirmed</span></p>
                </div>

                {message_html}

                <h3>🙏 Thank You!</h3>
                <p>Your generous support helps us continue our mission. We are deeply grateful for your contribution.</p>

                <h3>📄 Tax Receipt</h3>
                <p>A tax-deductible receipt for your donation is available. You can download it from your donation history in your account dashboard.</p>

                <p>If you have any questions, please don't hesitate to contact us.</p>

                <p>With heartfelt thanks,<br>
                <strong>{settings.ORG_NAME} Team</strong></p>
            </div>
            <div class="footer">
                <p>This is an automated email. Please do not reply directly to this message.</p>
                <p>&copy; {datetime.now().year} {settings.ORG_NAME}. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """

    send_email(to_email, subject, html_body)
```

---

### Endpoint 1: GET /api/donations/config

**Purpose**: Get PayNow configuration for making donation

**Logic:**
```python
@router.get("/config", response_model=PayNowConfig)
async def get_donation_config():
    """
    Get PayNow configuration for donations.

    Returns UEN and organization details for PayNow transfer.
    Frontend can use this to generate QR code.
    """
    if not settings.PAYNOW_UEN:
        raise HTTPException(
            status_code=503,
            detail="Donation system not configured"
        )

    return PayNowConfig(
        uen=settings.PAYNOW_UEN,
        organization_name=settings.ORG_NAME,
        currency="SGD",
        proxy_type="UEN",
        proxy_value=settings.PAYNOW_UEN
    )
```

**Response:**
```json
{
  "uen": "123456789A",
  "organization_name": "Hud Courses Platform",
  "currency": "SGD",
  "proxy_type": "UEN",
  "proxy_value": "123456789A"
}
```

---

### Endpoint 2: POST /api/donations

**Purpose**: Create donation record after user completes PayNow transfer

**Validation Rules (Online Transaction Compliance):**
1. ✅ Amount must be positive (> 0)
2. ✅ User must be authenticated
3. ✅ Email must be valid
4. ✅ Payment record created (audit trail)
5. ✅ Initial status: "pending" (not "completed")
6. ✅ Reference number generated (DON-{timestamp}-{random})
7. ✅ User receives immediate email confirmation
8. ✅ Requires admin verification before marked as "confirmed"

**Logic:**
```python
@router.post("", response_model=DonationResponse, status_code=201)
async def create_donation(
    donation: DonationCreate,
    user_id: str = Depends(get_current_user_id)
):
    """
    Create a donation record after PayNow transfer.

    IMPORTANT: This creates a "pending" donation.
    Admin must confirm payment received before it's marked "confirmed".

    User receives email confirmation immediately.
    """
    db = get_db()

    # Validate amount
    if donation.amount_cents <= 0:
        raise HTTPException(
            status_code=400,
            detail="Donation amount must be greater than zero"
        )

    # Validate email if provided
    if donation.donor_email:
        # Email validation happens in Pydantic model
        pass

    # Generate unique reference number
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    random_suffix = str(uuid4())[:6].upper()
    reference = f"DON-{timestamp}-{random_suffix}"

    # Create payment record first (audit trail)
    payment_data = {
        "user_id": user_id,
        "amount_cents": donation.amount_cents,
        "currency": donation.currency or "SGD",
        "provider": "paynow",
        "provider_payment_id": reference,
        "status": "pending",  # NOT "completed" until admin confirms
        "metadata": {
            "donation": True,
            "reference": reference,
            "donor_name": donation.donor_name,
            "message": donation.message
        }
    }

    payment_result = db.table("payments").insert(payment_data).execute()

    if not payment_result.data:
        raise HTTPException(
            status_code=500,
            detail="Failed to create payment record"
        )

    payment_id = payment_result.data[0]["id"]

    # Create donation record
    donation_data = {
        "user_id": user_id,
        "payment_id": payment_id,
        "amount_cents": donation.amount_cents,
        "currency": donation.currency or "SGD",
        "donor_name": donation.donor_name,
        "donor_email": donation.donor_email,
        "message": donation.message,
        "is_anonymous": donation.is_anonymous or False,
        "status": "pending",  # Requires admin confirmation
        "reference": reference
    }

    donation_result = db.table("donations").insert(donation_data).execute()

    if not donation_result.data:
        raise HTTPException(
            status_code=500,
            detail="Failed to create donation"
        )

    created_donation = donation_result.data[0]

    # Send confirmation email to user
    if donation.donor_email:
        try:
            send_donation_confirmation_email(
                to_email=donation.donor_email,
                donor_name=donation.donor_name,
                amount_cents=donation.amount_cents,
                currency=donation.currency or "SGD",
                donation_id=created_donation["id"],
                reference=reference
            )
        except Exception as e:
            # Don't fail the donation if email fails
            print(f"Failed to send confirmation email: {str(e)}")

    return DonationResponse(
        id=created_donation["id"],
        user_id=created_donation["user_id"],
        payment_id=created_donation["payment_id"],
        amount_cents=created_donation["amount_cents"],
        currency=created_donation["currency"],
        donor_name=created_donation.get("donor_name"),
        donor_email=created_donation.get("donor_email"),
        message=created_donation.get("message"),
        is_anonymous=created_donation.get("is_anonymous", False),
        status=created_donation["status"],
        reference=created_donation.get("reference"),
        confirmed_by=None,
        confirmed_at=None,
        created_at=created_donation["created_at"]
    )
```

**Response:**
```json
{
  "id": "donation-uuid",
  "user_id": "user_clerk_id",
  "payment_id": "payment-uuid",
  "amount_cents": 10000,
  "currency": "SGD",
  "donor_name": "John Doe",
  "donor_email": "john@example.com",
  "message": "Keep up the great work!",
  "is_anonymous": false,
  "status": "pending",
  "reference": "DON-20251129120000-A1B2C3",
  "confirmed_by": null,
  "confirmed_at": null,
  "created_at": "2025-11-29T12:00:00Z"
}
```

---

### Endpoint 3: GET /api/donations/me

**Purpose**: User views their donation history

**Logic:**
```python
@router.get("/me", response_model=List[DonationResponse])
async def get_my_donations(user_id: str = Depends(get_current_user_id)):
    """
    Get current user's donation history.

    Shows all donations with their status (pending/confirmed).
    """
    db = get_db()

    donations_result = db.table("donations").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()

    if not donations_result.data:
        return []

    donations = []
    for donation in donations_result.data:
        donations.append(DonationResponse(
            id=donation["id"],
            user_id=donation["user_id"],
            payment_id=donation["payment_id"],
            amount_cents=donation["amount_cents"],
            currency=donation["currency"],
            donor_name=donation.get("donor_name"),
            donor_email=donation.get("donor_email"),
            message=donation.get("message"),
            is_anonymous=donation.get("is_anonymous", False),
            status=donation["status"],
            reference=donation.get("reference"),
            confirmed_by=donation.get("confirmed_by"),
            confirmed_at=donation.get("confirmed_at"),
            created_at=donation["created_at"]
        ))

    return donations
```

---

### Endpoint 4: GET /api/admin/donations

**Purpose**: Admin views all donations with filters

**Logic:**
```python
@router.get("/donations", response_model=List[DonationResponse])
async def list_donations(
    status: Optional[str] = Query(None, description="Filter by status: pending, confirmed"),
    limit: int = Query(100, le=1000),
    offset: int = Query(0),
    admin: dict = Depends(require_admin)
):
    """
    List all donations (admin only).

    Can filter by status to see pending confirmations.
    """
    db = get_db()

    query = db.table("donations").select("*")

    if status:
        query = query.eq("status", status)

    query = query.order("created_at", desc=True).limit(limit).offset(offset)

    result = query.execute()

    donations = []
    for donation in result.data:
        donations.append(DonationResponse(
            id=donation["id"],
            user_id=donation["user_id"],
            payment_id=donation["payment_id"],
            amount_cents=donation["amount_cents"],
            currency=donation["currency"],
            donor_name=donation.get("donor_name"),
            donor_email=donation.get("donor_email"),
            message=donation.get("message"),
            is_anonymous=donation.get("is_anonymous", False),
            status=donation["status"],
            reference=donation.get("reference"),
            confirmed_by=donation.get("confirmed_by"),
            confirmed_at=donation.get("confirmed_at"),
            created_at=donation["created_at"]
        ))

    return donations
```

---

### Endpoint 5: PATCH /api/admin/donations/{id}

**Purpose**: Admin confirms donation received

**Validation Rules:**
1. ✅ Only admin can confirm
2. ✅ Donation must exist
3. ✅ Donation must be "pending" (can't re-confirm)
4. ✅ Payment record updated to "completed"
5. ✅ User receives confirmation email
6. ✅ Confirmation timestamp recorded
7. ✅ Admin ID recorded (audit trail)

**Logic:**
```python
@router.patch("/donations/{donation_id}", response_model=DonationResponse)
async def confirm_donation(
    donation_id: UUID,
    confirm_data: DonationConfirm,
    admin: dict = Depends(require_admin)
):
    """
    Confirm a donation has been received (admin only).

    This marks the donation as "confirmed" and:
    1. Updates payment status to "completed"
    2. Records admin who confirmed and timestamp
    3. Sends confirmation email to donor
    """
    db = get_db()

    # Get donation
    donation_result = db.table("donations").select("*").eq("id", str(donation_id)).execute()

    if not donation_result.data:
        raise HTTPException(status_code=404, detail="Donation not found")

    donation = donation_result.data[0]

    # Check if already confirmed
    if donation["status"] == "confirmed":
        raise HTTPException(
            status_code=400,
            detail="Donation already confirmed"
        )

    # Update donation status
    update_data = {
        "status": "confirmed",
        "confirmed_by": admin["user_id"],
        "confirmed_at": datetime.now(timezone.utc).isoformat()
    }

    donation_update = db.table("donations").update(update_data).eq("id", str(donation_id)).execute()

    if not donation_update.data:
        raise HTTPException(status_code=500, detail="Failed to update donation")

    # Update payment record to "completed"
    db.table("payments").update({"status": "completed"}).eq("id", donation["payment_id"]).execute()

    updated_donation = donation_update.data[0]

    # Send confirmation email to donor
    if donation.get("donor_email"):
        try:
            send_donation_verified_email(
                to_email=donation["donor_email"],
                donor_name=donation.get("donor_name"),
                amount_cents=donation["amount_cents"],
                currency=donation["currency"],
                donation_id=str(donation_id),
                reference=donation.get("reference"),
                message=donation.get("message")
            )
        except Exception as e:
            print(f"Failed to send verification email: {str(e)}")

    return DonationResponse(
        id=updated_donation["id"],
        user_id=updated_donation["user_id"],
        payment_id=updated_donation["payment_id"],
        amount_cents=updated_donation["amount_cents"],
        currency=updated_donation["currency"],
        donor_name=updated_donation.get("donor_name"),
        donor_email=updated_donation.get("donor_email"),
        message=updated_donation.get("message"),
        is_anonymous=updated_donation.get("is_anonymous", False),
        status=updated_donation["status"],
        reference=updated_donation.get("reference"),
        confirmed_by=updated_donation.get("confirmed_by"),
        confirmed_at=updated_donation.get("confirmed_at"),
        created_at=updated_donation["created_at"]
    )
```

---

## 🔒 Online Transaction Compliance Rules

### 1. Amount Validation
- ✅ Amount must be > 0
- ✅ Amount in cents (no decimals)
- ✅ Currency specified (default: SGD)

### 2. User Authentication
- ✅ All donation operations require authentication
- ✅ User ID tracked for audit trail
- ✅ User can only view their own donations

### 3. Payment Record (Audit Trail)
- ✅ Every donation creates payment record
- ✅ Payment status: "pending" → "completed"
- ✅ Reference number generated and stored
- ✅ Timestamp recorded
- ✅ Provider tracked (paynow)

### 4. Two-Step Verification
- ✅ Step 1: User creates donation (status: pending)
- ✅ Step 2: Admin confirms (status: confirmed)
- ✅ Prevents false donations
- ✅ Matches bank records

### 5. Email Notifications
- ✅ Immediate email after donation creation
- ✅ Confirmation email after admin verification
- ✅ Professional HTML templates
- ✅ Include all relevant details
- ✅ Email failures don't block donation

### 6. Data Integrity
- ✅ Donation record immutable after creation
- ✅ Status transitions tracked
- ✅ Admin confirmation recorded (who, when)
- ✅ Cannot re-confirm confirmed donations

### 7. Privacy & Anonymity
- ✅ Optional anonymous donations
- ✅ Email optional but recommended
- ✅ Donor name optional

### 8. Security
- ✅ Admin-only confirmation endpoints
- ✅ User-specific donation viewing
- ✅ Reference numbers prevent tampering
- ✅ All operations logged

---

## 📧 Email Templates Summary

### Email 1: Donation Created (Sent Immediately)
**Subject**: "Thank You for Your Donation!"

**Content**:
- Thank you message
- Donation amount and reference
- Status: Pending confirmation
- What happens next
- Expected confirmation timeline (1-2 business days)

### Email 2: Donation Confirmed (Sent by Admin)
**Subject**: "Your Donation Has Been Confirmed!"

**Content**:
- Confirmation message
- Final donation amount
- Status: Confirmed
- Thank you message
- Tax receipt information
- Donor's message (if provided)

---

## 📁 Files to Create/Modify

### New Files:
1. `backend/app/core/email.py` - Email utility functions
2. `backend/app/api/donations.py` - User donation endpoints
3. `backend/app/api/admin/admin_donations.py` - Admin donation endpoints

### Files to Modify:
1. `backend/app/core/config.py` - Add email settings
2. `backend/.env` - Add email credentials
3. `backend/app/main.py` - Register routers

### Files to Verify:
1. `backend/app/models/donations.py` - Check existing models

---

## ✅ Success Criteria

Task 3.4 is complete when:

- [ ] User can get PayNow config
- [ ] User can create donation record
- [ ] User receives immediate confirmation email
- [ ] User can view donation history
- [ ] Admin can view all donations
- [ ] Admin can filter by status (pending/confirmed)
- [ ] Admin can confirm donations
- [ ] User receives confirmation email after admin verifies
- [ ] Payment records created for all donations
- [ ] Email templates are professional and clear
- [ ] All transaction rules enforced
- [ ] Security and privacy maintained

---

## 🧪 Testing Plan

### Test 1: Create Donation
1. GET /api/donations/config
2. Note PayNow UEN
3. POST /api/donations with test data
4. Check email inbox for confirmation
5. Verify donation status is "pending"

### Test 2: Admin Confirmation
1. Admin: GET /api/admin/donations?status=pending
2. Find test donation
3. Admin: PATCH /api/admin/donations/{id}
4. Check user email for verification
5. Verify donation status is "confirmed"

### Test 3: View History
1. User: GET /api/donations/me
2. Verify donation appears
3. Verify status is correct

---

**Ready to implement!** 🚀

Shall I proceed with the implementation?
