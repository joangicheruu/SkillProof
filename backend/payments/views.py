
import secrets

from django.conf import settings
from django.db import transaction

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from challenges.models import Challenge
from .models import Payment
from .services import initiate_stk_push, normalize_phone_number


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def initiate_payment(request):

    if request.user.role != 'organization':
        return Response(
            {"error": "Only organizations can make challenge payments."},
            status=status.HTTP_403_FORBIDDEN
        )

    challenge_id = request.data.get('challenge_id')
    phone_number = request.data.get('phone_number')

    if not challenge_id or not phone_number:
        return Response(
            {"error": "Challenge ID and phone number are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        challenge = Challenge.objects.get(
            id=challenge_id,
            created_by=request.user
        )
    except Challenge.DoesNotExist:
        return Response(
            {"error": "Challenge not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if challenge.status == 'published':
        return Response(
            {"error": "This challenge is already published."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        phone_number = normalize_phone_number(phone_number)
    except ValueError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )

    amount = settings.CHALLENGE_PUBLICATION_FEE

    payment = Payment.objects.create(
        organization=request.user,
        challenge=challenge,
        phone_number=phone_number,
        amount=amount,
        status='pending'
    )

    try:
        mpesa_response = initiate_stk_push(
            phone_number=phone_number,
            amount=amount,
            challenge_title=challenge.title
        )

        checkout_request_id = mpesa_response.get('CheckoutRequestID')

        if (
            str(mpesa_response.get('ResponseCode')) != '0'
            or not checkout_request_id
        ):
            payment.status = 'failed'
            payment.result_description = mpesa_response.get(
                'ResponseDescription',
                'STK Push request was not accepted.'
            )
            payment.save()

            return Response(
                {
                    "error": payment.result_description,
                    "payment_id": payment.id
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        payment.merchant_request_id = mpesa_response.get(
            'MerchantRequestID'
        )
        payment.checkout_request_id = checkout_request_id
        payment.result_description = mpesa_response.get(
            'CustomerMessage',
            'STK Push sent successfully.'
        )
        payment.save()

        return Response(
            {
                "message": "STK Push initiated. Check your phone.",
                "payment_id": payment.id,
                "status": payment.status
            },
            status=status.HTTP_200_OK
        )

    except Exception:
        payment.status = 'failed'
        payment.result_description = (
            "Unable to initiate M-Pesa payment."
        )
        payment.save()

        return Response(
            {
                "error": "Unable to initiate payment. Please try again.",
                "payment_id": payment.id
            },
            status=status.HTTP_502_BAD_GATEWAY
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def mpesa_callback(request):

    supplied_token = request.query_params.get('token', '')
    expected_token = settings.MPESA_CALLBACK_TOKEN

    if (
        not expected_token
        or not secrets.compare_digest(supplied_token, expected_token)
    ):
        return Response(
            {"error": "Invalid callback token."},
            status=status.HTTP_403_FORBIDDEN
        )

    callback = (
        request.data.get('Body', {})
        .get('stkCallback', {})
    )

    checkout_request_id = callback.get('CheckoutRequestID')
    result_code = callback.get('ResultCode')

    if not checkout_request_id or result_code is None:
        return Response(
            {"error": "Invalid callback data."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        result_code = int(result_code)
    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid payment result code."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        with transaction.atomic():

            payment = Payment.objects.select_for_update().get(
                checkout_request_id=checkout_request_id
            )

            if payment.status == 'success':
                return Response(
                    {"ResultCode": 0, "ResultDesc": "Accepted"}
                )

            payment.callback_data = request.data
            payment.result_description = callback.get(
                'ResultDesc', ''
            )

            if result_code == 0:

                metadata_items = (
                    callback.get('CallbackMetadata', {})
                    .get('Item', [])
                )

                metadata = {
                    item.get('Name'): item.get('Value')
                    for item in metadata_items
                    if isinstance(item, dict)
                }

                receipt_number = metadata.get('MpesaReceiptNumber')

                if not receipt_number:
                    payment.save()
                    return Response(
                        {"error": "Payment receipt is missing."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                payment.mpesa_receipt_number = receipt_number
                payment.status = 'success'
                payment.save()

                challenge = Challenge.objects.select_for_update().get(
                    id=payment.challenge_id
                )

                if challenge.status != 'published':
                    challenge.status = 'published'
                    challenge.save(update_fields=['status'])

            else:
                payment.status = 'failed'
                payment.save()

    except Payment.DoesNotExist:
        return Response(
            {"error": "Payment not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    except Challenge.DoesNotExist:
        return Response(
            {"error": "Associated challenge not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    return Response(
        {"ResultCode": 0, "ResultDesc": "Accepted"},
        status=status.HTTP_200_OK
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payment_status(request, payment_id):

    try:
        payment = Payment.objects.select_related(
            'challenge'
        ).get(
            id=payment_id,
            organization=request.user
        )

    except Payment.DoesNotExist:
        return Response(
            {"error": "Payment not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    return Response({
        "payment_id": payment.id,
        "status": payment.status,
        "amount": payment.amount,
        "result_description": payment.result_description,
        "mpesa_receipt_number": payment.mpesa_receipt_number,
        "challenge": {
            "id": payment.challenge.id,
            "title": payment.challenge.title,
            "status": payment.challenge.status
        }
    }, status=status.HTTP_200_OK)
