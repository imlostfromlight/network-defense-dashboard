from rest_framework import serializers
from .models import NetworkZone, Device, Alert


class NetworkZoneSerializer(serializers.ModelSerializer):
    device_count = serializers.SerializerMethodField()
    active_alerts = serializers.SerializerMethodField()

    class Meta:
        model = NetworkZone
        fields = '__all__'

    def get_device_count(self, obj):
        return obj.devices.count()

    def get_active_alerts(self, obj):
        return obj.alerts.filter(resolved=False).count()


class DeviceSerializer(serializers.ModelSerializer):
    zone_name = serializers.CharField(source='zone.name', read_only=True)
    zone_type = serializers.CharField(source='zone.zone_type', read_only=True)

    class Meta:
        model = Device
        fields = '__all__'


class AlertSerializer(serializers.ModelSerializer):
    severity_label = serializers.CharField(source='get_severity_display', read_only=True)
    zone_name = serializers.CharField(source='zone.name', read_only=True)
    device_name = serializers.CharField(source='device.name', read_only=True)
    resolved_by_username = serializers.CharField(source='resolved_by.username', read_only=True)

    class Meta:
        model = Alert
        fields = '__all__'
        read_only_fields = ['created_at', 'resolved_at', 'resolved_by']


class DashboardSerializer(serializers.Serializer):
    total_zones = serializers.IntegerField()
    total_devices = serializers.IntegerField()
    online_devices = serializers.IntegerField()
    compromised_devices = serializers.IntegerField()
    active_alerts = serializers.IntegerField()
    critical_alerts = serializers.IntegerField()
    high_alerts = serializers.IntegerField()
    threat_level = serializers.IntegerField()
    threat_label = serializers.CharField()
    recent_alerts = AlertSerializer(many=True)
