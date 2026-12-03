
import logging
import smtplib

from email.message import EmailMessage

from app.core.config import settings


logger = logging.getLogger(__name__)


def send_otp_email(recipient: str, otp: str) -> None:
    if not all([
        settings.smtp_host,
        settings.smtp_username,
        settings.smtp_password,
        settings.smtp_from_email,
    ]):
        if (
            settings.environment.lower() == "development"
            and settings.otp_dev_mode
        ):
            # Development fallback only. Never enabled in production.
            logger.warning(
                "ROOMERA DEVELOPMENT OTP for %s: %s",
                recipient,
                otp,
            )
            return

        raise RuntimeError("SMTP email delivery is not configured.")

    message = EmailMessage()
    message["Subject"] = "Your Roomera verification code"
    message["From"] = (
        f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
    )
    message["To"] = recipient

    message.set_content(
        f"""Your Roomera verification code is: {otp}

This code expires in 5 minutes.

If you did not request this code, you can ignore this email.
Do not share this code with anyone.
"""
    )

    with smtplib.SMTP(
        settings.smtp_host,
        settings.smtp_port,
        timeout=10,
    ) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.ehlo()
        smtp.login(
            settings.smtp_username,
            settings.smtp_password,
        )
        smtp.send_message(message)
