from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'challenge',
        'organization',
        'amount',
        'phone_number',
        'status',
        'mpesa_receipt_number',
        'created_at',
    )

    list_filter = ('status', 'created_at')

    search_fields = (
        'challenge__title',
        'organization__username',
        'phone_number',
        'mpesa_receipt_number',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
        'callback_data',
    )