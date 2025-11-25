from fastapi.responses import JSONResponse
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType

conf = ConnectionConfig(
    MAIL_USERNAME="hunterxh972@gmail.com",
    MAIL_PASSWORD="vzow scfm xktv ihlb", 
    MAIL_FROM="hunterxh972@gmail.com",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_FROM_NAME="scholaria team",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

async def simple_send(email: str, verification_code: str) -> bool:
    try:
        html = f"""
        <p>Hi 👋 thanks for registering!</p>
        <p>Your verification code is: <b>{verification_code}</b></p>
        """

        message = MessageSchema(
            subject="Verify your account",
            recipients=[email],   
            body=html,
            subtype=MessageType.html
        )

        fm = FastMail(conf)
        await fm.send_message(message)
        return True
        
    except Exception as e:
        print(f"Email sending failed: {str(e)}")
        raise e

async def send_absence_notification(
    email: str, 
    student_name: str, 
    class_name: str, 
    subject: str,
    date: str
) -> bool:
    try:
        html = f"""
        <p>Dear {student_name},</p>
        <p>This is to inform you that you have been marked <b>absent</b> for the following session:</p>
        <ul>
            <li><b>Class:</b> {class_name}</li>
            <li><b>Subject:</b> {subject}</li>
            <li><b>Date:</b> {date}</li>
        </ul>
        <p>If you believe this is an error, please contact your professor or the administration.</p>
        <br>
        <p>Best regards,</p>
        <p>Academic Administration</p>
        """

        message = MessageSchema(
            subject="Absence Notification",
            recipients=[email],   
            body=html,
            subtype=MessageType.html
        )

        fm = FastMail(conf)
        await fm.send_message(message)
        return True
        
    except Exception as e:
        print(f"Absence email sending failed: {str(e)}")
        return False

async def send_absence_request_accepted(
    email: str, 
    student_name: str, 
    class_name: str, 
    subject: str,
    date: str
) -> bool:
    try:
        html = f"""
        <p>Dear {student_name},</p>
        <p>Good news! Your absence revocation request has been <b>accepted</b> for the following session:</p>
        <ul>
            <li><b>Class:</b> {class_name}</li>
            <li><b>Subject:</b> {subject}</li>
            <li><b>Date:</b> {date}</li>
        </ul>
        <p>Your absence has been removed from your record.</p>
        <br>
        <p>Best regards,</p>
        <p>Academic Administration</p>
        """

        message = MessageSchema(
            subject="Absence Request Accepted",
            recipients=[email],   
            body=html,
            subtype=MessageType.html
        )

        fm = FastMail(conf)
        await fm.send_message(message)
        return True
        
    except Exception as e:
        print(f"Acceptance email sending failed: {str(e)}")
        return False

async def send_absence_request_rejected(
    email: str, 
    student_name: str, 
    class_name: str, 
    subject: str,
    date: str
) -> bool:
    try:
        html = f"""
        <p>Dear {student_name},</p>
        <p>Your absence revocation request has been <b>rejected</b> for the following session:</p>
        <ul>
            <li><b>Class:</b> {class_name}</li>
            <li><b>Subject:</b> {subject}</li>
            <li><b>Date:</b> {date}</li>
        </ul>
        <p>If you have questions, please contact the administration.</p>
        <br>
        <p>Best regards,</p>
        <p>Academic Administration</p>
        """

        message = MessageSchema(
            subject="Absence Request Rejected",
            recipients=[email],   
            body=html,
            subtype=MessageType.html
        )

        fm = FastMail(conf)
        await fm.send_message(message)
        return True
        
    except Exception as e:
        print(f"Rejection email sending failed: {str(e)}")
        return False
