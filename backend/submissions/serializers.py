
from rest_framework import serializers
from .models import Submission


class SubmissionSerializer(serializers.ModelSerializer):

    candidate_name = serializers.CharField(
        source='candidate.username',
        read_only=True
    )

    challenge_title = serializers.CharField(
        source='challenge.title',
        read_only=True
    )

    class Meta:
        model = Submission

        fields = [
            'id',
            'challenge',
            'challenge_title',
            'candidate',
            'candidate_name',
            'project_url',
            'explanation',
            'score',
            'feedback',
            'status',
            'reviewed_by',
            'submitted_at',
            'reviewed_at',
        ]

        read_only_fields = [
            'id',
            'candidate',
            'score',
            'feedback',
            'status',
            'reviewed_by',
            'submitted_at',
            'reviewed_at',
        ]


class ReviewSerializer(serializers.ModelSerializer):

    class Meta:
        model = Submission

        fields = ['score', 'feedback']

    def validate_score(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError(
                'Score must be between 0 and 100.'
            )
        return value
