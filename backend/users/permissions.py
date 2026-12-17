from rest_framework.permissions import BasePermission


def require_level(level):
    class LevelPermission(BasePermission):
        min_level = level

        def has_permission(self, request, view):
            return (
                request.user
                and request.user.is_authenticated
                and request.user.security_level >= self.min_level
            )

    LevelPermission.__name__ = f'Level{level}Permission'
    return LevelPermission


Level1Permission = require_level(1)
Level2Permission = require_level(2)
Level3Permission = require_level(3)
Level4Permission = require_level(4)
