from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    LEVEL_CHOICES = [
        (1, 'Viewer'),
        (2, 'Analyst'),
        (3, 'Admin'),
        (4, 'Super Admin'),
    ]
    security_level = models.IntegerField(choices=LEVEL_CHOICES, default=1)
    department = models.CharField(max_length=100, blank=True)

    def get_level_label(self):
        return dict(self.LEVEL_CHOICES).get(self.security_level, 'Unknown')

    def __str__(self):
        return f'{self.username} [L{self.security_level}]'
