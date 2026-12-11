
from django.contrib import admin
from .models import Challenge


@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'created_by',
        'difficulty',
        'status',
        'created_at',
    )

    list_filter = ('difficulty', 'status')
    search_fields = ('title', 'required_skills')
