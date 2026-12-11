
from django.contrib import admin
from .models import Submission


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):

    list_display = (
        'candidate',
        'challenge',
        'score',
        'status',
        'submitted_at',
        'reviewed_by',
    )

    list_filter = ('status', 'submitted_at')
    search_fields = (
        'candidate__username',
        'challenge__title',
    )

    readonly_fields = (
        'submitted_at',
        'reviewed_at',
    )
