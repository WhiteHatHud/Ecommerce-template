"""
Email utility functions for sending notifications.
Used for donation confirmations and verifications.
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings


def format_currency(amount_cents: int, currency: str) -> str:
    """
    Format currency amount for display.

    Args:
        amount_cents: Amount in cents
        currency: Currency code (e.g., 'sgd')

    Returns:
        str: Formatted currency string (e.g., 'S$50.00')
    """
    amount = amount_cents / 100

    if currency.lower() == 'sgd':
        return f"S${amount:.2f}"
    elif currency.lower() == 'usd':
        return f"${amount:.2f}"
    else:
        return f"{currency.upper()} {amount:.2f}"


def send_email(to_email: str, subject: str, html_content: str):
    """
    Send HTML email using SMTP.

    Args:
        to_email: Recipient email address
        subject: Email subject
        html_content: HTML email body

    Raises:
        Exception: If email sending fails
    """
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD or not settings.EMAIL_FROM_ADDRESS:
        raise Exception("Email configuration incomplete. Please set SMTP_USER, SMTP_PASSWORD, and EMAIL_FROM_ADDRESS in .env")

    # Create message
    message = MIMEMultipart("alternative")
    message["Subject"] = subject
    message["From"] = f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM_ADDRESS}>"
    message["To"] = to_email

    # Attach HTML content
    html_part = MIMEText(html_content, "html")
    message.attach(html_part)

    # Send email
    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(message)
    except Exception as e:
        print(f"Failed to send email to {to_email}: {str(e)}")
        raise


def send_donation_confirmation_email(
    to_email: str,
    donor_name: str,
    amount_cents: int,
    currency: str,
    donation_id: str,
    reference: str
):
    """
    Send donation confirmation email when user creates a donation.
    Status: Pending admin verification.

    Args:
        to_email: Donor's email address
        donor_name: Donor's name
        amount_cents: Donation amount in cents
        currency: Currency code
        donation_id: Donation UUID
        reference: Donation reference number
    """
    formatted_amount = format_currency(amount_cents, currency)

    subject = f"Thank You for Your Donation - {reference}"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Donation Confirmation</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
            <h1 style="color: #2563eb; margin-top: 0;">Thank You for Your Donation!</h1>

            <p style="font-size: 16px;">Dear {donor_name},</p>

            <p style="font-size: 16px;">
                Thank you for your generous donation to {settings.ORGANIZATION_NAME}.
                We have received your donation submission and it is currently pending verification.
            </p>

            <div style="background-color: white; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <h3 style="margin-top: 0; color: #2563eb;">Donation Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Reference Number:</td>
                        <td style="padding: 8px 0;">{reference}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Amount:</td>
                        <td style="padding: 8px 0; font-size: 18px; color: #2563eb; font-weight: bold;">{formatted_amount}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Status:</td>
                        <td style="padding: 8px 0;">
                            <span style="background-color: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 12px; font-size: 14px;">
                                Pending Verification
                            </span>
                        </td>
                    </tr>
                </table>
            </div>

            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <h4 style="margin-top: 0; color: #92400e;">What Happens Next?</h4>
                <p style="margin-bottom: 0; color: #92400e;">
                    Our team will verify your donation payment. Once confirmed, you will receive another email
                    with the final confirmation and receipt details.
                </p>
            </div>

            <p style="font-size: 16px;">
                If you have any questions about your donation, please reply to this email with your
                reference number: <strong>{reference}</strong>
            </p>

            <p style="font-size: 16px;">
                Thank you for supporting our mission!
            </p>

            <p style="font-size: 16px; margin-bottom: 0;">
                Warm regards,<br>
                <strong>{settings.ORGANIZATION_NAME} Team</strong>
            </p>
        </div>

        <div style="text-align: center; color: #6b7280; font-size: 12px; padding: 20px;">
            <p>This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; 2025 {settings.ORGANIZATION_NAME}. All rights reserved.</p>
        </div>
    </body>
    </html>
    """

    send_email(to_email, subject, html_content)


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
    Send donation verification email when admin confirms the donation.
    Status: Confirmed.

    Args:
        to_email: Donor's email address
        donor_name: Donor's name
        amount_cents: Donation amount in cents
        currency: Currency code
        donation_id: Donation UUID
        reference: Donation reference number
        message: Optional message from admin
    """
    formatted_amount = format_currency(amount_cents, currency)

    subject = f"Donation Confirmed - {reference}"

    admin_message_html = ""
    if message:
        admin_message_html = f"""
        <div style="background-color: #e0f2fe; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h4 style="margin-top: 0; color: #075985;">Message from Our Team</h4>
            <p style="margin-bottom: 0; color: #075985; font-style: italic;">
                "{message}"
            </p>
        </div>
        """

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Donation Confirmed</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="display: inline-block; background-color: #10b981; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px;">
                    ✓
                </div>
            </div>

            <h1 style="color: #10b981; margin-top: 0; text-align: center;">Donation Confirmed!</h1>

            <p style="font-size: 16px;">Dear {donor_name},</p>

            <p style="font-size: 16px;">
                Great news! Your donation has been verified and confirmed. We are deeply grateful for
                your generous support of {settings.ORGANIZATION_NAME}.
            </p>

            <div style="background-color: white; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <h3 style="margin-top: 0; color: #10b981;">Final Donation Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Reference Number:</td>
                        <td style="padding: 8px 0;">{reference}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Amount:</td>
                        <td style="padding: 8px 0; font-size: 18px; color: #10b981; font-weight: bold;">{formatted_amount}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; font-weight: bold;">Status:</td>
                        <td style="padding: 8px 0;">
                            <span style="background-color: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 12px; font-size: 14px;">
                                ✓ Confirmed
                            </span>
                        </td>
                    </tr>
                </table>
            </div>

            {admin_message_html}

            <div style="background-color: #e0f2fe; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <h4 style="margin-top: 0; color: #075985;">Tax Receipt Information</h4>
                <p style="margin-bottom: 0; color: #075985;">
                    Please keep this email as your donation receipt for tax purposes.
                    Your reference number is: <strong>{reference}</strong>
                </p>
            </div>

            <p style="font-size: 16px;">
                Your contribution makes a real difference in helping us achieve our mission.
                We couldn't do this without supporters like you.
            </p>

            <p style="font-size: 16px;">
                If you have any questions, please don't hesitate to contact us.
            </p>

            <p style="font-size: 16px; margin-bottom: 0;">
                With heartfelt thanks,<br>
                <strong>{settings.ORGANIZATION_NAME} Team</strong>
            </p>
        </div>

        <div style="text-align: center; color: #6b7280; font-size: 12px; padding: 20px;">
            <p>This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; 2025 {settings.ORGANIZATION_NAME}. All rights reserved.</p>
        </div>
    </body>
    </html>
    """

    send_email(to_email, subject, html_content)
