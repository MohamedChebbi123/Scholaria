from fastapi.responses import JSONResponse
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType

conf = ConnectionConfig(
    MAIL_USERNAME="hunterxh972@gmail.com",
    MAIL_PASSWORD="vzow scfm xktv ihlb",  # use env var instead
    MAIL_FROM="abdallahaltozeri@gmail.com",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_FROM_NAME="the boogie man",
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


async def send_credentials_email(email: str, first_name: str, last_name: str, password: str) -> bool:
    try:
        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Welcome to Scholaria! 🎓</h2>
            <p>Hi <strong>{first_name} {last_name}</strong>,</p>
            <p>Your account has been successfully created. Here are your login credentials:</p>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 10px 0;"><strong>Email:</strong> {email}</p>
                <p style="margin: 10px 0;"><strong>Password:</strong> <code style="background-color: #e5e7eb; padding: 5px 10px; border-radius: 4px;">{password}</code></p>
            </div>
            <p style="color: #dc2626;"><strong>⚠️ Important:</strong> Please change your password after your first login for security purposes.</p>
            <p>You can now log in to your account and start using the platform.</p>
            <br>
            <p>Best regards,<br>The Scholaria Team</p>
        </div>
        """

        message = MessageSchema(
            subject="Welcome to Scholaria - Your Account Credentials",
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
