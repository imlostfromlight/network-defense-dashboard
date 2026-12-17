from django.contrib import admin
from .models import NetworkZone, Device, Alert


@admin.register(NetworkZone)
class NetworkZoneAdmin(admin.ModelAdmin):
    list_display = ['name', 'zone_type', 'min_clearance', 'ip_range']
    list_filter = ['zone_type', 'min_clearance']


@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ['name', 'ip_address', 'device_type', 'zone', 'status', 'last_seen']
    list_filter = ['device_type', 'status', 'zone']


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ['title', 'severity', 'zone', 'device', 'resolved', 'created_at']
    list_filter = ['severity', 'resolved', 'zone']
