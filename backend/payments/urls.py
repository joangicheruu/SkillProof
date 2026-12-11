
from django.urls import path
from .views import initiate_payment, mpesa_callback, payment_status

urlpatterns = [
    path('initiate/', initiate_payment, name='initiate-payment'),
    path('callback/', mpesa_callback, name='mpesa-callback'),
    path('<int:payment_id>/status/', payment_status, name='payment-status'),
]
