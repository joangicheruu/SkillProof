
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'role']

    def validate_role(self, value):
        if value == 'reviewer':
            raise serializers.ValidationError(
                "Reviewer accounts must be assigned by an administrator."
            )
        return value

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user
