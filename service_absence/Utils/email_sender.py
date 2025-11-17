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
