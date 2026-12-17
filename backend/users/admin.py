from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'security_level', 'department', 'is_active']
    list_filter = ['security_level', 'is_active']
    fieldsets = UserAdmin.fieldsets + (
        ('Security', {'fields': ('security_level', 'department')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Security', {'fields': ('security_level', 'department')}),
    )
