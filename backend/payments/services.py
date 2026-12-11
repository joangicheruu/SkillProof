
import base64
import requests

from django.conf import settings
from django.utils import timezone


def get_mpesa_access_token():
    consumer_key = settings.MPESA_CONSUMER_KEY
    consumer_secret = settings.MPESA_CONSUMER_SECRET

    if not consumer_key or not consumer_secret:
        raise ValueError("M-Pesa credentials are missing.")

    url = (
        f"{settings.MPESA_BASE_URL}"
        "/oauth/v1/generate?grant_type=client_credentials"
    )

    try:
        response = requests.get(
            url,
            auth=(consumer_key, consumer_secret),
            timeout=30
        )
        response.raise_for_status()

        data = response.json()
        access_token = data.get("access_token")

        if not access_token:
            raise ValueError("Daraja did not return an access token.")

        return access_token

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"Unable to authenticate with Daraja: {error}"
        )


def generate_mpesa_password():
    shortcode = settings.MPESA_SHORTCODE
    passkey = settings.MPESA_PASSKEY

    if not shortcode or not passkey:
        raise ValueError("M-Pesa shortcode or passkey is missing.")

    timestamp = timezone.localtime().strftime("%Y%m%d%H%M%S")

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    return password, timestamp


def normalize_phone_number(phone):
    phone = "".join(
        char for char in str(phone) if char.isdigit()
    )

    if phone.startswith("0") and len(phone) == 10:
        phone = "254" + phone[1:]

    elif len(phone) == 9:
        phone = "254" + phone

    if len(phone) != 12 or not phone.startswith("254"):
        raise ValueError(
            "Enter a valid Kenyan phone number, e.g. 0712345678."
        )

    return phone


def initiate_stk_push(phone_number, amount, challenge_title):
    access_token = get_mpesa_access_token()
    password, timestamp = generate_mpesa_password()

    callback_url = settings.MPESA_CALLBACK_URL
    callback_token = settings.MPESA_CALLBACK_TOKEN

    if not callback_url or not callback_token:
        raise ValueError("M-Pesa callback URL or token is missing.")

    callback_url = f"{callback_url}?token={callback_token}"

    url = (
        f"{settings.MPESA_BASE_URL}"
        "/mpesa/stkpush/v1/processrequest"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": amount,
        "PartyA": phone_number,
        "PartyB": settings.MPESA_SHORTCODE,
        "PhoneNumber": phone_number,
        "CallBackURL": callback_url,
        "AccountReference": "SkillProof",
        "TransactionDesc": f"Publish {challenge_title[:20]}",
    }

    try:
        response = requests.post(
            url,
            json=payload,
            headers=headers,
            timeout=30
        )

        response.raise_for_status()
        return response.json()

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"Unable to initiate M-Pesa payment: {error}"
        )

def query_stk_push(checkout_request_id):
    """
    Check the status of an existing M-Pesa STK Push transaction.
    """

    if not checkout_request_id:
        raise ValueError("Checkout Request ID is required.")

    access_token = get_mpesa_access_token()
    password, timestamp = generate_mpesa_password()

    url = (
        f"{settings.MPESA_BASE_URL}"
        "/mpesa/stkpushquery/v1/query"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }

    try:
        response = requests.post(
            url,
            json=payload,
            headers=headers,
            timeout=30
        )

        response.raise_for_status()
        return response.json()

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"Unable to query M-Pesa transaction: {error}"
        )
