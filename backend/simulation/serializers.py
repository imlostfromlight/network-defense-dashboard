from rest_framework import serializers
from .models import SimulationRun


class SimulationRunSerializer(serializers.ModelSerializer):
    triggered_by_username = serializers.CharField(source='triggered_by.username', read_only=True)
    target_zone_name = serializers.CharField(source='target_zone.name', read_only=True)

    class Meta:
        model = SimulationRun
        fields = '__all__'
