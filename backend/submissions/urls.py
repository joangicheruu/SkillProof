
from django.urls import path
from .views import SubmissionListCreateView, SubmissionReviewView

urlpatterns = [
    path(
        '',
        SubmissionListCreateView.as_view(),
        name='submission-list-create'
    ),

    path(
        '<int:pk>/review/',
        SubmissionReviewView.as_view(),
        name='submission-review'
    ),
]
