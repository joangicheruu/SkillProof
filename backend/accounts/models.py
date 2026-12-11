from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    ROLE_CHOICES = [
        ('candidate', 'Candidate'),
        ('organization', 'Organization'),
        ('reviewer', 'Reviewer'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='candidate'
    )

    def __str__(self):
        return self.username