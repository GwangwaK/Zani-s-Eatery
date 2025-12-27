from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model


class EmailOrUsernameModelBackend(ModelBackend):
    """
    Authenticate using either username or email, falling back to default behavior.
    """
    def authenticate(self, request, username=None, password=None, **kwargs):
        UserModel = get_user_model()
        if username is None or password is None:
            return None

        user = None
        try:
            if "@" in username:
                # Try email lookup (case-insensitive)
                user = UserModel.objects.filter(email__iexact=username).first()
            else:
                # Try username lookup (case-sensitive like Django default)
                user = UserModel.objects.filter(username=username).first()
        except Exception:
            user = None

        if user and user.check_password(password):
            return user
        return None