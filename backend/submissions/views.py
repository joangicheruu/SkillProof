
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import Submission
from .serializers import SubmissionSerializer, ReviewSerializer
from challenges.models import Challenge


class SubmissionListCreateView(generics.ListCreateAPIView):

    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        user = self.request.user

        if user.role == 'candidate':
            return Submission.objects.filter(candidate=user)

        if user.role == 'reviewer':
            return Submission.objects.all()

        if user.role == 'organization':
            return Submission.objects.filter(
                challenge__created_by=user
            )

        return Submission.objects.none()

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != 'candidate':
            raise PermissionDenied(
                'Only candidates can submit challenges.'
            )

        challenge_id = self.request.data.get('challenge')

        try:
            challenge = Challenge.objects.get(
                id=challenge_id,
                status='published'
            )
        except (Challenge.DoesNotExist, ValueError, TypeError):
            raise PermissionDenied(
                'This challenge is not available for submission.'
            )

        if Submission.objects.filter(
            challenge=challenge,
            candidate=user
        ).exists():
            raise PermissionDenied(
                'You have already submitted work for this challenge.'
            )

        serializer.save(
            candidate=user,
            challenge=challenge
        )


class SubmissionReviewView(generics.UpdateAPIView):

    queryset = Submission.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        submission = super().get_object()

        if self.request.user.role != 'reviewer':
            raise PermissionDenied(
                'Only reviewers can assess submissions.'
            )

        return submission

    def perform_update(self, serializer):

        serializer.save(
            reviewed_by=self.request.user,
            status='reviewed',
            reviewed_at=timezone.now()
        )
