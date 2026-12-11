
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import Challenge
from .serializers import ChallengeSerializer


class ChallengeListCreateView(generics.ListCreateAPIView):

    serializer_class = ChallengeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        user = self.request.user

        if user.role == 'organization':
            return Challenge.objects.filter(created_by=user)

        return Challenge.objects.filter(status='published')

    def perform_create(self, serializer):

        if self.request.user.role != 'organization':
            raise PermissionDenied(
                "Only organizations can create challenges."
            )

        serializer.save(
            created_by=self.request.user,
            status='draft'
        )
