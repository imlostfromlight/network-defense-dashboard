from django.contrib import admin
from .models import SimulationRun


@admin.register(SimulationRun)
class SimulationRunAdmin(admin.ModelAdmin):
    list_display = ['scenario_name', 'triggered_by', 'target_zone', 'alerts_created', 'devices_compromised', 'started_at']
    list_filter = ['scenario_id']
