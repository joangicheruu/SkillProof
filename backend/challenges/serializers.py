
from rest_framework import serializers
from .models import Challenge


class ChallengeSerializer(serializers.ModelSerializer):

    organization = serializers.CharField(
        source='created_by.username',
        read_only=True
    )

    class Meta:
        model = Challenge
        fields = [
            'id',
            'title',
            'description',
            'instructions',
            'required_skills',
            'difficulty',
            'deadline',
            'status',
            'organization',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'status',
            'organization',
            'created_at',
        ]
