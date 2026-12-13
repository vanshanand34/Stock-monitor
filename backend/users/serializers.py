from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""

    password = serializers.CharField(write_only=True, min_length=8)
    username = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = User
        fields = ("email", "password", "first_name", "last_name", "username")
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        print(
            "Validated Data:", validated_data
        )  # Debugging line to print the validated data
        user = User.objects.create_user(**validated_data)
        return user


class ProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile."""

    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name")
